"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Button, Field, PasswordField } from "@hena/ui";
import { signIn } from "../actions";
import type { FormState } from "../contract";
import styles from "../account.module.css";

export function SignInForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(signIn, {});

  return (
    <>
      {state.error ? (
        <p className={styles.notice} role="alert">
          {state.error}
        </p>
      ) : null}

      <form action={action} className={styles.form}>
        {/* Where to go once signed in. Re-checked on the server, because
            anything that arrives from a URL is attacker-supplied. */}
        {next ? <input type="hidden" name="next" value={next} /> : null}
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
        <PasswordField
          label="Password"
          name="password"
          autoComplete="current-password"
          placeholder="Your password"
          error={state.fieldErrors?.password}
          required
        />
        <div className={styles.actions}>
          <Button type="submit" block disabled={pending}>
            {pending ? "Signing in…" : "Sign in"}
          </Button>
        </div>
        <p className={styles.minor} style={{ margin: 0 }}>
          <Link href="/account/reset-password">Forgotten your password?</Link>
        </p>
      </form>
    </>
  );
}
