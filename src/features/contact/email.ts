import type { ContactInput } from "./schema";

/** The request body for Resend's POST /emails. */
export type OutgoingEmail = {
  from: string;
  to: string[];
  subject: string;
  text: string;
  reply_to: string[];
};

/**
 * The email Stu receives. Plain text only, so nothing a visitor types becomes
 * HTML. Reply goes to the visitor. The schema already forbids line breaks in
 * the name, so it is safe in the subject.
 */
export function toEmail(
  { name, email, message }: ContactInput,
  { to, from }: { to: string; from: string },
): OutgoingEmail {
  return {
    from,
    to: [to],
    subject: `Portfolio: message from ${name}`,
    text: [
      `Name: ${name}`,
      `Email: ${email}`,
      "",
      message,
      "",
      "--",
      "Sent from the contact form on your portfolio. Reply to answer them.",
    ].join("\n"),
    reply_to: [email],
  };
}
