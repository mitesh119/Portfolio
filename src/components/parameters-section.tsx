"use client";

import { ResearchOutput } from "@/components/research-output";
import { GlobePulse, type GlobeMarker } from "@/components/ui/globe-pulse";
import { CollaboratorsMarquee } from "@/components/collaborators-marquee";
import researchData from "@/data/research.json";

interface Institution {
  name: string;
  location: number[];
  /** Number of co-authors there, when they are not listed by name. */
  count?: number;
  /** Named collaborators there. */
  people?: string[];
  /** Marks where I am from; shown in dark green on the globe. */
  home?: boolean;
}

// Collaborating institutions live in src/data/research.json. The weekly sync
// (scripts/sync-research.mjs) adds the institution of each new co-author,
// using OpenAlex for the affiliation and its coordinates; entries can also be
// added or corrected there by hand.
const institutions: Institution[] = researchData.institutions;

/** Dark green for the home marker (0–1 RGB). */
const HOME_COLOR: [number, number, number] = [0.04, 0.45, 0.22];

const markers: GlobeMarker[] = institutions.map(({ name, location, count, people, home }) => {
  const total = (count ?? 0) + (people?.length ?? 0);
  const detail =
    people?.length && !count && people.length <= 3 ? people.join(", ") : total ? `${total} co-authors` : "";
  return {
    location: [location[0], location[1]],
    label: home ? `${name} — home${detail ? `, ${detail}` : ""}` : detail ? `${name} — ${detail}` : name,
    color: home ? HOME_COLOR : undefined,
    // One marker size step per co-author, so the busiest institutions read largest.
    // Collaborators stay a little smaller than the home marker, which is always the largest.
    size: home ? 0.13 : Math.min(0.09, 0.04 + 0.005 * Math.max(1, total)),
  };
});

/**
 * Two-panel dashboard: headline research figures with a citations-per-year
 * chart on the left, and a rotating globe marking collaborator locations,
 * with the collaborating institutions' logos beneath it, on the right.
 * Globe built with cobe (see "Globe Pulse", cobe/shuding), restyled with
 * the site's theme tokens.
 */
export function ParametersSection() {
  return (
    <div className="grid w-full grid-cols-1 items-stretch gap-5 md:grid-cols-2">
        {/* Left — headline figures and citations per year */}
        <div className="flex flex-col glass rounded-3xl p-6 md:p-8">
          <ResearchOutput />
        </div>

        {/* Right — globe with the collaborating institutions' logos beneath it */}
        <div className="flex flex-col glass rounded-3xl p-6 md:p-8">
          <div className="flex flex-1 items-center justify-center">
            <GlobePulse markers={markers} className="relative mx-auto w-full max-w-[220px]" />
          </div>
          <ul aria-label="Globe key" className="mt-4 flex items-center justify-center gap-5 text-xs text-foreground/70">
            <li className="flex items-center gap-1.5">
              <span aria-hidden className="h-2 w-2 rounded-full bg-[rgb(220_38_38)]" />
              Collaborators
            </li>
            <li className="flex items-center gap-1.5">
              <span aria-hidden className="h-3 w-3 rounded-full bg-[rgb(10_115_56)]" />
              Home
            </li>
          </ul>
          <div className="mt-6">
            <CollaboratorsMarquee />
          </div>
        </div>
    </div>
  );
}
