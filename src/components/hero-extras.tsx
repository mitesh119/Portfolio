"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, animate, motion, useInView, useReducedMotion } from "framer-motion";
import { PiBuildingsDuotone, PiGraduationCapDuotone } from "react-icons/pi";
import { SiGooglescholar, SiOrcid, SiResearchgate } from "react-icons/si";
import researchData from "@/data/research.json";
import { cumulativeResearchCounts } from "@/components/research-areas";
import { NIMBUS_WEBSITE } from "@/components/sections/nimbusmd-section";

const EASE = [0.22, 1, 0.36, 1] as const;

const FOCUS_AREAS = [
  "Molecular dynamics",
  "Computational chemistry",
  "Nanomaterials",
  "Hydrogels & water",
  "Drug discovery",
];

/** A line that cycles through research focus areas. Static (all listed) when motion is reduced. */
export function RotatingFocus() {
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (reduceMotion) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % FOCUS_AREAS.length), 2600);
    return () => window.clearInterval(id);
  }, [reduceMotion]);

  if (reduceMotion) return <span>{FOCUS_AREAS.join(" · ")}</span>;

  return (
    <span className="relative inline-block h-[1.4em] overflow-hidden align-bottom">
      <span className="sr-only">{FOCUS_AREAS.join(", ")}</span>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          aria-hidden
          key={FOCUS_AREAS[index]}
          initial={{ y: "100%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: "-100%", opacity: 0 }}
          transition={{ duration: 0.35, ease: EASE }}
          className="inline-block"
        >
          {FOCUS_AREAS[index]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/** Counts from 0 up to `value` the first time it is on screen. */
function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduceMotion = useReducedMotion();
  const [shown, setShown] = useState(reduceMotion ? value : 0);

  useEffect(() => {
    if (!inView || reduceMotion) return;
    const controls = animate(0, value, {
      duration: 1.4,
      ease: EASE,
      onUpdate: (latest) => setShown(Math.round(latest)),
    });
    return () => controls.stop();
  }, [inView, reduceMotion, value]);

  return <span ref={ref}>{shown}</span>;
}

// Numbers come straight from the Scholar sync in research.json, so they stay current with each sync.
const totals = cumulativeResearchCounts([9999])[0];
const stats = [
  { label: "Publications", value: totals.publications },
  { label: "Citations", value: researchData.scholar.totalCitations },
  { label: "h-index", value: researchData.scholar.hIndex },
  { label: "Co-authors", value: totals.coauthors },
];

export function StatsStrip() {
  return (
    <motion.dl
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.95 }}
      className="glass grid w-full max-w-xl grid-cols-2 divide-x divide-y divide-border overflow-hidden rounded-2xl sm:grid-cols-4 sm:divide-y-0"
    >
      {stats.map(({ label, value }) => (
        <div key={label} className="flex flex-col items-center px-4 py-3.5">
          <dd className="font-heading text-2xl tabular-nums text-primary md:text-3xl">
            <CountUp value={value} />
          </dd>
          <dt className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.16em] text-foreground/60">
            {label}
          </dt>
        </div>
      ))}
    </motion.dl>
  );
}

interface Badge {
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
  href?: string;
}

const badges: Badge[] = [
  { label: "IIT Ropar", Icon: PiGraduationCapDuotone },
  { label: "CEO · NimbusMD", Icon: PiBuildingsDuotone, href: NIMBUS_WEBSITE },
  {
    label: "Google Scholar",
    Icon: SiGooglescholar,
    href: `https://scholar.google.com/citations?user=${researchData.scholar.authorId}&hl=en`,
  },
  { label: "ORCID", Icon: SiOrcid, href: "https://orcid.org/0009-0006-8538-4251" },
  {
    label: "ResearchGate",
    Icon: SiResearchgate,
    href: "https://www.researchgate.net/profile/Miteshkumar-Moirangthem",
  },
];

const chip =
  "inline-flex items-center gap-1.5 rounded-full border border-foreground/12 bg-foreground/[0.03] px-3 py-1 text-xs font-medium text-foreground/75";

export function CredibilityBadges() {
  return (
    <motion.ul
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.85 }}
      className="flex flex-wrap items-center justify-center gap-2"
      aria-label="Affiliations and profiles"
    >
      {badges.map(({ label, Icon, href }) => (
        <li key={label}>
          {href ? (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className={`${chip} transition-colors duration-200 hover:border-primary/40 hover:bg-primary/8 hover:text-primary`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </a>
          ) : (
            <span className={chip}>
              <Icon className="h-3.5 w-3.5" />
              {label}
            </span>
          )}
        </li>
      ))}
    </motion.ul>
  );
}
