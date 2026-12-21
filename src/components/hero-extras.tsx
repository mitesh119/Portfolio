"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { PiBuildingsFill, PiGraduationCapFill } from "react-icons/pi";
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
  brand: string;
  href?: string;
}

const badges: Badge[] = [
  { label: "IIT Ropar", Icon: PiGraduationCapFill, brand: "oklch(0.36 0.085 255)" },
  { label: "CEO · NimbusMD", Icon: PiBuildingsFill, brand: "#C8102E", href: NIMBUS_WEBSITE },
  {
    label: "Google Scholar",
    Icon: SiGooglescholar,
    brand: "#4285F4",
    href: `https://scholar.google.com/citations?user=${researchData.scholar.authorId}&hl=en`,
  },
  {
    label: "ResearchGate",
    Icon: SiResearchgate,
    brand: "#00A99D",
    href: "https://www.researchgate.net/profile/Miteshkumar-Moirangthem",
  },
];

const chip =
  "inline-flex items-center gap-2 rounded-full border border-foreground/12 bg-card/60 py-1 pl-1 pr-3 text-xs font-medium text-foreground/80";

function BadgeIcon({ Icon, brand }: { Icon: React.ComponentType<{ className?: string }>; brand: string }) {
  return (
    <span aria-hidden className="flex h-6 w-6 items-center justify-center rounded-full text-white" style={{ backgroundColor: brand }}>
      <Icon className="h-3 w-3" />
    </span>
  );
}

export function CredibilityBadges() {
  return (
    <motion.ul
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.85 }}
      className="flex flex-wrap items-center justify-center gap-2"
      aria-label="Affiliations and profiles"
    >
      {badges.map(({ label, Icon, brand, href }) => (
        <li key={label}>
          {href ? (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className={`${chip} transition-colors duration-200 hover:border-primary/40 hover:bg-primary/8 hover:text-primary`}
            >
              <BadgeIcon Icon={Icon} brand={brand} />
              {label}
            </a>
          ) : (
            <span className={chip}>
              <BadgeIcon Icon={Icon} brand={brand} />
              {label}
            </span>
          )}
        </li>
      ))}
    </motion.ul>
  );
}
