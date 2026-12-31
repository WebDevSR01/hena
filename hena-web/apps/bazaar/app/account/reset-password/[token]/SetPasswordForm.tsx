"use client";

import { useActionState } from "react";
import { Button, PasswordField } from "@hena/ui";
import { setPassword } from "../../actions";
import { PASSWORD_MIN, type FormState } from "../../contract";
import styles from "../../account.module.css";

export function SetPasswordForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(setPassword, {});

  return (
    <>
      {state.error ? (
        <p className={styles.notice} role="alert">
          {state.error}
        </p>
      ) : null}

      <form action={action} className={styles.form}>
        {/* The token stays in the URL and is read on the server. It is single
            use and expires, so a replayed link must be refused. */}
        <PasswordField
          label="New password"
          name="password"
          autoComplete="new-password"
          placeholder={`At least ${PASSWORD_MIN} characters`}
          minLength={PASSWORD_MIN}
          error={state.fieldErrors?.password}
          hint={`At least ${PASSWORD_MIN} characters.`}
          required
        />
        <PasswordField
          label="Confirm new password"
          name="confirm"
          autoComplete="new-password"
          placeholder="Type it again"
          error={state.fieldErrors?.confirm}
          required
        />
        <div className={styles.actions}>
          <Button type="submit" block disabled={pending}>
            {pending ? "Saving…" : "Save new password"}
          </Button>
        </div>
        <p className={styles.minor} style={{ margin: 0 }}>
          Setting a new password signs you out everywhere else.
        </p>
      </form>
    </>
  );
}
