/**
 * Consistent bullet marker used for every checklist/point line across the
 * site — a red dot that glows and grows when the cursor is anywhere over
 * its line (parent element needs the `group` class).
 */
export function PointDot() {
  return (
    <span className="relative mt-1.5 flex h-2 w-2 shrink-0">
      <span className="absolute inset-0 rounded-full bg-primary transition-all duration-300 ease-out group-hover:scale-[1.6] group-hover:shadow-[0_0_0_3px_color-mix(in_oklab,var(--primary)_22%,transparent)]" />
    </span>
  );
}
