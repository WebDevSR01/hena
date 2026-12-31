import { cookies } from "next/headers";
import { getAccount } from "./api";
import type { Account } from "./types";

/**
 * The session seam.
 *
 * ====================================================================
 * THIS IS A STAND-IN. IT AUTHENTICATES NOBODY.
 *
 * There is no identity service yet, so `startPreviewSession` sets a cookie
 * for anyone who fills the sign-in form in. No password is checked, because
 * there is nothing to check it against. It exists so the signed-in screens
 * can be built and reviewed before the API arrives.
 *
 * At integration: delete `startPreviewSession`, post the credentials to
 * POST /auth/login, and let the API set the session cookie in its response.
 * `getSession` then reads the real cookie and the rest of this file stands.
 * ====================================================================
 *
 * The shape is already the one the specification asks for: "Web uses secure
 * HTTP-only cookies." HTTP-only means page JavaScript cannot read it, so an
 * injected script cannot steal the session; SameSite=Lax means another site
 * cannot make the browser send it on a cross-site POST.
 */
const SESSION_COOKIE = "hena_preview_session";

export interface Session {
  accountId: string;
  /** Preview only: the address that was typed, so screens can show it back. */
  email?: string;
}

export async function getSession(): Promise<Session | null> {
  const store = await cookies();
  const raw = store.get(SESSION_COOKIE)?.value;
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<Session>;
    return parsed.accountId ? { accountId: parsed.accountId, email: parsed.email } : null;
  } catch {
    /* A cookie we did not write, or one from an older shape. Treat it as no
       session rather than throwing on every request until it is cleared. */
    return null;
  }
}

/** The signed-in member, or null. What the header and the guards read. */
export async function getSessionAccount(): Promise<Account | null> {
  const session = await getSession();
  if (!session) return null;
  /* Stands in for GET /account with the session cookie attached. */
  const account = await getAccount();
  /* Preview only: so "we sent a link to ..." names the address that was just
     typed rather than the fixture's. The real API returns the real account
     and this line goes with the rest of the stand-in. */
  return session.email ? { ...account, email: session.email } : account;
}

export async function startPreviewSession(accountId: string, email?: string): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE, JSON.stringify({ accountId, email }), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 8,
  });
}

/**
 * Ends the session on this device.
 *
 * "Sign out everywhere" is a different thing - it revokes every session
 * server-side - and lives on the account page.
 */
export async function endSession(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

/**
 * Where it is safe to send someone after they sign in.
 *
 * Whatever arrives in `?next=` came from a URL, so it is attacker-supplied:
 * a link to `/account/sign-in?next=https://example.invalid/` would hand the
 * person straight to another site wearing our sign-in page as cover. Only a
 * path on this site is allowed through.
 *
 * `//evil.example` is rejected too - the browser reads it as a protocol-
 * relative URL and leaves the site - and so is a backslash, which some
 * browsers normalise to a forward slash.
 */
export function safeNext(raw: string | null | undefined): string | null {
  if (typeof raw !== "string" || raw === "") return null;
  if (!raw.startsWith("/")) return null;
  if (raw.startsWith("//")) return null;
  if (/[\\\s\u0000-\u001f\u007f]/.test(raw)) return null;
  return raw;
}
