"use client";

import { PiArrowUpRightBold, PiEnvelopeSimpleDuotone } from "react-icons/pi";
import { SiGooglescholar } from "react-icons/si";
import { Reveal } from "@/components/ui/reveal";
import researchData from "@/data/research.json";

/** A closing call-to-action shown above the footer on every page. */
export function CollabBand({ onContact }: { onContact: () => void }) {
  return (
    <div className="mx-auto w-full max-w-6xl px-5 pb-6 md:px-10 md:pb-10">
      <Reveal>
        <div className="relative overflow-hidden rounded-3xl border border-primary/20 bg-gradient-to-br from-primary/12 via-[oklch(0.62_0.17_300/0.08)] to-[oklch(0.72_0.13_210/0.1)] p-7 md:p-10">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-primary/20 blur-3xl"
          />
          <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-xl">
              <span className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-primary">
                Let&rsquo;s collaborate
              </span>
              <h2 className="mt-2 text-3xl tracking-tight text-foreground md:text-4xl">
                Working on something molecular?
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-foreground/75 md:text-base">
                I&rsquo;m open to research collaborations, computational projects, and conversations about
                molecular simulation.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onContact}
                className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
              >
                <PiEnvelopeSimpleDuotone className="h-4 w-4" />
                Get in touch
              </button>
              <a
                href={`https://scholar.google.com/citations?user=${researchData.scholar.authorId}&hl=en`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-foreground/15 px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-foreground/5"
              >
                <SiGooglescholar className="h-4 w-4" />
                Google Scholar
                <PiArrowUpRightBold className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      </Reveal>
    </div>
  );
}
