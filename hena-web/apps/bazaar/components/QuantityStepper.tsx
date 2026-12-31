"use client";

import styles from "./QuantityStepper.module.css";

/**
 * Minus, the number, plus.
 *
 * A dropdown of 1 to 10 was two interactions to change a quantity by one, and
 * it capped the list at an arbitrary length. Stepping is one press.
 *
 * The buttons name the item, because "Increase" alone tells a screen
 * reader nothing when a cart holds three lines. The number is announced on
 * change rather than read as part of the button, so pressing plus repeatedly
 * reads the new count each time and not the button name again.
 */
export function QuantityStepper({
  value,
  min = 1,
  max,
  label,
  onChange,
}: {
  value: number;
  min?: number;
  max: number;
  /** What is being counted, named in full for assistive technology. */
  label: string;
  onChange: (next: number) => void;
}) {
  const atMin = value <= min;
  const atMax = value >= max;

  return (
    <div className={styles.stepper} role="group" aria-label={`Quantity of ${label}`}>
      <button
        type="button"
        className={styles.step}
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={atMin}
        aria-label={`Decrease quantity of ${label}`}
      >
        <span aria-hidden="true">&minus;</span>
      </button>
      <span className={styles.value} aria-live="polite" aria-atomic="true">
        {value}
      </span>
      <button
        type="button"
        className={styles.step}
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={atMax}
        aria-label={`Increase quantity of ${label}`}
      >
        <span aria-hidden="true">+</span>
      </button>
    </div>
  );
}
