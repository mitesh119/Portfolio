/**
 * A soft, slowly drifting colour glow behind the hero. Pure CSS (no canvas), so it costs nothing at
 * rest, and `motion-reduce` freezes it. The edges are masked out so it never shows a hard boundary.
 */
export function HeroAurora() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden [mask-image:radial-gradient(ellipse_70%_60%_at_50%_42%,black_35%,transparent_100%)]"
    >
      <div className="absolute left-[8%] top-[6%] h-[26rem] w-[26rem] rounded-full bg-primary/25 blur-[90px] animate-[aurora-drift_16s_ease-in-out_infinite] motion-reduce:animate-none dark:bg-primary/20" />
      <div className="absolute right-[6%] top-[14%] h-[24rem] w-[24rem] rounded-full bg-[oklch(0.7_0.14_300/0.22)] blur-[90px] animate-[aurora-drift_21s_ease-in-out_infinite_reverse] motion-reduce:animate-none dark:bg-[oklch(0.6_0.14_300/0.2)]" />
      <div className="absolute bottom-[8%] left-[32%] h-[22rem] w-[22rem] rounded-full bg-[oklch(0.78_0.11_210/0.22)] blur-[90px] animate-[aurora-drift_25s_ease-in-out_infinite] motion-reduce:animate-none dark:bg-[oklch(0.62_0.11_210/0.18)]" />
    </div>
  );
}
