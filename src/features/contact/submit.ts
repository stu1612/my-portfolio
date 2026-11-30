import { contactSchema, fieldErrors, type ContactInput } from "./schema";
import { isSpam } from "./spam";
import type { ContactState } from "./state";

export type DeliverResult = { ok: true } | { ok: false };

export type SubmitDeps = {
  now: number;
  /** CONTACT_DRY_RUN=1: validate and check for spam, then send nothing. */
  dryRun: boolean;
  /** Sends a valid message. The only place that talks to the mail service. */
  deliver: (input: ContactInput) => Promise<DeliverResult>;
};

function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

/**
 * The contact form's server-side logic, apart from Next so it can be tested
 * on its own. Order matters: spam first (a bot gets a quiet success), then
 * validation (errors plus what was typed), then delivery.
 */
export async function submitContact(
  formData: FormData,
  { now, dryRun, deliver }: SubmitDeps,
): Promise<ContactState> {
  const values = {
    name: text(formData, "name"),
    email: text(formData, "email"),
    message: text(formData, "message"),
  };
  const base = dryRun ? { dryRun: true } : {};

  const signals = {
    website: formData.get("website") ?? undefined,
    startedAt: formData.get("startedAt") ?? undefined,
  };
  if (isSpam(signals, now)) {
    // Looks exactly like a real success.
    return {
      ...base,
      status: "sent",
      name: values.name.trim(),
      email: values.email.trim(),
    };
  }

  const parsed = contactSchema.safeParse(values);
  if (!parsed.success) {
    return {
      ...base,
      status: "invalid",
      errors: fieldErrors(parsed.error),
      values,
    };
  }

  const sent = { ...base, status: "sent" as const, ...pick(parsed.data) };
  if (dryRun) return sent;

  const result = await deliver(parsed.data);
  return result.ok ? sent : { ...base, status: "failed", values };
}

function pick({ name, email }: ContactInput) {
  return { name, email };
}
