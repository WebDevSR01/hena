import type { ReactNode } from "react";
import styles from "./Badge.module.css";

type Tone = "neutral" | "positive" | "caution" | "critical" | "accent";

export interface BadgeProps {
  tone?: Tone;
  children: ReactNode;
  /** Prefix read only by assistive technology, e.g. "Order status:". */
  label?: string;
}

/**
 * Small state marker: order state, listing state, deal state, "open to trades".
 * Colour never carries the meaning on its own ... the word does.
 */
export function Badge({ tone = "neutral", children, label }: BadgeProps) {
  return (
    <span className={`${styles.badge} ${styles[tone]}`}>
      {label ? <span className="hena-sr-only">{label} </span> : null}
      {children}
    </span>
  );
}
