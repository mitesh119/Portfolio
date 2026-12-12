"use client";

import MinimalistHeroDemo from "@/components/ui/minimalist-hero-demo";
import { GallerySection } from "@/components/gallery-section";
import { GlassCard } from "@/components/sections/section-heading";
import { CareerSection } from "@/components/sections/career-section";
import { Reveal } from "@/components/ui/reveal";
import { AwardsStrip } from "@/components/awards-strip";

function Hl({ children }: { children: React.ReactNode }) {
  return <span className="text-foreground">{children}</span>;
}

export function AboutSection({ onContact }: { onContact: () => void }) {
  return (
    <>
      <MinimalistHeroDemo onContact={onContact} />

      <div className="mx-auto w-full max-w-6xl px-5 md:px-10">
        <Reveal>
          <GlassCard className="text-center text-base leading-relaxed text-foreground/75 md:text-lg">
            <p className="mx-auto max-w-3xl text-balance">
              My research asks how matter behaves at the molecular scale. I use{" "}
              <Hl>molecular dynamics</Hl> to watch nanoparticles, coatings, hydrogels, water and drug
              molecules in action, atom by atom, so the design happens on a screen before it happens
              in a flask.
            </p>
          </GlassCard>
        </Reveal>

        <div className="mt-10 md:mt-16">
          <AwardsStrip />
        </div>
      </div>

      <CareerSection />

      <div className="mx-auto w-full max-w-6xl space-y-10 px-5 pb-8 md:space-y-20 md:px-10 md:pb-12">
        <GallerySection />
      </div>
    </>
  );
}
