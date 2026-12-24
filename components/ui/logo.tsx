"use client";

import { motion } from "motion/react";
import { Settings } from "lucide-react";

export function Logo({ size = "md" }: { size?: "md" | "lg" }) {
  const big = size === "lg";
  return (
    <motion.div className="flex items-center gap-2.5" whileHover="spin">
      <motion.span
        variants={{ spin: { rotate: 180 } }}
        transition={{ type: "spring", stiffness: 120, damping: 12 }}
        className="grid place-items-center rounded-xl bg-ink p-2 text-amber"
      >
        <Settings size={big ? 28 : 22} />
      </motion.span>
      <span className={`font-display font-extrabold leading-none ${big ? "text-3xl" : "text-xl"}`}>
        Matriz
        <span className="block text-[0.55em] font-semibold uppercase tracking-[0.22em] text-ink-soft">
          ferramentaria
        </span>
      </span>
    </motion.div>
  );
}
