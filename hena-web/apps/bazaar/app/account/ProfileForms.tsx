"use client";

import { useActionState } from "react";
import { Badge, Button, Field } from "@hena/ui";
import { signOutEverywhere, updateProfile } from "./actions";
import type { FormState } from "./contract";
import type { SessionInfo } from "@/lib/types";
import styles from "./account.module.css";

export function ProfileForm({
  displayName,
  city,
}: {
  displayName: string;
  city: string | null;
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(updateProfile, {});

  return (
    <>
      {state.error ? (
        <p className={styles.notice} role="alert">
          {state.error}
        </p>
      ) : null}
      <form action={action} className={styles.form}>
        <Field
          label="Display name"
          name="displayName"
          defaultValue={displayName}
          maxLength={60}
          error={state.fieldErrors?.displayName}
          hint="Shown on your listings, reviews and messages."
          required
        />
        <Field
          label="City"
          name="city"
          defaultValue={city ?? ""}
          hint="Used to show nearby listings. Never shown as a full address."
          optional
        />
        <div className={styles.actions}>
          <Button type="submit" disabled={pending}>
            {pending ? "Saving…" : "Save profile"}
          </Button>
        </div>
      </form>
    </>
  );
}

export function SessionList({ sessions }: { sessions: SessionInfo[] }) {
  const [state, action, pending] = useActionState<FormState, FormData>(signOutEverywhere, {});

  return (
    <>
      <ul className={styles.list}>
        {sessions.map((s) => (
          <li key={s.id} className={styles.item}>
            <div>
              <p className={styles.itemName}>
                {s.device}
                {s.current ? (
                  <>
                    {" "}
                    <Badge tone="positive">This device</Badge>
                  </>
                ) : null}
              </p>
              <p className={styles.itemMeta}>
                {s.place ? `${s.place} · ` : ""}
                last active{" "}
                {new Date(s.lastActiveAt).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "long",
                })}
              </p>
            </div>
          </li>
        ))}
      </ul>
      {state.error ? (
        <p className={styles.notice} role="alert" style={{ marginTop: "var(--space-4)" }}>
          {state.error}
        </p>
      ) : null}
      <form action={action} style={{ marginTop: "var(--space-4)" }}>
        <Button type="submit" tone="quiet" disabled={pending}>
          {pending ? "Signing out…" : "Sign out everywhere"}
        </Button>
      </form>
    </>
  );
}
