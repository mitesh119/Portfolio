'use client';

import React from 'react';
import Image from 'next/image';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';
import { cn } from '@/lib/utils';
import { HeroAurora } from '@/components/ui/hero-aurora';

interface MinimalistHeroProps {
  imageSrc: string;
  imageAlt: string;
  /** The intro paragraph shown under the name. */
  overlayText: React.ReactNode;
  /** The name, shown as the page heading. */
  backgroundText?: string;
  /** Short role / affiliation line shown between the portrait and the intro. */
  tagline?: React.ReactNode;
  /** Call-to-action buttons shown under the intro. */
  actions?: React.ReactNode;
  /** Extra content (credential chips, stats) shown below the call-to-action buttons. */
  extras?: React.ReactNode;
  /** CSS object-position used to centre the crop on the face. */
  imagePosition?: string;
  className?: string;
}

const EASE = [0.22, 1, 0.36, 1] as const;

export const MinimalistHero = ({
  imageSrc,
  imageAlt,
  overlayText,
  backgroundText,
  tagline,
  actions,
  extras,
  imagePosition = '50% 50%',
  className,
}: MinimalistHeroProps) => {
  const reduceMotion = useReducedMotion();

  // The portrait tilts a few degrees toward the pointer.
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const rotateY = useSpring(useTransform(pointerX, [-1, 1], [-7, 7]), { stiffness: 120, damping: 18 });
  const rotateX = useSpring(useTransform(pointerY, [-1, 1], [6, -6]), { stiffness: 120, damping: 18 });

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduceMotion) return;
    pointerX.set((e.clientX / window.innerWidth) * 2 - 1);
    pointerY.set((e.clientY / window.innerHeight) * 2 - 1);
  };
  const onPointerLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  return (
    <div
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className={cn(
        'relative flex w-full flex-col items-center justify-center gap-5 px-6 pb-6 pt-28 md:min-h-[100svh] md:pb-12 font-sans md:gap-8 md:px-12 md:pt-32',
        className
      )}
    >
      <HeroAurora />

      {/* Name above, portrait below: a centred column, the name tucked slightly into the photo's top edge. */}
      <div className="relative flex flex-col items-center gap-2 md:gap-3">
        {backgroundText && (
          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.5 }}
            className="pointer-events-none relative z-30 w-max max-w-none whitespace-nowrap text-center font-heading text-lg uppercase leading-tight tracking-[0.1em] text-foreground sm:mb-1 sm:text-2xl sm:tracking-[0.12em] md:mb-2 md:text-3xl md:tracking-[0.16em] lg:text-4xl"
          >
            {backgroundText}
          </motion.h1>
        )}

        {/* Portrait: soft coloured glow, gentle tilt */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.15 }}
          style={reduceMotion ? undefined : { rotateX, rotateY, transformPerspective: 900 }}
          className="relative h-[min(200px,28vh)] w-[min(200px,28vh)] shrink-0 sm:h-[min(240px,32vh)] sm:w-[min(240px,32vh)] md:h-[min(280px,36vh)] md:w-[min(280px,36vh)] lg:h-[min(320px,40vh)] lg:w-[min(320px,40vh)]"
        >
          <div
            aria-hidden
            className="absolute -inset-8 rounded-full bg-gradient-to-br from-primary/30 via-primary/10 to-transparent blur-3xl"
          />
          <div className="relative h-full w-full overflow-hidden rounded-full ring-1 ring-foreground/10 shadow-[0_24px_60px_-20px_var(--lift-shadow)]">
            <Image
              src={imageSrc}
              alt={imageAlt}
              fill
              priority
              sizes="(min-width: 1024px) 320px, (min-width: 768px) 280px, (min-width: 640px) 240px, 200px"
              className="object-cover"
              style={{ objectPosition: imagePosition }}
            />
          </div>
        </motion.div>
      </div>

      {tagline && (
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="-mb-2 text-center font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-foreground/60 sm:text-xs md:-mb-4"
        >
          {tagline}
        </motion.p>
      )}

      {/* Intro */}
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.6 }}
        className="mx-auto max-w-3xl text-balance text-center text-base font-medium leading-relaxed text-foreground sm:text-lg"
      >
        {overlayText}
      </motion.p>

      {actions && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.75 }}
          className="flex flex-wrap items-center justify-center gap-3"
        >
          {actions}
        </motion.div>
      )}

      {extras}
    </div>
  );
};
