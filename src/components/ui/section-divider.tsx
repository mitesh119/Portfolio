/** A faint gradient hairline with a small diamond in the middle, to separate big blocks of a page. */
export function SectionDivider() {
  return (
    <div aria-hidden className="flex items-center gap-4 py-1">
      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-border to-border" />
      <span className="h-1.5 w-1.5 rotate-45 rounded-[1px] bg-primary/50" />
      <span className="h-px flex-1 bg-gradient-to-l from-transparent via-border to-border" />
    </div>
  );
}
