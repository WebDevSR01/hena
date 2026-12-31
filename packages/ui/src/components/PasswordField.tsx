"use client";

import { useState } from "react";
import { Field, type FieldProps } from "./Field";
import styles from "./PasswordField.module.css";

export type PasswordFieldProps = Omit<FieldProps, "type" | "trailing">;

/**
 * The eye, drawn in the same language as the basket in the masthead:
 * strokes of the current colour, 1.5 wide, square ends and mitred joins, so
 * it belongs to this design rather than to an icon set.
 *
 * Open when the password is hidden and struck through when it is showing:
 * the drawing says what pressing it will do, which is the way round people
 * already read this control.
 */
function Eye({ struck }: { struck: boolean }) {
  return (
    <svg
      className={styles.icon}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M1.75 12S5.6 5.5 12 5.5 22.25 12 22.25 12 18.4 18.5 12 18.5 1.75 12 1.75 12Z" />
      <circle cx="12" cy="12" r="2.75" />
      {struck ? <path d="m4.5 4.5 15 15" /> : null}
    </svg>
  );
}

/**
 * A password field you can read back.
 *
 * Typing a long password blind is where most sign-in mistakes come from, and
 * the usual answer - a second "confirm" box - only doubles the typing. The
 * button swaps the input between `password` and `text`.
 *
 * It is `type="button"`, or it would submit the form it sits in.
 *
 * The name changes - "Show password" / "Hide password" - and there is no
 * aria-pressed. One or the other, not both: a button announced as "Hide
 * password, pressed" asks the listener to work out whether the password is
 * hidden or showing, which is the one thing the control exists to tell
 * them. A changing name says it outright. (It carried aria-pressed while
 * the button read "Show"/"Hide" in words; with only a drawing left, the
 * name is doing all the work and the state bit became noise.)
 *
 * The name lives in a visually hidden span because the eye is aria-hidden -
 * without it the button would announce as nothing at all.
 *
 * It starts hidden every time. Nothing remembers that it was left open: a
 * password in plain text should not survive a reload or the next visit.
 */
export function PasswordField(props: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);

  return (
    <Field
      {...props}
      type={visible ? "text" : "password"}
      trailing={
        <button
          type="button"
          className={styles.reveal}
          onClick={() => setVisible((v) => !v)}
        >
          <Eye struck={visible} />
          <span className={styles.srOnly}>{visible ? "Hide password" : "Show password"}</span>
        </button>
      }
    />
  );
}
