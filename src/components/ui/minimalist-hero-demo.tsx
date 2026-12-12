'use client';

import React from 'react';
import { PiArrowRightBold, PiEnvelopeSimpleDuotone } from 'react-icons/pi';
import { MinimalistHero } from '@/components/ui/minimalist-hero';
import { NIMBUS_WEBSITE } from '@/components/sections/nimbusmd-section';
import { CredibilityBadges, RotatingFocus, StatsStrip } from '@/components/hero-extras';

const MinimalistHeroDemo = ({ onContact }: { onContact: () => void }) => {
  return (
    <MinimalistHero
      imageSrc="/images/profile/hero-portrait-shoulders.jpg"
      imageAlt="Portrait of Miteshkumar Moirangthem"
      tagline={
        <>
          Doctoral Scholar · Chemical Engineering · IIT Ropar
          <span className="mt-2 block text-primary">
            <RotatingFocus />
          </span>
        </>
      }
      overlayText={
        <>
          I use molecular dynamics and computational chemistry to study nanomaterials, from metal
          nanoparticles and protective coatings to hydrogels and water. I am also the Director
          &amp; CEO of{" "}
          <a
            href={NIMBUS_WEBSITE}
            target="_blank"
            rel="noopener noreferrer"
            className="text-red-600 underline-offset-4 hover:underline dark:text-red-500"
          >
            NimbusMD
          </a>
          , a computational chemistry startup.
        </>
      }
      actions={
        <>
          <a
            href="#work"
            className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            View research
            <PiArrowRightBold className="h-4 w-4" />
          </a>
          <button
            type="button"
            onClick={onContact}
            className="inline-flex items-center gap-2 rounded-full border border-foreground/15 px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-foreground/5"
          >
            <PiEnvelopeSimpleDuotone className="h-4 w-4" />
            Get in touch
          </button>
        </>
      }
      extras={
        <>
          <CredibilityBadges />
          <StatsStrip />
        </>
      }
      backgroundText="MITESHKUMAR MOIRANGTHEM"
    />
  );
};

export default MinimalistHeroDemo;
