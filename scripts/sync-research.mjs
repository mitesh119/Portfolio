#!/usr/bin/env node
/**
 * Keeps src/data/research.json in step with Google Scholar.
 *
 *   node scripts/sync-research.mjs            write any changes to the data file
 *   node scripts/sync-research.mjs --dry-run  only print what would change
 *
 * Sources
 *   SerpApi (Google Scholar Author API)  publication list, citation counts, citations per year.
 *                                        Needs SERPAPI_KEY in the environment.
 *   OpenAlex                             each new co-author's institution and its coordinates,
 *                                        for the collaborators globe. Works without a key;
 *                                        OPENALEX_API_KEY is used when set.
 *
 * Rules
 *   - A publication already in the file is never rewritten. Only its Scholar id and citation
 *     count are refreshed, so titles, journal names, TOC images and flags stay as edited by hand.
 *   - A paper that is on Scholar but not in the file is added at the top of its year.
 *   - A title listed in `ignoredTitles` is never added.
 *   - If Scholar returns nothing usable, the file is left untouched.
 */
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const DATA_FILE = fileURLToPath(new URL("../src/data/research.json", import.meta.url));
const DRY_RUN = process.argv.includes("--dry-run");
const SERPAPI_KEY = process.env.SERPAPI_KEY;
const OPENALEX_API_KEY = process.env.OPENALEX_API_KEY;

/** Two institutions closer than this are treated as the same globe marker. */
const SAME_PLACE_KM = 30;

// ---------------------------------------------------------------- helpers

const fold = (text) =>
  String(text ?? "")
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

const titleKey = (title) => fold(title).replace(/[^a-z0-9]+/g, " ").trim();

/** True when two titles are the same paper, allowing for punctuation and small wording differences. */
function sameTitle(a, b) {
  const ka = titleKey(a);
  const kb = titleKey(b);
  if (!ka || !kb) return false;
  if (ka === kb) return true;
  const wa = new Set(ka.split(" "));
  const wb = new Set(kb.split(" "));
  const shared = [...wa].filter((word) => wb.has(word)).length;
  return shared / (wa.size + wb.size - shared) >= 0.8;
}

const nameParts = (name) =>
  fold(name)
    .replace(/\b(dr|prof)\b\.?/g, " ")
    .replace(/[^a-z\s-]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

/** True when two spellings are plausibly the same person ("S. K. Meena" / "Santosh Kumar Meena"). */
function samePerson(a, b) {
  const pa = nameParts(a);
  const pb = nameParts(b);
  if (!pa.length || !pb.length) return false;
  if (pa.join(" ") === pb.join(" ")) return true;
  if (pa.at(-1) !== pb.at(-1)) return false;
  const [fa, fb] = [pa[0], pb[0]];
  if (fa === fb) return true;
  return (fa.length === 1 || fb.length === 1) && fa[0] === fb[0];
}

function distanceKm([lat1, lng1], [lat2, lng2]) {
  const rad = (deg) => (deg * Math.PI) / 180;
  const a =
    Math.sin(rad(lat2 - lat1) / 2) ** 2 +
    Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lng2 - lng1) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(a));
}

async function getJson(url, what) {
  const response = await fetch(url, { headers: { accept: "application/json" } });
  const text = await response.text();
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    throw new Error(`${what}: unexpected response (HTTP ${response.status})`);
  }
  if (!response.ok || body.error) {
    throw new Error(`${what}: ${body.error ?? body.message ?? `HTTP ${response.status}`}`);
  }
  return body;
}

// ---------------------------------------------------------------- Google Scholar via SerpApi

function serpApi(params) {
  // no_cache: SerpApi otherwise replays a result up to an hour old, which misses a just-added paper.
  const query = new URLSearchParams({
    engine: "google_scholar_author",
    hl: "en",
    no_cache: "true",
    ...params,
    api_key: SERPAPI_KEY,
  });
  return getJson(`https://serpapi.com/search.json?${query}`, "SerpApi");
}

/** The whole profile: every article plus the citation totals. */
async function fetchScholarProfile(authorId) {
  const articles = [];
  let profile;
  for (let start = 0; start < 1000; start += 100) {
    const page = await serpApi({ author_id: authorId, sort: "pubdate", num: "100", start: String(start) });
    profile ??= page;
    const batch = Array.isArray(page.articles) ? page.articles : [];
    articles.push(...batch);
    if (batch.length < 100) break;
  }
  return { articles, citedBy: profile?.cited_by ?? {} };
}

/** Full details for one article: complete author names, journal, publication date, publisher link. */
async function fetchScholarCitation(authorId, citationId) {
  const result = await serpApi({ author_id: authorId, view_op: "view_citation", citation_id: citationId });
  if (!result.citation) throw new Error("SerpApi: citation details missing");
  return result.citation;
}

// ---------------------------------------------------------------- OpenAlex

function openAlex(path, params = {}) {
  const query = new URLSearchParams(params);
  if (OPENALEX_API_KEY) query.set("api_key", OPENALEX_API_KEY);
  return getJson(`https://api.openalex.org${path}?${query}`, "OpenAlex");
}

const doiOf = (link) => /10\.\d{4,9}\/[^\s?#]+/.exec(String(link ?? ""))?.[0].replace(/[.,;)]+$/, "");

/** The OpenAlex record for a paper, found by DOI when there is one and by title otherwise. */
async function fetchOpenAlexWork(title, link) {
  const select = "id,doi,title,authorships";
  const doi = doiOf(link);
  if (doi) {
    try {
      return await openAlex(`/works/https://doi.org/${doi}`, { select });
    } catch {
      // Not indexed under that DOI yet; fall through to a title search.
    }
  }
  const found = await openAlex("/works", { search: title, select, "per-page": "5" });
  return (found.results ?? []).find((work) => sameTitle(work.title, title)) ?? null;
}

const institutionCache = new Map();

/** Display name and coordinates for an OpenAlex institution id. */
async function fetchInstitution(id) {
  const key = id.split("/").pop();
  if (!institutionCache.has(key)) {
    const record = await openAlex(`/institutions/${key}`, { select: "id,display_name,geo" });
    const { latitude, longitude, country } = record.geo ?? {};
    institutionCache.set(
      key,
      typeof latitude === "number" && typeof longitude === "number"
        ? { name: record.display_name, country, location: [Number(latitude.toFixed(4)), Number(longitude.toFixed(4))] }
        : null
    );
  }
  return institutionCache.get(key);
}

// ---------------------------------------------------------------- building a new entry

function journalOf(article, citation, link) {
  if (/chemrxiv/i.test(`${link} ${citation.journal ?? ""} ${citation.publisher ?? ""}`)) return "ChemRxiv (preprint)";
  if (/arxiv/i.test(`${link} ${citation.journal ?? ""}`)) return "arXiv (preprint)";
  const named = citation.journal ?? citation.book ?? citation.conference ?? citation.source;
  if (named) return named;
  // The list view gives "Journal name 12 (3), 45-67, 2026"; keep the name only.
  const fromList = String(article.publication ?? "").replace(/\s+\d.*$/, "").replace(/,\s*$/, "").trim();
  return fromList || citation.publisher || "Preprint";
}

/** Uses the spelling already on the site for anyone who has appeared before. */
function canonicalName(name, knownNames) {
  return knownNames.find((known) => samePerson(known, name)) ?? name;
}

async function buildPublication(article, authorId, knownNames) {
  const citation = await fetchScholarCitation(authorId, article.citation_id);
  const authors = String(citation.authors ?? "")
    .split(",")
    .map((name) => name.trim())
    .filter(Boolean)
    .map((name) => canonicalName(name, knownNames));
  if (!authors.length) throw new Error("no author list");

  const link = citation.link || article.link;
  const year = String(article.year || String(citation.publication_date ?? "").slice(0, 4) || new Date().getFullYear());

  return {
    title: citation.title || article.title,
    journal: journalOf(article, citation, link),
    year,
    authors,
    link,
    scholarId: article.citation_id,
    citations: Number(article.cited_by?.value) || 0,
  };
}

/** Puts each new co-author's institution on the globe. Returns a line per change. */
async function placeNewCoauthors(publication, newCoauthors, institutions) {
  const notes = [];
  if (!newCoauthors.length) return notes;

  const work = await fetchOpenAlexWork(publication.title, publication.link);
  if (!work) {
    notes.push(`  globe: "${publication.title}" is not in OpenAlex yet, so its new co-authors were not placed`);
    return notes;
  }

  for (const person of newCoauthors) {
    const authorship = (work.authorships ?? []).find(
      (entry) => samePerson(entry.author?.display_name, person) || samePerson(entry.raw_author_name, person)
    );
    const institutionId = authorship?.institutions?.[0]?.id;
    const place = institutionId ? await fetchInstitution(institutionId) : null;
    if (!place) {
      notes.push(`  globe: no institution found for ${person}`);
      continue;
    }

    const nearest = institutions
      .map((entry) => ({ entry, km: distanceKm(entry.location, place.location) }))
      .sort((a, b) => a.km - b.km)[0];

    if (nearest && nearest.km <= SAME_PLACE_KM) {
      const { entry } = nearest;
      if (typeof entry.count === "number") entry.count += 1;
      else entry.people = [...(entry.people ?? []), person];
      notes.push(`  globe: ${person} added to ${entry.name}`);
    } else {
      institutions.push({ name: place.name, location: place.location, people: [person] });
      notes.push(`  globe: new marker ${place.name} (${place.country ?? "unknown country"}) for ${person}`);
    }
  }
  return notes;
}

// ---------------------------------------------------------------- main

async function main() {
  if (!SERPAPI_KEY) {
    throw new Error("SERPAPI_KEY is not set. Add it to .env.local for a local run, or as a repository secret.");
  }

  const original = await readFile(DATA_FILE, "utf8");
  const data = JSON.parse(original);
  const before = JSON.stringify(data);
  const log = [];

  const { articles, citedBy } = await fetchScholarProfile(data.scholar.authorId);
  if (!articles.length) throw new Error("Scholar returned no articles; leaving the data file untouched.");

  // Citation totals.
  const graph = Array.isArray(citedBy.graph) ? citedBy.graph : [];
  if (graph.length) {
    const perYear = { ...data.scholar.citationsPerYear };
    for (const point of graph) perYear[point.year] = Number(point.citations) || 0;
    data.scholar.citationsPerYear = perYear;
  }
  const table = Array.isArray(citedBy.table) ? citedBy.table : [];
  const total = table.find((row) => row.citations)?.citations?.all;
  if (typeof total === "number") {
    if (total !== data.scholar.totalCitations) log.push(`citations: ${data.scholar.totalCitations} -> ${total}`);
    data.scholar.totalCitations = total;
  }
  const hIndex = table.find((row) => row.h_index)?.h_index?.all;
  if (typeof hIndex === "number") data.scholar.hIndex = hIndex;

  // Publications.
  const knownNames = [...new Set(data.publications.flatMap((pub) => pub.authors))];
  const claimed = new Set();
  const added = [];

  for (const article of articles) {
    if (!article?.title || !article.citation_id) continue;

    const existing =
      data.publications.find((pub) => pub.scholarId === article.citation_id) ??
      data.publications.find((pub) => !claimed.has(pub) && sameTitle(pub.title, article.title));

    if (existing) {
      if (claimed.has(existing)) continue; // A second Scholar entry for a paper already matched.
      claimed.add(existing);
      existing.scholarId = article.citation_id;
      existing.citations = Number(article.cited_by?.value) || 0;
      continue;
    }

    if ((data.ignoredTitles ?? []).some((title) => sameTitle(title, article.title))) continue;

    try {
      const publication = await buildPublication(article, data.scholar.authorId, knownNames);
      const newCoauthors = publication.authors.filter((name) => !knownNames.includes(name));
      added.push(publication);
      log.push(`new paper: ${publication.title} (${publication.journal}, ${publication.year})`);
      try {
        log.push(...(await placeNewCoauthors(publication, newCoauthors, data.institutions)));
      } catch (error) {
        log.push(`  globe: skipped for this paper (${error.message})`);
      }
      knownNames.push(...newCoauthors);
    } catch (error) {
      // Leave it for the next run rather than publish a half-filled entry.
      log.push(`skipped for now: ${article.title} (${error.message})`);
    }
  }

  // Newest first: new papers go ahead of the existing ones within their year.
  data.publications = [...added, ...data.publications]
    .map((pub, index) => ({ pub, index }))
    .sort((a, b) => Number(b.pub.year) - Number(a.pub.year) || a.index - b.index)
    .map(({ pub }) => pub);

  const notOnScholar = data.publications.filter((pub) => !pub.scholarId).map((pub) => pub.title);
  if (notOnScholar.length) {
    log.push(`kept, although not matched on Scholar: ${notOnScholar.length}`);
    for (const title of notOnScholar) log.push(`  - ${title}`);
  }

  const changed = JSON.stringify(data) !== before;
  console.log(`Scholar lists ${articles.length} articles; the site lists ${data.publications.length}.`);
  for (const line of log) console.log(line);

  if (!changed) {
    console.log("Nothing to update.");
    return;
  }
  if (DRY_RUN) {
    console.log("Dry run: no file written.");
    return;
  }
  data.scholar.syncedAt = new Date().toISOString().slice(0, 10);
  await writeFile(DATA_FILE, JSON.stringify(data, null, 2) + "\n");
  console.log("Updated src/data/research.json.");
}

main().catch((error) => {
  console.error(`Sync failed: ${error.message}`);
  process.exitCode = 1;
});
