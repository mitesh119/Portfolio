"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { onSpotlightMove } from "@/lib/spotlight";

/** A short gradient rule that draws itself in under a heading the first time it scrolls into view. */
function HeadingAccent({ className }: { className?: string }) {
  return (
    <motion.span
      aria-hidden
      initial={{ width: 0 }}
      whileInView={{ width: "3.25rem" }}
      viewport={{ once: true }}
      transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "mt-3 block h-[3px] rounded-full bg-gradient-to-r from-primary via-[oklch(0.62_0.17_300)] to-transparent",
        className
      )}
    />
  );
}

export function SectionHeading({
  eyebrow,
  title,
  children,
  className,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("max-w-3xl", className)}>
      {eyebrow && (
        <span className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-primary">
          {eyebrow}
        </span>
      )}
      <h2 className={cn(eyebrow && "mt-3", "text-4xl tracking-tight text-foreground md:text-6xl")}>
        {title}
      </h2>
      <HeadingAccent className="mt-4" />
      {children && (
        <p className="mt-4 text-base leading-relaxed text-foreground/75 md:text-lg">{children}</p>
      )}
    </header>
  );
}

export function SubHeading({ children }: { children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-xl  tracking-tight text-foreground md:text-2xl">{children}</h3>
      <HeadingAccent className="mt-2" />
    </div>
  );
}

export function GlassCard({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div onMouseMove={onSpotlightMove} className={cn("glass spotlight rounded-3xl p-6 md:p-8", className)}>
      {children}
    </div>
  );
}
