"use server";

import type { ContactState } from "./state";
import { submitContact, type DeliverResult } from "./submit";

/** The form's action: React posts the form data here, with or without JavaScript. */
export async function sendContact(
  _previous: ContactState,
  formData: FormData,
): Promise<ContactState> {
  return submitContact(formData, {
    now: Date.now(),
    dryRun: process.env.CONTACT_DRY_RUN === "1",
    deliver,
  });
}

// Seam for the Resend step (plan 06, step 2), held until Stu has reviewed
// the approach. Until then a real (non dry-run) send reports "not sent", so
// the page shows the email-me-instead panel rather than a false success.
async function deliver(): Promise<DeliverResult> {
  console.error("contact: email delivery is not set up yet");
  return { ok: false };
}
