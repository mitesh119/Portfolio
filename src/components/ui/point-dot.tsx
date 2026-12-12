/**
 * Consistent bullet marker used for every checklist/point line across the
 * site — a red dot that glows and grows when the cursor is anywhere over
 * its line (parent element needs the `group` class).
 *
 * The dot follows the `--primary` custom property, so a caller can recolour it
 * by passing a class such as `[--primary:var(--year-color)]`.
 */
export function PointDot({ className }: { className?: string }) {
  return (
    <span className={`relative mt-1.5 flex h-2 w-2 shrink-0 ${className ?? ""}`}>
      <span className="absolute inset-0 rounded-full bg-primary transition-all duration-300 ease-out group-hover:scale-[1.6] group-hover:shadow-[0_0_0_3px_color-mix(in_oklab,var(--primary)_22%,transparent)]" />
    </span>
  );
}
