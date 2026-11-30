import * as z from "zod/mini";

// One schema for the browser (fast feedback) and the server action (the
// check that counts: anyone can POST to it). zod/mini keeps the browser
// bundle small.

export const NAME_MAX = 100;
export const EMAIL_MAX = 254;
export const MESSAGE_MIN = 20;
export const MESSAGE_MAX = 5000;

const name = z.string().check(
  z.trim(),
  z.minLength(1, "Enter your name."),
  z.maxLength(NAME_MAX, `Keep your name under ${NAME_MAX} characters.`),
  // The name goes in the email subject: no header injection.
  z.regex(/^[^\r\n]*$/, "Write your name on one line."),
);

const email = z
  .string()
  .check(
    z.trim(),
    z.minLength(1, "Enter an email address like name@example.com."),
    z.maxLength(
      EMAIL_MAX,
      `Keep the email address under ${EMAIL_MAX} characters.`,
    ),
    z.regex(z.regexes.email, "Enter an email address like name@example.com."),
  );

const message = z
  .string()
  .check(
    z.trim(),
    z.minLength(1, "Write a message."),
    z.minLength(MESSAGE_MIN, `Write at least ${MESSAGE_MIN} characters.`),
    z.maxLength(
      MESSAGE_MAX,
      `Keep the message under ${MESSAGE_MAX.toLocaleString("en-GB")} characters.`,
    ),
  );

export const contactSchema = z.object({ name, email, message });

export type ContactInput = z.infer<typeof contactSchema>;
export type ContactField = keyof ContactInput;
export type FieldErrors = Partial<Record<ContactField, string>>;

export const contactFields = [
  "name",
  "email",
  "message",
] as const satisfies readonly ContactField[];

/** The first message per field from a failed parse. */
export function fieldErrors(error: z.core.$ZodError): FieldErrors {
  const errors: FieldErrors = {};
  for (const issue of error.issues) {
    const field = issue.path[0];
    if (isContactField(field) && !errors[field]) errors[field] = issue.message;
  }
  return errors;
}

/** Checks one field on its own (on blur). Undefined when it is valid. */
export function validateField(
  field: ContactField,
  value: string,
): string | undefined {
  const result = contactSchema.shape[field].safeParse(value);
  return result.success ? undefined : result.error.issues[0]?.message;
}

function isContactField(value: unknown): value is ContactField {
  return (contactFields as readonly unknown[]).includes(value);
}
