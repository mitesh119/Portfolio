"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { PiBuildingsDuotone, PiGraduationCapDuotone } from "react-icons/pi";
import { SiGooglescholar, SiResearchgate } from "react-icons/si";
import researchData from "@/data/research.json";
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
