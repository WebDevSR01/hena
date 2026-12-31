"use client";

import { useActionState, useState } from "react";
import { Badge, Button, CheckboxField, Field } from "@hena/ui";
import { requestDeletion, requestExport, updateConsent } from "../actions";
import type { FormState } from "../contract";
import type { PrivacyRequest } from "@/lib/types";
import styles from "../account.module.css";

const when = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

const statusLabel: Record<string, string> = {
  received: "Received",
  in_progress: "In progress",
  ready: "Ready",
  completed: "Completed",
  rejected: "Rejected",
};

export function ConsentForm({ marketing }: { marketing: boolean }) {
  const [state, action, pending] = useActionState<FormState, FormData>(updateConsent, {});

  return (
    <>
      {state.error ? (
        <p className={styles.notice} role="alert">
          {state.error}
        </p>
      ) : null}
      <form action={action}>
        <CheckboxField
          name="marketing"
          value="yes"
          defaultChecked={marketing}
          label="Send me the newsletter and occasional updates."
          hint="Optional. Messages about your account, orders and security are sent either way — those are not marketing."
        />
        <div className={styles.actions} style={{ marginTop: "var(--space-4)" }}>
          <Button type="submit" disabled={pending}>
            {pending ? "Saving…" : "Save preferences"}
          </Button>
        </div>
      </form>
    </>
  );
}

export function ExportSection({ requests }: { requests: PrivacyRequest[] }) {
  const [state, action, pending] = useActionState<FormState, FormData>(requestExport, {});
  const exports = requests.filter((r) => r.kind === "export");
  const inFlight = exports.find((r) => r.status === "received" || r.status === "in_progress");

  return (
    <>
      {state.error ? (
        <p className={styles.notice} role="alert">
          {state.error}
        </p>
      ) : null}

      {exports.length > 0 ? (
        <ul className={styles.list} style={{ marginBottom: "var(--space-4)" }}>
          {exports.map((r) => (
            <li key={r.id} className={styles.item}>
              <div>
                <p className={styles.itemName}>Requested {when(r.requestedAt)}</p>
                {r.readyAt ? (
                  <p className={styles.itemMeta}>Ready {when(r.readyAt)}. Download links expire.</p>
                ) : null}
              </div>
              <Badge tone={r.status === "completed" || r.status === "ready" ? "positive" : "neutral"}>
                {statusLabel[r.status]}
              </Badge>
            </li>
          ))}
        </ul>
      ) : null}

      <form action={action}>
        <Button type="submit" tone="quiet" disabled={pending || !!inFlight}>
          {inFlight
            ? "Export already in progress"
            : pending
              ? "Requesting…"
              : "Request a copy of my data"}
        </Button>
      </form>
    </>
  );
}

/**
 * Deletion is a request for review, not an immediate erase.
 *
 * The specification: "Personal data is removed or anonymised; open orders and
 * bookings must be completed or cancelled first; financial records are kept
 * in anonymised form." So the control is blocked while orders are open, and
 * the copy says plainly what is kept and why.
 */
export function DeletionSection({
  openOrderCount,
  requests,
}: {
  openOrderCount: number;
  requests: PrivacyRequest[];
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(requestDeletion, {});
  const [open, setOpen] = useState(false);
  const existing = requests.find(
    (r) => r.kind === "deletion" && r.status !== "completed" && r.status !== "rejected",
  );

  if (existing) {
    return (
      <p className={styles.blocked} role="status">
        A deletion request from {when(existing.requestedAt)} is being reviewed. Contact support if
        you want to cancel it.
      </p>
    );
  }

  if (openOrderCount > 0) {
    return (
      <>
        <p className={styles.blocked} role="status">
          You have {openOrderCount} open order{openOrderCount === 1 ? "" : "s"}. These must be
          completed or cancelled before your account can be deleted.
        </p>
        <Button disabled>Delete my account</Button>
      </>
    );
  }

  if (!open) {
    return (
      <Button tone="critical" onClick={() => setOpen(true)}>
        Delete my account
      </Button>
    );
  }

  return (
    <>
      {state.error ? (
        <p className={styles.notice} role="alert">
          {state.error}
        </p>
      ) : null}
      <form action={action} className={styles.form}>
        <Field
          label="Your password"
          name="password"
          type="password"
          autoComplete="current-password"
          error={state.fieldErrors?.password}
          hint="Confirms it is really you."
          required
        />
        <Field
          label='Type "delete" to confirm'
          name="confirm"
          autoComplete="off"
          error={state.fieldErrors?.confirm}
          required
        />
        <div className={styles.actions}>
          <Button type="submit" tone="critical" disabled={pending}>
            {pending ? "Submitting…" : "Request deletion"}
          </Button>{" "}
          <Button type="button" tone="bare" onClick={() => setOpen(false)}>
            Cancel
          </Button>
        </div>
      </form>
    </>
  );
}
