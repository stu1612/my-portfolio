import type { ContactInput, FieldErrors } from "./schema";

/** What the server action returns; the form renders from it. */
export type ContactState = {
  status: "idle" | "invalid" | "sent" | "failed";
  /** Per-field messages when `invalid`. */
  errors?: FieldErrors;
  /** The submitted text, so the fields keep it after an error (React 19
   * resets uncontrolled fields once a form action finishes). */
  values?: Partial<ContactInput>;
  /** For the thank-you line when `sent`. */
  name?: string;
  email?: string;
  /** Echoed so e2e can fail fast if it is talking to a server that sends real mail. */
  dryRun?: boolean;
};

export const initialContactState: ContactState = { status: "idle" };
