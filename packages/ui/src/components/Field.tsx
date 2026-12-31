"use client";

import { useId } from "react";
import type { InputHTMLAttributes, ReactNode } from "react";
import styles from "./Field.module.css";

export interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: ReactNode;
  error?: string;
  optional?: boolean;
  /**
   * Something that sits inside the control's own box at the trailing edge -
   * the show/hide button on a password, for instance. It is a slot here
   * rather than a second component so the label, hint and error wiring
   * stays in this one place.
   */
  trailing?: ReactNode;
}

/**
 * Label, control, hint and error as one unit, wired together with ids so the
 * error is announced. Every form control in both apps goes through this ...
 * it is the only place the accessibility wiring has to be right.
 */
export function Field({
  label,
  hint,
  error,
  optional = false,
  trailing,
  id,
  className,
  ...rest
}: FieldProps) {
  const generated = useId();
  const fieldId = id ?? generated;
  const hintId = `${fieldId}-hint`;
  const errorId = `${fieldId}-error`;

  const describedBy =
    [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(" ") || undefined;

  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={fieldId}>
        {label}
        {optional ? <span className={styles.optional}> (optional)</span> : null}
      </label>
      <div className={trailing ? styles.withTrailing : undefined}>
        <input
          id={fieldId}
          className={[
            styles.control,
            error ? styles.invalid : "",
            trailing ? styles.hasTrailing : "",
            className ?? "",
          ]
            .filter(Boolean)
            .join(" ")}
          aria-describedby={describedBy}
          aria-invalid={error ? true : undefined}
          {...rest}
        />
        {trailing}
      </div>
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
