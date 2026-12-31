"use client";

import { useActionState } from "react";
import { Button, Field } from "@hena/ui";
import { requestReset } from "../actions";
import type { FormState } from "../contract";
import styles from "../account.module.css";

export function ResetForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(requestReset, {});

  // The same answer whether or not the address holds an account: anything
  // else would let someone test which addresses are registered.
  if (state.done) {
    return (
      <div className={styles.sent} role="status">
        <svg className={styles.sentMark} viewBox="0 0 48 48" aria-hidden="true">
          <rect x="6" y="12" width="36" height="26" fill="none" stroke="var(--hena-teal-600)" strokeWidth="2.5" />
          <path d="M6 14l18 13L42 14" fill="none" stroke="var(--hena-teal-600)" strokeWidth="2.5" />
        </svg>
        <h2>Check your email</h2>
        <p>
          If <strong>{state.email}</strong> has an account, a reset link is on its way. The link can
          be used once and expires.
        </p>
        <p className={styles.minor}>
          Nothing arrived? Check the spam folder, then try again in a few minutes.
        </p>
      </div>
    );
  }

  return (
    <form action={action} className={styles.form}>
      <Field
        label="Email address"
        name="email"
        type="email"
        autoComplete="email"
        placeholder="your@emailaddress.com"
        defaultValue={state.email}
        error={state.fieldErrors?.email}
        required
      />
      <div className={styles.actions}>
        <Button type="submit" block disabled={pending}>
          {pending ? "Sending…" : "Send reset link"}
        </Button>
      </div>
    </form>
  );
}
