"use server";

import { deliverContact } from "./deliver";
import type { ContactState } from "./state";
import { submitContact } from "./submit";

/** The form's action: React posts the form data here, with or without JavaScript. */
export async function sendContact(
  _previous: ContactState,
  formData: FormData,
): Promise<ContactState> {
  return submitContact(formData, {
    now: Date.now(),
    dryRun: process.env.CONTACT_DRY_RUN === "1",
    deliver: (input) =>
      deliverContact(input, {
        RESEND_API_KEY: process.env.RESEND_API_KEY,
        CONTACT_TO: process.env.CONTACT_TO,
        CONTACT_FROM: process.env.CONTACT_FROM,
      }),
  });
}
