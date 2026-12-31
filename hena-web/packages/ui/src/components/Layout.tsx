import type { CSSProperties, ElementType, ReactNode } from "react";
import styles from "./Layout.module.css";

type Gap = "1" | "2" | "3" | "4" | "5" | "6" | "7";
const space = (g?: Gap) => (g ? `var(--space-${g})` : undefined);

interface Base {
  id?: string;
  children: ReactNode;
  as?: ElementType;
  className?: string;
  style?: CSSProperties;
  /**
   * Landmark labelling. These are listed rather than taken by a spread
   * because a layout element rendered as <section> or <nav> is announced by
   * its name, and silently dropping the label leaves an unnamed landmark.
   */
  "aria-label"?: string;
  "aria-labelledby"?: string;
  role?: string;
}

/** Pull the labelling props out so every component passes them on. */
function aria(p: Base) {
  return {
    "aria-label": p["aria-label"],
    "aria-labelledby": p["aria-labelledby"],
    role: p.role,
  };
}

/** Vertical rhythm. One gap value, applied between children only. */
export function Stack({ children, as: Tag = "div", gap, className, style }: Base & { gap?: Gap }) {
  return (
    <Tag
      className={[styles.stack, className].filter(Boolean).join(" ")}
      style={{ ["--stack-gap" as string]: space(gap), ...style }}
    >
      {children}
    </Tag>
  );
}

/** Horizontal group that wraps: filters, badges, button rows. */
export function Cluster({
  children,
  as: Tag = "div",
  gap,
  between = false,
  className,
  style,
}: Base & { gap?: Gap; between?: boolean }) {
  return (
    <Tag
      className={[styles.cluster, between ? styles.clusterBetween : "", className]
        .filter(Boolean)
        .join(" ")}
      style={{ ["--cluster-gap" as string]: space(gap), ...style }}
    >
      {children}
    </Tag>
  );
}

/** The page measure. Every route body sits in one of these. */
/**
 * `fill` makes the page take the height left between masthead and footer and
 * centre its content in it. For single-task screens — sign in, reset a
 * password — where one short form should not need scrolling to reach. The
 * page still grows and scrolls when the content is taller than the viewport.
 */
export function Page(
  props: Base & { fill?: boolean },
) {
  const { children, as: Tag = "main", className, style, id, fill } = props;
  return (
    <Tag
      id={id}
      className={[styles.page, fill ? styles.pageFill : "", className]
        .filter(Boolean)
        .join(" ")}
      style={style}
      {...aria(props)}
    >
      {children}
    </Tag>
  );
}

/**
 * A band that reaches both edges of the viewport.
 *
 * Only for a background that should not stop at the container: a dark hero,
 * an image band, a coloured section. Text and cards stay in the content
 * track, because a line of body copy running the width of a wide monitor is
 * unreadable. Use `inset` to pad the band's own content back to the page
 * edge so it lines up with everything above it.
 */
export function Bleed(props: Base & { inset?: "both" | "start" }) {
  const { children, as: Tag = "section", inset, className, style, id } = props;
  const insetClass =
    inset === "both" ? styles.bleedInset : inset === "start" ? styles.bleedInsetStart : "";
  return (
    <Tag
      id={id}
      className={[styles.bleed, insetClass, className].filter(Boolean).join(" ")}
      style={style}
      {...aria(props)}
    >
      {children}
    </Tag>
  );
}

/** Responsive card grid: listings, orders, events. */
export function Grid({ children, min, className, style }: Base & { min?: string }) {
  return (
    <div
      className={[styles.grid, className].filter(Boolean).join(" ")}
      style={{ ["--grid-min" as string]: min, ...style }}
    >
      {children}
    </div>
  );
}

/** The small caps kicker above a heading, carried from the approved design. */
export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={[styles.eyebrow, className].filter(Boolean).join(" ")}>{children}</span>;
}
