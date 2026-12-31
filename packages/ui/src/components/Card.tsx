import type { ElementType, HTMLAttributes, ReactNode } from "react";
import styles from "./Card.module.css";

export interface CardProps extends HTMLAttributes<HTMLElement> {
  tone?: "raised" | "quiet" | "inverse";
  as?: ElementType;
  children: ReactNode;
}

/**
 * The repeating surface of the marketplace: listing summaries, order rows,
 * form panels. The sand rule on top is the editorial signature carried over
 * from the approved design.
 */
export function Card({
  tone = "raised",
  as: Tag = "div",
  className,
  children,
  ...rest
}: CardProps) {
  const toneClass = tone === "raised" ? "" : styles[tone];
  return (
    <Tag
      className={[styles.card, toneClass, className ?? ""].filter(Boolean).join(" ")}
      {...rest}
    >
      {children}
    </Tag>
  );
}
