import type { ButtonHTMLAttributes, ReactNode } from "react";
import styles from "./Button.module.css";

type Tone = "primary" | "quiet" | "bare" | "critical";
type Size = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  tone?: Tone;
  size?: Size;
  block?: boolean;
  children: ReactNode;
}

/**
 * The single action control. `bare` is a link-styled button for in-text
 * actions; it is still a button, so it stays keyboard and screen-reader
 * correct. Anything that navigates should be an anchor, not this: give the
 * anchor `buttonClass()` so it looks the same without lying about what it is.
 *
 * `type` defaults to "button", not the HTML default of "submit". A button
 * that submits a form should say so; the opposite default turns every
 * onClick button dropped into a form into an accidental submit.
 */
export function buttonClass({
  tone = "primary",
  size = "md",
  block = false,
  className,
}: {
  tone?: Tone;
  size?: Size;
  block?: boolean;
  className?: string;
} = {}) {
  return [
    styles.button,
    styles[tone],
    size !== "md" ? styles[size] : "",
    block ? styles.block : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");
}

export function Button({
  tone = "primary",
  size = "md",
  block = false,
  type = "button",
  className,
  children,
  ...rest
}: ButtonProps) {
  return (
    <button type={type} className={buttonClass({ tone, size, block, className })} {...rest}>
      {children}
    </button>
  );
}
