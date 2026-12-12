"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { PiArrowSquareOutDuotone, PiFunnelSimpleDuotone, PiQuotesDuotone } from "react-icons/pi";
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
const YEAR_HUES = [264, 320, 25, 85, 160, 200];
const NEWEST_YEAR_ANCHOR = 2026;

function yearColorClasses(year: string) {
  const offset = (((NEWEST_YEAR_ANCHOR - Number(year)) % YEAR_HUES.length) + YEAR_HUES.length) % YEAR_HUES.length;
  return {
    style: { "--hue": YEAR_HUES[offset] } as React.CSSProperties,
    // --year-color: darker in light mode, lighter in dark mode, both from the same hue.
    className: "[--year-color:oklch(0.48_0.17_var(--hue))] dark:[--year-color:oklch(0.78_0.12_var(--hue))]",
  };
}

const publicationsByYear = sortedPublications.reduce<{ year: string; pubs: Publication[] }[]>((groups, pub) => {
  const last = groups[groups.length - 1];
  if (last && last.year === pub.year) last.pubs.push(pub);
  else groups.push({ year: pub.year, pubs: [pub] });
  return groups;
}, []);

// Doubled for a seamless marquee loop.
const tocPubs = sortedPublications.filter((pub) => pub.toc);
const tocTrack = [...tocPubs, ...tocPubs];

interface OngoingProject {
  slug: string;
  title: string;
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

interface ConferenceTalk {
  slug: string;
  title: string;
}

// Real conference presentations and talks, from the Conferences & Workshops page.
const conferenceTalks: ConferenceTalk[] = [
  { slug: "conf-1", title: "Best Oral Presentation — ICCMR-2026, Nagaland University" },
  { slug: "conf-2", title: "Semi-finalist — Asian Paints Alchemy Conclave 2026" },
  { slug: "conf-3", title: "Semi-finalist — Asian Paints Alchemy Conclave 2025" },
  { slug: "conf-4", title: "Best Poster Award — NC-ECFCS-2024, Manipur University" },
];

interface ResearchArea {
  title: string;
  description: string;
  image: string;
}

// Real research areas, drawn from the "I am a..." intro on the Bio page: metal nanoparticles, protective
// surface coatings, hydrogels, atmospheric water harvesting, and drug discovery systems.
const researchTopics: ResearchArea[] = [
  {
    title: "Metal Nanoparticles",
    description: "Synthesis, characterization, and property prediction — integrating machine learning with molecular dynamics.",
    image: "/images/gallery/proj-10.jpg",
  },
  {
    title: "Protective Surface Coatings",
    description: "Multifunctional coating design for metal surfaces, modeled before it's synthesized.",
    image: "/images/toc/toc-6.png",
  },
  {
    title: "Hydrogels",
    description: "Supramolecular gel self-assembly, dye absorption, and multianalyte sensing.",
    image: "/images/gallery/proj-6.jpg",
  },
  {
    title: "Atmospheric Water Harvesting",
    description: "Rational design of nanomaterials that pull water directly from air.",
    image: "/images/toc/toc-8.png",
  },
  {
    title: "Drug Discovery Systems",
    description: "Molecular dynamics applied to protein–ligand and protein–drug interaction problems.",
    image: "/images/gallery/proj-3.jpg",
  },
];

const cardHover =
  "lift hover:-translate-y-1";

export function ResearchTopics() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {researchTopics.map((area, index) => (
        <motion.div
          key={area.title}
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.45, delay: 0.06 * index }}
          onMouseMove={onSpotlightMove}
          className={`glass spotlight relative flex min-h-[10.5rem] flex-col justify-end overflow-hidden rounded-2xl p-5 md:min-h-[13rem] md:p-6 ${cardHover}`}
        >
          <div
            aria-hidden
            className="absolute inset-0 bg-cover bg-center opacity-40 dark:opacity-25"
            style={{ backgroundImage: `url(${area.image})` }}
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-background/30"
          />
          <span aria-hidden className="relative mb-3 h-0.5 w-8 rounded-full bg-primary" />
          <h4 className="relative font-heading text-xl leading-snug text-foreground sm:min-h-[3.45rem]">{area.title}</h4>
          <p className="relative mt-2 text-sm leading-relaxed text-foreground/75 sm:min-h-[5.7rem]">
            {area.description}
          </p>
        </motion.div>
      ))}
    </div>
  );
}

const detailChip =
  "inline-flex items-center gap-1 rounded-full border border-foreground/12 bg-foreground/[0.03] px-2 py-0.5 text-[10px] font-medium text-foreground/70";

function PublicationChips({ pub }: { pub: Publication }) {
  const isPreprint = /preprint/i.test(pub.journal);
  const hasDoi = /doi/i.test(pub.link);
  const hasAny = Boolean(pub.citations) || isPreprint || pub.edited || hasDoi;
  if (!hasAny) return null;

  return (
    <span className="mt-2 flex flex-wrap items-center gap-1.5">
      {pub.citations ? (
        <span className={detailChip} title="Citations on Google Scholar">
          <PiQuotesDuotone className="h-3 w-3" />
          {pub.citations} {pub.citations === 1 ? "citation" : "citations"}
        </span>
      ) : null}
      {isPreprint && <span className={detailChip}>Preprint</span>}
      {pub.edited && <span className={detailChip}>Edited volume</span>}
      {hasDoi && (
        <a
          href={pub.link}
          target="_blank"
          rel="noopener noreferrer"
          className={`${detailChip} transition-colors hover:border-[var(--year-color)] hover:text-[var(--year-color)]`}
        >
          DOI
          <PiArrowSquareOutDuotone className="h-3 w-3" />
        </a>
      )}
    </span>
  );
}

export function Publications() {
  const [yearFilter, setYearFilter] = useState<string>("all");
  const visibleGroups =
    yearFilter === "all" ? publicationsByYear : publicationsByYear.filter((group) => group.year === yearFilter);

  return (
    <>
      <div
        className="relative overflow-hidden"
        style={{ maskImage: "linear-gradient(to right, transparent, black 8%, black 92%, transparent)" }}
      >
        <div className="flex w-max animate-[marquee_32s_linear_infinite] items-center gap-5 py-2 hover:[animation-play-state:paused]">
          {tocTrack.map((pub, i) => (
            <a
              key={`${pub.title}-${i}`}
              href={pub.link}
              target="_blank"
              rel="noopener noreferrer"
              style={yearColorClasses(pub.year).style}
              className={`${yearColorClasses(pub.year).className} block h-32 w-32 shrink-0 overflow-hidden rounded-2xl border-2 border-[color-mix(in_oklab,var(--year-color)_55%,transparent)] shadow-sm transition-all duration-300 hover:scale-105 hover:shadow-lg md:h-36 md:w-36`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={pub.toc} alt={pub.title} title={pub.title} className="h-full w-full object-cover" />
            </a>
          ))}
        </div>
      </div>

      <div role="group" aria-label="Filter publications by year" className="mt-7 flex flex-wrap items-center gap-2">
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
                className={`${color?.className ?? ""} rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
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

      <div className="mt-6 space-y-8">
        {visibleGroups.map(({ year, pubs }) => {
          const color = yearColorClasses(year);
          return (
            <section key={year} style={color.style} className={color.className} aria-label={`Publications from ${year}`}>
              <div className="mb-4 flex items-center gap-3">
                <span className="rounded-full border border-[color-mix(in_oklab,var(--year-color)_40%,transparent)] bg-[color-mix(in_oklab,var(--year-color)_14%,transparent)] px-3 py-0.5 font-heading text-sm font-medium text-[var(--year-color)]">
                  {year}
                </span>
                <span className="text-xs text-foreground/60">
                  {pubs.length} {pubs.length === 1 ? "publication" : "publications"}
                </span>
                <span aria-hidden className="h-px flex-1 bg-[color-mix(in_oklab,var(--year-color)_30%,transparent)]" />
              </div>
              <ul className="space-y-5 border-l-2 border-[color-mix(in_oklab,var(--year-color)_35%,transparent)] pl-4">
                {pubs.map((pub) => (
                  <li key={pub.title} className="group flex gap-3 text-sm leading-relaxed">
                    <PointDot className="[--primary:var(--year-color)]" />
                    <span>
                      <a
                        href={pub.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-foreground underline decoration-foreground/30 underline-offset-2 transition-colors hover:text-[var(--year-color)] hover:decoration-[var(--year-color)]"
                      >
                        {pub.title}
                      </a>
                      <span className="text-foreground/75"> — {pub.journal}, {pub.year}</span>
                      <br />
                      <span className="text-xs text-foreground/70">
                        {pub.authors.map((author, i) => (
                          <span key={author}>
                            <span
                              className={
                                author === "Miteshkumar Moirangthem"
                                  ? "font-medium text-primary"
                                  : undefined
                              }
                            >
                              {author}
                            </span>
                            {i < pub.authors.length - 1 && ", "}
                          </span>
                        ))}
                        {pub.acknowledged && (
                          <>
                            <span className="text-foreground/50"> · Acknowledged: </span>
                            <span className="font-medium text-primary">Miteshkumar Moirangthem</span>
                          </>
                        )}
                      </span>
                      <PublicationChips pub={pub} />
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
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

export function ConferenceTalks() {
  return <ImageTileGrid tiles={conferenceTalks} />;
}

export const publicationCount = publications.length;
