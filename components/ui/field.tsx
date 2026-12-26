"use client";

import clsx from "clsx";
import { useField } from "formik";
import { useId, type InputHTMLAttributes, type ReactNode } from "react";
import { controlClasses } from "./control";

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
      <label htmlFor={id} className="text-[13px] font-medium text-ink">
        {label}
      </label>
      <input
        id={id}
        {...field}
        {...props}
        onChange={(e) => helpers.setValue(format ? format(e.target.value) : e.target.value)}
        aria-invalid={showError}
        aria-describedby={describedBy}
        className={controlClasses(showError, clsx(mono && "font-mono", className))}
      />
      {showError ? (
        <p id={`${id}-err`} role="alert" className="text-xs font-medium text-danger">
          {meta.error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-xs text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
