// Everything derived from research.json (kept in step with Google Scholar by scripts/sync-research.mjs).
import raw from "./research.json";
import { person, topics, towns, regions as areas } from "./content.js";

export const kindOf = (p) =>
  p.acknowledged ? "Acknowledged" : p.edited ? "Edited volume" : /preprint/i.test(p.journal) ? "Preprint" : /chapter/i.test(p.journal) ? "Book chapter" : "Journal article";

export const pubs = [...raw.publications]
  .sort((a, b) => b.year - a.year)
  .map((p, i, all) => ({ ...p, id: all.length - i, kind: kindOf(p), venue: p.journal.replace(/ \((preprint|edited volume)\)| \(Wiley, book chapter\)/, "") }));

export const years = [...new Set(pubs.map((p) => p.year))];
export const count = (k) => pubs.filter((p) => p.kind === k).length;
export const scholar = raw.scholar;
export const find = (start) => pubs.find((p) => p.title.startsWith(start));

const own = pubs.filter((p) => p.authors.includes(person.me));
const by = new Map();
own.forEach((p) => p.authors.forEach((a) => a !== person.me && by.set(a, [...(by.get(a) ?? []), p.id])));
export const coauthors = by.size;

// Running totals at the end of each year since the PhD began.
const since = 2023, last = Math.max(since, ...years.map(Number), ...Object.keys(scholar.citationsPerYear).map(Number));
const span = Array.from({ length: last - since + 1 }, (_, i) => since + i);
const upTo = (list, y) => list.filter((p) => +p.year <= y);
const citedBy = (y) => Object.entries(scholar.citationsPerYear).reduce((n, [k, v]) => n + (+k <= y ? v : 0), 0);
export const growth = [
  ["Publications", (y) => upTo(pubs, y).length],
  ["Citations", citedBy],
  ["Co-authors", (y) => new Set(upTo(own, y).flatMap((p) => p.authors).filter((a) => a !== person.me)).size],
].map(([name, at]) => ({ name, points: span.map((year) => ({ year, n: at(year) })) }));

// People on many papers sit at the centre. Everyone else joins one topic: the smallest of theirs, so groups stay even.
const topicOf = (p) => topics.find(([, starts]) => starts.some((t) => p.title.startsWith(t)))?.[0] ?? `${p.venue} ${p.year}`;
const groups = new Map(topics.map(([name]) => [name, { name, papers: [], people: [] }]));
own.forEach((p) => { const t = topicOf(p); if (!groups.has(t)) groups.set(t, { name: t, papers: [], people: [] }); groups.get(t).papers.push(p.id); });
const everyone = [...by].map(([id, papers]) => ({ id, papers })).sort((a, b) => b.papers.length - a.papers.length);
const core = everyone.filter((p) => p.papers.length > 3);
const theirs = (p) => [...groups.values()].filter((g) => g.papers.some((id) => p.papers.includes(id)));
everyone.filter((p) => !core.includes(p)).sort((a, b) => theirs(a).length - theirs(b).length)
  .forEach((p) => theirs(p).sort((a, b) => a.people.length - b.people.length)[0].people.push(p));
export const graph = { core, groups: [...groups.values()].filter((g) => g.people.length) };

// Everyone on a topic's papers, for its caption.
graph.groups.forEach((g) => (g.team = everyone.filter((p) => theirs(p).includes(g)).map((p) => p.id)));

const inside = (l, b) => l[0] >= b[0] && l[0] <= b[2] && l[1] >= b[1] && l[1] <= b[3];
export const regions = [...areas];
export const places = raw.institutions.map((p) => {
  let region = regions.findIndex((r) => r.box && inside(p.location, r.box));
  if (region < 0) region = regions.push({ name: "Elsewhere", centre: p.location, mag: 1.6, box: [-90, -180, 90, 180] }) - 1;
  return { ...p, region, short: p.name.split(",")[0], tag: p.name.split(",")[0].replace("University", "Univ.").replace("Polytechnic Institute", "Polytechnic"), town: towns[p.name] ?? p.name.split(", ").slice(1).join(", ") };
});
export const date = (s) => new Date(s + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
