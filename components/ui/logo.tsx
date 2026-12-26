import clsx from "clsx";

/** A die seen from above: plate, locating holes and bore. */
export function Logo({ inverse = false }: { inverse?: boolean }) {
  return (
    <span className={clsx("inline-flex items-center gap-2.5", inverse ? "text-white" : "text-ink")}>
      <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden>
        <rect width="28" height="28" rx="6" className={inverse ? "fill-night-accent" : "fill-accent"} />
        <g className={inverse ? "stroke-night" : "stroke-white"} fill="none" strokeWidth="1.5">
          <circle cx="14" cy="14" r="5.5" />
          <path d="M14 5v5M14 18v5M5 14h5M18 14h5" />
        </g>
      </svg>
      <span className="text-lg font-semibold tracking-tight">Matriz</span>
    </span>
  );
}
