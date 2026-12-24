import { Wrench } from "lucide-react";

export function Spinner({ size = 20 }: { size?: number }) {
  return <Wrench size={size} className="wrench-loader" aria-hidden />;
}

export function LoadingBench({ label = "Afiando as ferramentas..." }: { label?: string }) {
  return (
    <div role="status" className="flex flex-col items-center gap-3 py-16 text-ink-soft">
      <Wrench size={36} className="wrench-loader text-amber-deep" aria-hidden />
      <p className="text-sm">{label}</p>
    </div>
  );
}
