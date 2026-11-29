import { sendEmail } from "@/lib/resend";
import { toEmail } from "./email";
import type { ContactInput } from "./schema";
import type { DeliverResult } from "./submit";

/** Resend's test sender: delivers only to the Resend account's own address. */
export const DEFAULT_FROM = "Portfolio <onboarding@resend.dev>";

export type ContactEnv = {
  RESEND_API_KEY?: string;
  CONTACT_TO?: string;
  CONTACT_FROM?: string;
};

/**
 * Sends a valid message to Stu through Resend. Missing settings fail the
 * send and log which names are missing, never their values.
 */
export async function deliverContact(
  input: ContactInput,
  env: ContactEnv,
  fetch?: typeof globalThis.fetch,
): Promise<DeliverResult> {
  const apiKey = env.RESEND_API_KEY?.trim();
  const to = env.CONTACT_TO?.trim();
  if (!apiKey || !to) {
    const missing = [!apiKey && "RESEND_API_KEY", !to && "CONTACT_TO"].filter(
      Boolean,
    );
    console.error(`contact: missing ${missing.join(", ")}`);
    return { ok: false };
  }

  const from = env.CONTACT_FROM?.trim() || DEFAULT_FROM;
  const result = await sendEmail(toEmail(input, { to, from }), {
    apiKey,
    fetch,
  });
  return result.ok ? { ok: true } : { ok: false };
}
