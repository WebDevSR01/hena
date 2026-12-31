"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Button, CheckboxField, Field, PasswordField } from "@hena/ui";
import { signUp } from "../actions";
import { PASSWORD_MIN, type FormState } from "../contract";
import styles from "../account.module.css";

export function SignUpForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(signUp, {});

  return (
    <>
      {state.error ? (
        <p className={styles.notice} role="alert">
          {state.error}
        </p>
      ) : null}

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
        <PasswordField
          label="Password"
          name="password"
          autoComplete="new-password"
          placeholder={`At least ${PASSWORD_MIN} characters`}
          minLength={PASSWORD_MIN}
          error={state.fieldErrors?.password}
          hint={`At least ${PASSWORD_MIN} characters.`}
          required
        />

        <CheckboxField
          name="terms"
          value="yes"
          error={state.fieldErrors?.terms}
          label={
            <>
              I accept the <Link href="/terms">terms</Link> and the{" "}
              <Link href="/privacy">privacy notice</Link>.
            </>
          }
        />

        {/* Consent to marketing is separate and optional. Verification and
            recovery messages are necessary account communications and are not
            covered by this box. */}
        <CheckboxField
          name="marketing"
          value="yes"
          label="Send me the newsletter. Optional."
        />

        <div className={styles.actions}>
          <Button type="submit" block disabled={pending}>
            {pending ? "Creating your account…" : "Create account"}
          </Button>
        </div>
      </form>
    </>
  );
}
