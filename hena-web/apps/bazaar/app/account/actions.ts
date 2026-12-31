"use server";

/**
 * Account form handlers.
 *
 * These run on the server, and they have to.
 *
 * The specification says: "Sessions: short-lived access token plus refresh
 * token. Web uses secure HTTP-only cookies." A cookie the browser cannot read
 * can only be set by something other than the browser, so every credential
 * here is posted to this server, exchanged with the API server-to-server, and
 * the session cookie is set in the response. No token ever reaches client
 * JavaScript, which is what makes it resistant to cross-site scripting.
 *
 * None of these are connected yet: there is no identity service. Each returns
 * the state the screen should show, and carries the note of what the API must
 * provide. No credential is logged, echoed back into the form, or stored.
 */

import { redirect } from "next/navigation";
import { endSession, safeNext, startPreviewSession } from "@/lib/session";
import { EMAIL_PATTERN, PASSWORD_MIN, type FormState } from "./contract";

function readEmail(formData: FormData): string {
  return String(formData.get("email") ?? "").trim().toLowerCase();
}

const NOT_CONNECTED =
  "Accounts are not connected yet. This screen is complete; the identity service is still being built.";

/** POST /auth/login -> sets the session cookie, or 401, or an MFA challenge. */
export async function signIn(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = readEmail(formData);
  const password = String(formData.get("password") ?? "");
  const fieldErrors: Record<string, string> = {};

  if (!email) fieldErrors.email = "Enter your email address.";
  else if (!EMAIL_PATTERN.test(email)) fieldErrors.email = "That does not look like an email address.";
  if (!password) fieldErrors.password = "Enter your password.";

  if (Object.keys(fieldErrors).length) return { fieldErrors, email };

  /*
   * STAND-IN. No password is checked, because there is no identity service
   * to check it against; this opens a preview session for anyone who fills
   * the form in, so the signed-in screens can be reviewed. Replace with a
   * call to POST /auth/login and let the API set the cookie.
   *
   * When it is real: a failure must not reveal whether the address is
   * registered, so the message for an unknown address and for a wrong
   * password has to be the same one.
   */
  await startPreviewSession("acct-fixture-0001", email);

  /* Validated, because `next` arrives from the URL and a link could point it
     at another site. Anything but a path on this site is dropped. */
  const next = safeNext(String(formData.get("next") ?? "")) ?? "/account";
  redirect(next);
}

/**
 * POST /auth/logout -> ends the session on this device.
 *
 * A form submission, never a link: a browser or a mail client may follow a
 * link on its own to preview it, and that would sign people out behind their
 * backs. Signing out changes state, so it takes a POST.
 */
export async function signOut(): Promise<void> {
  await endSession();
  redirect("/");
}

/** POST /auth/register -> creates the account unverified and sends the email. */
export async function signUp(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = readEmail(formData);
  const password = String(formData.get("password") ?? "");
  const terms = formData.get("terms");
  const fieldErrors: Record<string, string> = {};

  if (!email) fieldErrors.email = "Enter your email address.";
  else if (!EMAIL_PATTERN.test(email)) fieldErrors.email = "That does not look like an email address.";

  if (!password) fieldErrors.password = "Choose a password.";
  else if (password.length < PASSWORD_MIN)
    fieldErrors.password = `Use at least ${PASSWORD_MIN} characters.`;

  if (!terms) fieldErrors.terms = "Please accept the terms to continue.";

  if (Object.keys(fieldErrors).length) return { fieldErrors, email };

  /*
   * STAND-IN, as in signIn above: no account is created and no email is
   * sent. Replace with POST /auth/register, which per the specification
   * "Account is created as unverified and a verification email is sent."
   *
   * Signed in straight away, but unverified - which is what the verify
   * screen describes: you may browse, but not buy, sell or message until
   * the address is confirmed.
   */
  await startPreviewSession("acct-fixture-0001", email);

  /* No address in the URL. An email in a query string is copied into server
     logs, browser history and the Referer header sent to any third party
     whose resource the next page loads. The screen reads it from the
     session instead. */
  redirect("/account/verify-email");
}

/** POST /auth/password/reset -> always answers the same, whoever asked. */
export async function requestReset(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = readEmail(formData);
  if (!email || !EMAIL_PATTERN.test(email)) {
    return { fieldErrors: { email: "Enter the email address on your account." }, email };
  }

  // Answer identically whether or not the address is registered: a different
  // response would let anyone test which addresses hold accounts.
  return { done: true, email };
}

/** POST /auth/password/set -> single-use token from the emailed link. */
export async function setPassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  const fieldErrors: Record<string, string> = {};

  if (!password) fieldErrors.password = "Choose a new password.";
  else if (password.length < PASSWORD_MIN)
    fieldErrors.password = `Use at least ${PASSWORD_MIN} characters.`;
  if (password && confirm !== password) fieldErrors.confirm = "The two passwords do not match.";

  if (Object.keys(fieldErrors).length) return { fieldErrors };

  return { error: NOT_CONNECTED };
}

/** POST /account/profile */
export async function updateProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const displayName = String(formData.get("displayName") ?? "").trim();
  if (!displayName) {
    return { fieldErrors: { displayName: "Enter a name to show on your listings and messages." } };
  }
  if (displayName.length > 60) {
    return { fieldErrors: { displayName: "Keep it to 60 characters or fewer." } };
  }
  return { error: NOT_CONNECTED };
}

/**
 * POST /account/consent
 *
 * Writes a consent_record rather than flipping a flag, so withdrawal is
 * evidenced with its own timestamp and version.
 */
export async function updateConsent(_prev: FormState, _formData: FormData): Promise<FormState> {
  return { error: NOT_CONNECTED };
}

/** POST /account/privacy-request { kind: "export" } */
export async function requestExport(_prev: FormState, _formData: FormData): Promise<FormState> {
  return { error: NOT_CONNECTED };
}

/**
 * POST /account/privacy-request { kind: "deletion" }
 *
 * The specification: "chooses Delete account and confirms with the password.
 * Personal data is removed or anonymised; open orders and bookings must be
 * completed or cancelled first; financial records are kept in anonymised
 * form." So this is a request for review, not an immediate erase, and the
 * API must refuse it while orders are open.
 */
export async function requestDeletion(_prev: FormState, formData: FormData): Promise<FormState> {
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "").trim();

  const fieldErrors: Record<string, string> = {};
  if (!password) fieldErrors.password = "Enter your password to confirm.";
  if (confirm.toLowerCase() !== "delete") fieldErrors.confirm = 'Type "delete" to confirm.';

  if (Object.keys(fieldErrors).length) return { fieldErrors };
  return { error: NOT_CONNECTED };
}

/** POST /auth/sessions/revoke-all */
export async function signOutEverywhere(_prev: FormState, _formData: FormData): Promise<FormState> {
  return { error: NOT_CONNECTED };
}
