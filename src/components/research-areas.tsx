"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { PiArrowSquareOutDuotone, PiCheckCircleFill, PiFunnelSimpleDuotone, PiMagnifyingGlassDuotone, PiQuotesDuotone } from "react-icons/pi";
import { TimelineImageSlot } from "@/components/ui/timeline-image-slot";
import { PointDot } from "@/components/ui/point-dot";
import researchData from "@/data/research.json";
import { onSpotlightMove } from "@/lib/spotlight";

interface Publication {
  title: string;
  journal: string;
  year: string;
  authors: string[];
  link: string;
  toc?: string;
  /** Set when the author list does not include me but I am acknowledged in the paper. */
  acknowledged?: boolean;
  /** Authors who contributed equally as first authors (marked with a dagger). */
  coFirstAuthors?: string[];
  /** "accepted" for a paper accepted but not yet published; shows an Accepted badge. Remove once it is out. */
  status?: string;
  /** Date of acceptance (YYYY-MM-DD), shown as a tooltip on the badge. */
  acceptedOn?: string;
  /** Edited volume: counts as a publication, but its editor is not counted as a co-author. */
  edited?: boolean;
  /** Google Scholar's id for the paper and its citation count, both filled in by the sync script. */
  scholarId?: string;
  citations?: number;
}

// Publications live in src/data/research.json. New papers and citation counts are synced from Google
// Scholar by scripts/sync-research.mjs; entries already in the file are never overwritten, so titles,
// journal names, TOC images and the `acknowledged` / `edited` flags can be edited there by hand.
const publications: Publication[] = researchData.publications;

const AUTHOR_NAME = "Miteshkumar Moirangthem";

/** Cumulative publication and unique co-author counts at the end of each given year. */
export function cumulativeResearchCounts(years: number[]) {
  return years.map((year) => {
    const upTo = publications.filter((pub) => Number(pub.year) <= year);
    const coauthors = new Set(
      upTo
        .filter((pub) => !pub.edited)
        .flatMap((pub) => pub.authors)
        .filter((name) => name !== AUTHOR_NAME)
    );
    return { year, publications: upTo.length, coauthors: coauthors.size };
  });
}

// Newest first. Array.sort is stable, so papers within a year keep the order they have in research.json.
const sortedPublications = [...publications].sort((a, b) => Number(b.year) - Number(a.year));

// One hue per year (oklch hue angle), so a year keeps its colour as new ones are added. Anchored on 2026 =
// the site's blue, then walking to clearly different hues for earlier years.
const YEAR_HUES = [255, 85, 200, 150, 25, 300];
const NEWEST_YEAR_ANCHOR = 2026;

function yearColorClasses(year: string) {
  const offset = (((NEWEST_YEAR_ANCHOR - Number(year)) % YEAR_HUES.length) + YEAR_HUES.length) % YEAR_HUES.length;
  return {
    style: { "--hue": YEAR_HUES[offset] } as React.CSSProperties,
    // --year-color: darker in light mode, lighter in dark mode, both from the same hue.
    className: "[--year-color:oklch(0.46_0.12_var(--hue))] dark:[--year-color:oklch(0.8_0.1_var(--hue))]",
  };
}

const publicationsByYear = sortedPublications.reduce<{ year: string; pubs: Publication[] }[]>((groups, pub) => {
  const last = groups[groups.length - 1];
  if (last && last.year === pub.year) last.pubs.push(pub);
  else groups.push({ year: pub.year, pubs: [pub] });
  return groups;
}, []);

// Each paper keeps one number (1 = newest) whatever the year filter or search currently shows.
const publicationNumber = new Map(sortedPublications.map((pub, i) => [pub.title, i + 1]));

// Doubled for a seamless marquee loop.
const tocPubs = sortedPublications.filter((pub) => pub.toc);
const tocTrack = [...tocPubs, ...tocPubs];

interface OngoingProject {
  slug: string;
  title: string;
}

function AcceptedBadge({ title, className = "" }: { title?: string; className?: string }) {
  return (
    <span
      title={title}
      className={`inline-flex items-center gap-1 rounded-full bg-emerald-600/12 px-2 py-0.5 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-600/25 dark:bg-emerald-400/15 dark:text-emerald-300 dark:ring-emerald-400/30 ${className}`}
    >
      <PiCheckCircleFill aria-hidden className="h-3.5 w-3.5" />
      Accepted
    </span>
  );
}

// Real project titles, from the Ongoing Projects page.
const ongoingProjects: OngoingProject[] = [
  { slug: "proj-1", title: "DFT Calculations for Activated Carbon" },
  { slug: "proj-2", title: "DFT Calculations for Organic Composite" },
  { slug: "proj-3", title: "MD Calculations for Protein–Drug Interaction" },
  { slug: "proj-4", title: "MD Calculations for Protein–Ligand Interaction" },
  { slug: "proj-5", title: "Understanding Supramolecular Gelation" },
  { slug: "proj-6", title: "Decoding Water Dynamics in Polymeric Gels" },
  { slug: "proj-8", title: "Decoding Microwave-Assisted COF Synthesis" },
  { slug: "proj-9", title: "Unlocking the Behavior of Molecular Machines" },
  { slug: "proj-10", title: "Elucidating the Behavior of Ligand-Coated Nanoparticles on Janus Surfaces" },
  { slug: "proj-11", title: "How Metal Nanoflowers Are Formed" },
  { slug: "proj-12", title: "Tailoring Lipid Nanoparticles for RNA Delivery" },
  { slug: "proj-14", title: "Molecular Origin of Water Nucleation on Covalent Organic Frameworks" },
];

interface ResearchArea {
  title: string;
  description: string;
  /** OKLCH hue (0-360) that colours this area's bullet, title and accent bar. */
  hue: number;
}

// Real research areas, drawn from the "I am a..." intro on the Bio page: metal nanoparticles, protective
// surface coatings, hydrogels, atmospheric water harvesting, and drug discovery systems.
const researchTopics: ResearchArea[] = [
  {
    title: "Metal Nanoparticles",
    hue: 255,
    description: "Synthesis, characterization, and property prediction — integrating machine learning with molecular dynamics.",
  },
  {
    title: "Protective Surface Coatings",
    hue: 85,
    description: "Multifunctional coating design for metal surfaces, modeled before it's synthesized.",
  },
  {
    title: "Hydrogels",
    hue: 185,
    description: "Supramolecular gel self-assembly, dye absorption, and multianalyte sensing.",
  },
  {
    title: "Atmospheric Water Harvesting",
    hue: 150,
    description: "Rational design of nanomaterials that pull water directly from air.",
  },
  {
    title: "Drug Discovery Systems",
    hue: 25,
    description: "Molecular dynamics applied to protein–ligand and protein–drug interaction problems.",
  },
];

export function ResearchTopics() {
  return (
    <ul className="space-y-3">
      {researchTopics.map((area) => (
        <li
          key={area.title}
          style={{ "--hue": area.hue } as React.CSSProperties}
          // --area-color: darker in light mode, lighter in dark mode, both from the same hue.
          className="group flex gap-3 rounded-xl border border-[color-mix(in_oklab,var(--area-color)_30%,transparent)] bg-[color-mix(in_oklab,var(--area-color)_8%,transparent)] px-4 py-3 text-base leading-relaxed transition-colors [--area-color:oklch(0.46_0.12_var(--hue))] hover:bg-[color-mix(in_oklab,var(--area-color)_14%,transparent)] dark:[--area-color:oklch(0.8_0.1_var(--hue))]"
        >
          <PointDot className="[--primary:var(--area-color)]" />
          <span>
            <span className="font-heading text-lg text-[var(--area-color)]">{area.title}</span>
            <span className="text-foreground/75"> — {area.description}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

const detailChip =
  "inline-flex items-center gap-1 rounded-full border border-foreground/12 bg-foreground/[0.03] px-2 py-0.5 text-xs font-medium text-foreground/70";

const COLLAPSED_AUTHORS = 4;

function PublicationChips({ pub }: { pub: Publication }) {
  // The journal name already says "(preprint)" / "(edited volume)" for those, so no second chip for them.
  const hasDoi = /doi/i.test(pub.link);
  if (!pub.citations && !hasDoi) return null;

  return (
    <span className="flex flex-wrap items-center gap-1.5">
      {pub.citations ? (
        <span className={detailChip} title="Citations on Google Scholar">
          <PiQuotesDuotone className="h-3 w-3" />
          {pub.citations} {pub.citations === 1 ? "citation" : "citations"}
        </span>
      ) : null}
      {hasDoi && (
        <a
          href={pub.link}
          target="_blank"
          rel="noopener noreferrer"
          className={`${detailChip} relative before:absolute before:-inset-2 before:content-[''] transition-colors hover:border-[var(--year-color)] hover:text-[var(--year-color)]`}
        >
          DOI
          <PiArrowSquareOutDuotone className="h-3 w-3" />
        </a>
      )}
    </span>
  );
}

/** The author list, long ones collapsed to the first few (always keeping me in view) with a "+N more" toggle. */
function AuthorLine({ pub }: { pub: Publication }) {
  const [open, setOpen] = useState(false);
  const total = pub.authors.length;
  const visible = pub.authors
    .map((author, index) => ({ author, index }))
    .filter(({ author, index }) => open || index < COLLAPSED_AUTHORS || author === AUTHOR_NAME);
  const hidden = total - visible.length;

  return (
    <p className="text-xs leading-relaxed text-foreground/65">
      {visible.map(({ author }, i) => (
        <span key={author}>
          <span className={author === AUTHOR_NAME ? "font-semibold text-foreground" : undefined}>{author}</span>
          {pub.coFirstAuthors?.includes(author) && (
            <sup title="Co-first author (equal contribution)" className="ml-px font-bold text-[var(--year-color)]">
              †
            </sup>
          )}
          {i < visible.length - 1 || hidden > 0 ? ", " : ""}
        </span>
      ))}
      {hidden > 0 && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="relative before:absolute before:-inset-2 before:content-[''] font-medium text-[var(--year-color)] underline-offset-2 hover:underline"
        >
          +{hidden} more
        </button>
      )}
      {open && total > COLLAPSED_AUTHORS + 1 && (
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="relative before:absolute before:-inset-2 before:content-[''] ml-1.5 font-medium text-foreground/60 underline-offset-2 hover:underline"
        >
          show less
        </button>
      )}
      {pub.coFirstAuthors?.length ? (
        <span className="ml-2 whitespace-nowrap text-foreground/60">
          <span className="font-bold text-[var(--year-color)]">†</span> Co-first authors
        </span>
      ) : null}
      {pub.acknowledged && (
        <>
          <span className="text-foreground/50"> · Acknowledged: </span>
          <span className="font-semibold text-foreground">{AUTHOR_NAME}</span>
        </>
      )}
    </p>
  );
}

function PublicationCard({ pub, index, number }: { pub: Publication; index: number; number: number }) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.li
      initial={reduceMotion ? false : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -40px 0px" }}
      transition={{ duration: 0.4, delay: Math.min(index, 4) * 0.05 }}
      className="py-4 first:pt-1"
    >
      <div className="flex gap-3">
      <span aria-hidden className="w-7 shrink-0 pt-0.5 text-right font-mono text-sm font-medium tabular-nums text-[var(--year-color)]">
        {number}.
      </span>
      <div className="min-w-0 flex-1 space-y-1.5">
        <h4 className="font-heading text-[0.95rem] leading-snug text-foreground md:text-base">
          <a
            href={pub.link}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-[var(--year-color)]"
          >
            {pub.title}
          </a>
        </h4>
        <p className="text-sm">
          <span className="font-semibold text-gold-ink">{pub.journal}</span>
          <span className="text-foreground/60">, {pub.year}</span>
          {pub.status === "accepted" && (
            <AcceptedBadge
              className="ml-2 align-middle"
              title={pub.acceptedOn ? `Accepted ${new Date(pub.acceptedOn).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}` : undefined}
            />
          )}
        </p>
        <AuthorLine pub={pub} />
        <PublicationChips pub={pub} />
      </div>
      </div>
    </motion.li>
  );
}

function matchesQuery(pub: Publication, query: string) {
  if (!query) return true;
  const haystack = `${pub.title} ${pub.journal} ${pub.authors.join(" ")}`.toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => haystack.includes(word));
}

export function Publications() {
  const [yearFilter, setYearFilter] = useState<string>("all");
  const [query, setQuery] = useState("");

  const visibleGroups = publicationsByYear
    .filter((group) => yearFilter === "all" || group.year === yearFilter)
    .map((group) => ({ ...group, pubs: group.pubs.filter((pub) => matchesQuery(pub, query.trim())) }))
    .filter((group) => group.pubs.length > 0);
  const shown = visibleGroups.reduce((sum, group) => sum + group.pubs.length, 0);

  return (
    <>
      <div
        className="relative overflow-hidden"
        style={{ maskImage: "linear-gradient(to right, transparent, black 8%, black 92%, transparent)" }}
      >
        <div className="flex w-max animate-[marquee_40s_linear_infinite] items-center gap-3 py-1.5 hover:[animation-play-state:paused]">
          {tocTrack.map((pub, i) => (
            <a
              key={`${pub.title}-${i}`}
              href={pub.link}
              target="_blank"
              rel="noopener noreferrer"
              style={yearColorClasses(pub.year).style}
              className={`${yearColorClasses(pub.year).className} block h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 border-[color-mix(in_oklab,var(--year-color)_55%,transparent)] shadow-sm transition-all duration-300 hover:scale-105 hover:shadow-lg md:h-24 md:w-24`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={pub.toc} alt={pub.title} title={pub.title} className="h-full w-full object-cover" />
            </a>
          ))}
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div role="group" aria-label="Filter publications by year" className="flex flex-wrap items-center gap-2">
          <PiFunnelSimpleDuotone aria-hidden className="h-4 w-4 text-foreground/50" />
          {[{ year: "all", count: sortedPublications.length }, ...publicationsByYear.map((g) => ({ year: g.year, count: g.pubs.length }))].map(
            ({ year, count }) => {
              const active = yearFilter === year;
              const color = year === "all" ? null : yearColorClasses(year);
              return (
                <button
                  key={year}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setYearFilter(year)}
                  style={color?.style}
                  className={`${color?.className ?? ""} inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3.5 text-xs font-medium transition-colors ${
                    active
                      ? year === "all"
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-[var(--year-color)] bg-[color-mix(in_oklab,var(--year-color)_16%,transparent)] text-[var(--year-color)]"
                      : "border-foreground/15 text-foreground/70 hover:border-foreground/30 hover:text-foreground"
                  }`}
                >
                  {year === "all" ? "All" : year} <span className="opacity-60">{count}</span>
                </button>
              );
            }
          )}
        </div>

        <label className="relative block md:w-64">
          <span className="sr-only">Search publications by title, journal or author</span>
          <PiMagnifyingGlassDuotone aria-hidden className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/50" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search title, journal, author"
            className="w-full rounded-full border border-foreground/15 bg-transparent min-h-9 py-1.5 pl-9 pr-3 text-sm text-foreground transition-colors placeholder:text-foreground/55 focus-visible:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          />
        </label>
      </div>

      <p className="mt-3 text-xs text-foreground/65" aria-live="polite">
        Showing {shown} of {sortedPublications.length}
      </p>

      <div className="mt-4 space-y-7">
        {visibleGroups.map(({ year, pubs }) => {
          const color = yearColorClasses(year);
          return (
            <section key={year} style={color.style} className={color.className} aria-label={`Publications from ${year}`}>
              <div className="sticky top-24 z-10 mb-3 flex items-center gap-3 rounded-xl bg-[color-mix(in_oklab,var(--background)_94%,transparent)] px-2 py-1.5 backdrop-blur-md md:top-28">
                <span className="font-heading text-xl text-[var(--year-color)]">{year}</span>
                <span className="text-xs text-foreground/60">
                  {pubs.length} {pubs.length === 1 ? "publication" : "publications"}
                </span>
                <span aria-hidden className="h-px flex-1 bg-gradient-to-r from-[var(--year-color)] to-transparent opacity-50" />
              </div>
              <ol className="divide-y divide-border">
                {pubs.map((pub, index) => (
                  <PublicationCard key={pub.title} pub={pub} index={index} number={publicationNumber.get(pub.title) ?? 0} />
                ))}
              </ol>
            </section>
          );
        })}
        {visibleGroups.length === 0 && (
          <p className="py-8 text-center text-sm text-foreground/60">No publications match your search.</p>
        )}
      </div>
    </>
  );
}

interface PreviewBox {
  left: number;
  top: number;
  width: number;
  height: number;
}

/**
 * A tile with a cropped thumbnail. While the pointer is over it, the whole image (uncropped, at its
 * natural aspect ratio) pops open over the tile; moving the pointer away closes it again.
 * The popup is portalled to <body> so the tile's transform/backdrop-filter can't break `fixed` positioning.
 */
function ImageTile({ tile }: { tile: { slug: string; title: string } }) {
  const src = `/images/gallery/${tile.slug}.jpg`;
  const tileRef = useRef<HTMLDivElement>(null);
  const [ratio, setRatio] = useState<number | null>(null);
  const [box, setBox] = useState<PreviewBox | null>(null);

  // Learn the natural aspect ratio up front (the thumbnail already pulled the file into the cache).
  useEffect(() => {
    const img = new window.Image();
    img.onload = () => setRatio(img.naturalWidth / img.naturalHeight);
    img.src = src;
  }, [src]);

  // A fixed popup would drift away from the tile on scroll, so just close it.
  useEffect(() => {
    if (!box) return;
    const close = () => setBox(null);
    window.addEventListener("scroll", close, { passive: true });
    return () => window.removeEventListener("scroll", close);
  }, [box]);

  const open = () => {
    const el = tileRef.current;
    if (!el || !ratio) return;
    const rect = el.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const margin = 8;
    let width = Math.min(420, vw - margin * 2);
    let height = width / ratio;
    if (height > vh * 0.7) {
      height = vh * 0.7;
      width = height * ratio;
    }
    const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max));
    setBox({
      width,
      height,
      left: clamp(rect.left + rect.width / 2 - width / 2, margin, vw - width - margin),
      top: clamp(rect.top + rect.height / 2 - height / 2, margin, vh - height - margin),
    });
  };

  return (
    <div
      ref={tileRef}
      onMouseEnter={open}
      onMouseMove={onSpotlightMove}
      onMouseLeave={() => setBox(null)}
      className="glass spotlight group relative rounded-2xl text-center lift hover:z-20"
    >
      <div className="relative z-10 overflow-visible rounded-t-2xl">
        <TimelineImageSlot
          src={src}
          alt={tile.title}
          className="h-24 w-full rounded-2xl md:h-28"
        />
      </div>
      <p className="relative z-0 flex min-h-[3.5rem] items-center justify-center p-2 text-center text-xs leading-snug text-foreground/85">
        {tile.title}
      </p>
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {box && (
              <motion.div
                key="preview"
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ duration: 0.18, ease: "easeOut" }}
                style={{ left: box.left, top: box.top, width: box.width, height: box.height }}
                className="pointer-events-none fixed z-[100] overflow-hidden rounded-2xl border border-border bg-background shadow-2xl"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" className="h-full w-full object-contain" />
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
}

function ImageTileGrid({ tiles }: { tiles: { slug: string; title: string }[] }) {
  return (
    <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
      {tiles.map((tile) => (
        <ImageTile key={tile.slug} tile={tile} />
      ))}
    </div>
  );
}

export function OngoingProjects() {
  return <ImageTileGrid tiles={ongoingProjects} />;
}

export const publicationCount = publications.length;
