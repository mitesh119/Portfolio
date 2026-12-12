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
}

// Collaborating institutions live in src/data/research.json. The weekly sync
// (scripts/sync-research.mjs) adds the institution of each new co-author,
// using OpenAlex for the affiliation and its coordinates; entries can also be
// added or corrected there by hand.
const institutions: Institution[] = researchData.institutions;

const markers: GlobeMarker[] = institutions.map(({ name, location, count, people }) => {
  const total = (count ?? 0) + (people?.length ?? 0);
  const detail =
    people?.length && !count && people.length <= 3 ? people.join(", ") : total ? `${total} co-authors` : "";
  return {
    location: [location[0], location[1]],
    label: detail ? `${name} — ${detail}` : name,
    // One marker size step per co-author, so the busiest institutions read largest.
    size: Math.min(0.14, 0.05 + 0.006 * Math.max(1, total)),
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
          <div className="mt-6">
            <CollaboratorsMarquee />
          </div>
        </div>
    </div>
  );
}
