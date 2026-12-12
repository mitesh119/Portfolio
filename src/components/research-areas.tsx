"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { TimelineImageSlot } from "@/components/ui/timeline-image-slot";
import { PointDot } from "@/components/ui/point-dot";
import researchData from "@/data/research.json";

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

// Doubled for a seamless marquee loop.
const tocPubs = publications.filter((pub) => pub.toc);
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
          className={`glass relative flex min-h-[10.5rem] flex-col justify-end overflow-hidden rounded-2xl p-5 md:min-h-[13rem] md:p-6 ${cardHover}`}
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

export function Publications() {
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
              className="block h-32 w-32 shrink-0 overflow-hidden rounded-2xl border border-border shadow-sm transition-all duration-300 hover:scale-105 hover:shadow-lg md:h-36 md:w-36"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={pub.toc} alt={pub.title} title={pub.title} className="h-full w-full object-cover" />
            </a>
          ))}
        </div>
      </div>

      <ul className="mt-8 space-y-5">
        {publications.map((pub) => (
          <li key={pub.title} className="group flex gap-3 text-sm leading-relaxed">
            <PointDot />
            <span>
              <a
                href={pub.link}
                target="_blank"
                rel="noopener noreferrer"
                className="text-foreground underline decoration-foreground/30 underline-offset-2 transition-colors hover:text-primary hover:decoration-primary"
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
            </span>
          </li>
        ))}
      </ul>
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
      onMouseLeave={() => setBox(null)}
      className="glass group relative rounded-2xl text-center lift hover:z-20"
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
