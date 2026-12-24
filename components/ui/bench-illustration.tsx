"use client";

import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { Hammer, Ruler, Wrench, Drill, Scissors, Pickaxe } from "lucide-react";

const tools = [
  { Icon: Wrench, x: "8%", color: "text-sage-deep", len: 70, delay: 0 },
  { Icon: Hammer, x: "26%", color: "text-amber-deep", len: 110, delay: 0.4 },
  { Icon: Ruler, x: "44%", color: "text-ink", len: 60, delay: 0.8 },
  { Icon: Drill, x: "62%", color: "text-clay-deep", len: 120, delay: 0.2 },
  { Icon: Scissors, x: "78%", color: "text-sage-deep", len: 80, delay: 0.6 },
  { Icon: Pickaxe, x: "92%", color: "text-amber-deep", len: 50, delay: 1 },
];

export function BenchIllustration() {
  const mx = useMotionValue(0);
  const smooth = useSpring(mx, { stiffness: 80, damping: 12 });
  const rotate = useTransform(smooth, [-1, 1], [-9, 9]);

  return (
    <div
      className="relative h-full min-h-[22rem] w-full overflow-hidden"
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        mx.set(((e.clientX - r.left) / r.width) * 2 - 1);
      }}
      aria-hidden
    >
      <div className="absolute inset-x-0 top-8 h-3 rounded-full bg-ink/80 shadow-md" />
      {tools.map(({ Icon, x, color, len, delay }, i) => (
        <motion.div
          key={i}
          className="absolute top-10 flex -translate-x-1/2 flex-col items-center"
          style={{ left: x, rotate, transformOrigin: "top center" }}
          initial={{ y: -200, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: "spring", delay: delay * 0.5, stiffness: 70, damping: 9 }}
        >
          <span className="h-3 w-3 rounded-full border-2 border-steel bg-tag" />
          <span className="w-px bg-steel" style={{ height: len }} />
          <span className={`rounded-xl border-2 border-dashed border-steel bg-tag/80 p-3 ${color} sway`} style={{ animationDelay: `${delay}s` }}>
            <Icon size={44} strokeWidth={1.6} />
          </span>
        </motion.div>
      ))}
    </div>
  );
}
