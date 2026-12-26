import type { ReactNode } from "react";
import { Logo } from "@/components/ui/logo";

/** Technical drawing of a die plate, with its title block. Decorative. */
function Drawing() {
  const holes = [
    [96, 96],
    [384, 96],
    [96, 264],
    [384, 264],
  ];

  return (
    <svg viewBox="0 0 480 360" className="w-full max-w-xl text-night-accent" fill="none" stroke="currentColor" aria-hidden>
      <rect x="60" y="60" width="360" height="240" rx="8" strokeWidth="1.5" />
      <rect x="140" y="112" width="200" height="136" strokeWidth="1" opacity="0.55" />
      <circle cx="240" cy="180" r="48" strokeWidth="1.5" />
      <circle cx="240" cy="180" r="30" strokeWidth="1" opacity="0.55" />
      {holes.map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y} r="11" strokeWidth="1.5" />
          <path d={`M${x - 18} ${y}h36M${x} ${y - 18}v36`} strokeWidth="0.75" opacity="0.6" />
        </g>
      ))}
      {/* centre lines */}
      <path d="M36 180h408M240 36v288" strokeWidth="0.75" strokeDasharray="14 4 2 4" opacity="0.6" />
      {/* dimensions */}
      <g strokeWidth="0.75" opacity="0.75">
        <path d="M60 52V18M420 52V18M60 26h360M60 26l9-3v6zM420 26l-9-3v6z" />
        <path d="M428 60h34M428 300h34M454 60v240M454 60l-3 9h6zM454 300l-3-9h6z" />
      </g>
      <g stroke="none" fill="currentColor" className="font-mono" fontSize="11">
        <text x="240" y="19" textAnchor="middle">360</text>
        <text x="470" y="180" textAnchor="middle" transform="rotate(90 470 180)">240</text>
        <text x="284" y="134">Ø96</text>
      </g>
    </svg>
  );
}

export function AuthLayout({ area, title, description, children }: { area: string; title: string; description: string; children: ReactNode }) {
  return (
    <main className="grid min-h-screen lg:grid-cols-[1.15fr_1fr]">
      <section className="hidden flex-col justify-between gap-8 bg-night p-10 text-night-muted lg:flex">
        <Logo inverse />
        <div className="flex justify-center">
          <Drawing />
        </div>
        <dl className="grid grid-cols-[2fr_1fr] divide-x divide-night-line border border-night-line text-sm">
          <div className="px-4 py-3">
            <dt className="text-xs">Sistema</dt>
            <dd className="font-medium text-white">Orçamentos para ferramentarias</dd>
          </div>
          <div className="px-4 py-3">
            <dt className="text-xs">Área</dt>
            <dd className="font-medium text-white">{area}</dd>
          </div>
        </dl>
      </section>
      <section className="flex items-center justify-center bg-surface px-6 py-12">
        <div className="animate-rise w-full max-w-sm">
          <div className="mb-10 lg:hidden">
            <Logo />
          </div>
          <h1 className="text-2xl font-semibold">{title}</h1>
          <p className="mb-7 mt-1.5 text-sm text-muted">{description}</p>
          {children}
        </div>
      </section>
    </main>
  );
}
