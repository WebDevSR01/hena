/**
 * Shared shapes for the account forms.
 *
 * Separate from actions.ts because a "use server" module may only export
 * async functions: a constant or a type exported from there fails the build.
 */

export interface FormState {
  error?: string;
  fieldErrors?: Record<string, string>;
  done?: boolean;
  /** Echoed so the form can be refilled without retyping. Never the password. */
  email?: string;
}

/** The specification's rule, from the legacy account page: 12 characters. */
export const PASSWORD_MIN = 12;

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
