"use client";

import { motion, useReducedMotion } from "framer-motion";
import { PiMedalDuotone, PiMicrophoneStageDuotone, PiPresentationChartDuotone, PiTrophyDuotone } from "react-icons/pi";
import { SubHeading } from "@/components/sections/section-heading";
import { onSpotlightMove } from "@/lib/spotlight";

interface Honour {
  title: string;
  detail: string;
  year: string;
  Icon: React.ComponentType<{ className?: string }>;
}

// Kept in step with the conference list in research-areas.tsx.
const honours: Honour[] = [
  {
    title: "Best Oral Presentation",
    detail: "ICCMR-2026 · Nagaland University",
    year: "2026",
    Icon: PiMicrophoneStageDuotone,
  },
  {
    title: "Semi-finalist",
    detail: "Asian Paints Alchemy Conclave",
    year: "2026",
    Icon: PiPresentationChartDuotone,
  },
  {
    title: "Semi-finalist",
    detail: "Asian Paints Alchemy Conclave",
    year: "2025",
    Icon: PiMedalDuotone,
  },
  {
    title: "Best Poster Award",
    detail: "NC-ECFCS-2024 · Manipur University",
    year: "2024",
    Icon: PiTrophyDuotone,
  },
];

export function AwardsStrip() {
  const reduceMotion = useReducedMotion();

  return (
    <div>
      <SubHeading>Honours &amp; recognition</SubHeading>
      <ul className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 md:mt-6">
        {honours.map(({ title, detail, year, Icon }, index) => (
          <motion.li
            key={`${title}-${year}`}
            initial={reduceMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "0px 0px -60px 0px" }}
            transition={{ duration: 0.5, delay: 0.08 * index, ease: [0.22, 1, 0.36, 1] }}
            onMouseMove={onSpotlightMove}
            className="glass spotlight lift flex items-start gap-3 rounded-2xl p-4"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-primary">
              <Icon className="h-5 w-5" />
            </span>
            <span className="min-w-0">
              <span className="block font-heading text-base leading-snug text-foreground">{title}</span>
              <span className="mt-0.5 block text-xs leading-snug text-foreground/70">{detail}</span>
              <span className="mt-1.5 block font-mono text-[10px] uppercase tracking-[0.16em] text-primary">
                {year}
              </span>
            </span>
          </motion.li>
        ))}
      </ul>
    </div>
  );
}
