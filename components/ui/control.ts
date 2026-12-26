import clsx from "clsx";

/** Shared look of inputs and selects. */
export function controlClasses(invalid = false, className?: string) {
  return clsx(
    "h-10 w-full rounded-md border bg-surface px-3 text-sm text-ink placeholder:text-muted/70",
    "transition-colors focus:border-accent focus:outline-none focus:ring-3 focus:ring-accent/15",
    "disabled:bg-subtle disabled:text-muted",
    invalid ? "border-danger" : "border-line-strong",
    className,
  );
}
