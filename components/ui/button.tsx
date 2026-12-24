"use client";

import clsx from "clsx";
import { motion } from "motion/react";
import type { ComponentProps } from "react";
import { Spinner } from "./spinner";

type Variant = "primary" | "ghost" | "danger";

const styles: Record<Variant, string> = {
  primary: "bg-ink text-tag border-ink hover:bg-[#3b4950] shadow-[0_3px_0_#1c2428]",
  ghost: "bg-tag text-ink border-line hover:bg-bench shadow-[0_3px_0_var(--line)]",
  danger: "bg-clay text-white border-clay-deep hover:bg-clay-deep shadow-[0_3px_0_var(--clay-deep)]",
};

type Props = Omit<ComponentProps<typeof motion.button>, "children"> & {
  variant?: Variant;
  loading?: boolean;
  children?: React.ReactNode;
};

export function Button({ variant = "primary", loading, disabled, className, children, type = "button", ...rest }: Props) {
  return (
    <motion.button
      type={type}
      disabled={disabled || loading}
      whileHover={{ y: -1, rotate: -0.6 }}
      whileTap={{ y: 3, scale: 0.98, rotate: 1.5, boxShadow: "0 0 0 transparent" }}
      transition={{ type: "spring", stiffness: 500, damping: 22 }}
      className={clsx(
        "inline-flex items-center justify-center gap-2 rounded-xl border-2 px-4 py-2.5 text-sm font-semibold",
        "disabled:cursor-not-allowed disabled:opacity-60",
        styles[variant],
        className,
      )}
      {...rest}
    >
      {loading && <Spinner size={16} />}
      {children}
    </motion.button>
  );
}
