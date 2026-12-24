"use client";

import clsx from "clsx";
import { useField } from "formik";
import { useId, type InputHTMLAttributes, type ReactNode } from "react";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  name: string;
  label: string;
  hint?: ReactNode;
  mono?: boolean;
  format?: (value: string) => string;
};

export function Field({ label, hint, mono, format, className, ...props }: Props) {
  const [field, meta, helpers] = useField(props.name);
  const id = useId();
  const showError = Boolean(meta.touched && meta.error);
  const describedBy = showError ? `${id}-err` : hint ? `${id}-hint` : undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold text-ink">
        {label}
      </label>
      <input
        id={id}
        {...field}
        {...props}
        onChange={(e) => helpers.setValue(format ? format(e.target.value) : e.target.value)}
        aria-invalid={showError}
        aria-describedby={describedBy}
        className={clsx(
          "w-full rounded-xl border-2 bg-white/70 px-3.5 py-2.5 text-[15px] text-ink placeholder:text-ink-soft/60",
          "transition-colors focus:border-sage-deep focus:bg-white focus:outline-none",
          showError ? "border-clay" : "border-line",
          mono && "font-mono text-sm",
          className,
        )}
      />
      {showError ? (
        <p id={`${id}-err`} role="alert" className="text-xs font-medium text-clay-deep">
          {meta.error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-xs text-ink-soft">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
