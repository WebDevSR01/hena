"use client";

import { useId } from "react";
import type { InputHTMLAttributes, ReactNode } from "react";
import styles from "./CheckboxField.module.css";

export interface CheckboxFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: ReactNode;
  hint?: ReactNode;
  error?: string;
}

/**
 * A checkbox with its label, hint and error wired together.
 *
 * Separate from Field because the label sits beside the control rather than
 * above it, and the error has to hang under the text rather than the box.
 * Same rule as Field: every checkbox in both apps goes through here, so the
 * accessibility wiring is written once.
 */
export function CheckboxField({
  label,
  hint,
  error,
  id,
  className,
  ...rest
}: CheckboxFieldProps) {
  const generated = useId();
  const fieldId = id ?? generated;
  const hintId = `${fieldId}-hint`;
  const errorId = `${fieldId}-error`;

  const describedBy =
    [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(" ") || undefined;

  return (
    <div className={[styles.field, className ?? ""].filter(Boolean).join(" ")}>
      <label className={styles.row} htmlFor={fieldId}>
        <input
          id={fieldId}
          type="checkbox"
          className={styles.box}
          aria-describedby={describedBy}
          aria-invalid={error ? true : undefined}
          {...rest}
        />
        <span className={styles.text}>{label}</span>
      </label>
      {hint ? (
        <p id={hintId} className={styles.hint}>
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className={styles.error} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
