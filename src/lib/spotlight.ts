import type { MouseEvent } from "react";

/**
 * Feeds the pointer position to the `spotlight` CSS utility (see globals.css) as --mx / --my, so a soft
 * glow follows the cursor across a card. Attach it as `onMouseMove` on any element using that utility.
 */
export function onSpotlightMove(event: MouseEvent<HTMLElement>) {
  const el = event.currentTarget;
  const rect = el.getBoundingClientRect();
  el.style.setProperty("--mx", `${event.clientX - rect.left}px`);
  el.style.setProperty("--my", `${event.clientY - rect.top}px`);
}
