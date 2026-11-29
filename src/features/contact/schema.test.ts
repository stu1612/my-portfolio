import { describe, expect, it } from "vitest";
import {
  contactSchema,
  EMAIL_MAX,
  fieldErrors,
  MESSAGE_MAX,
  NAME_MAX,
  validateField,
} from "./schema";

const valid = {
  name: "Maja Lind",
  email: "maja@studio.se",
  message: "Hi Stu, we're hiring a frontend developer in Malmö.",
};

function errorsFor(input: Record<string, string>) {
  const result = contactSchema.safeParse(input);
  if (result.success) return {};
  return fieldErrors(result.error);
}

describe("contactSchema", () => {
  it("accepts a valid message and trims every field", () => {
    const result = contactSchema.safeParse({
      name: "  Maja Lind ",
      email: " maja@studio.se ",
      message: `  ${valid.message}\n`,
    });
    expect(result.success).toBe(true);
    expect(result.data).toEqual(valid);
  });

  describe("name", () => {
    it.each([
      ["empty", "", "Enter your name."],
      ["only spaces", "   ", "Enter your name."],
      [
        "too long",
        "a".repeat(NAME_MAX + 1),
        "Keep your name under 100 characters.",
      ],
      ["a line break", "Maja\nLind", "Write your name on one line."],
      ["a carriage return", "Maja\rLind", "Write your name on one line."],
    ])("fails when %s", (_, name, message) => {
      expect(errorsFor({ ...valid, name }).name).toBe(message);
    });

    it("accepts exactly the maximum length", () => {
      expect(errorsFor({ ...valid, name: "a".repeat(NAME_MAX) })).toEqual({});
    });
  });

  describe("email", () => {
    const hint = "Enter an email address like name@example.com.";
    it.each([
      ["empty", ""],
      ["missing a domain", "maja@"],
      ["missing an @", "maja.studio.se"],
      ["containing a space", "maja lind@studio.se"],
    ])("fails when %s", (_, email) => {
      expect(errorsFor({ ...valid, email }).email).toBe(hint);
    });

    it("fails when too long", () => {
      const email = `${"a".repeat(EMAIL_MAX)}@studio.se`;
      expect(errorsFor({ ...valid, email }).email).toBe(
        "Keep the email address under 254 characters.",
      );
    });
  });

  describe("message", () => {
    it.each([
      ["empty", "", "Write a message."],
      ["too short", "a".repeat(19), "Write at least 20 characters."],
      [
        "short once trimmed",
        ` ${"a".repeat(19)}  `,
        "Write at least 20 characters.",
      ],
      [
        "too long",
        "a".repeat(MESSAGE_MAX + 1),
        "Keep the message under 5,000 characters.",
      ],
    ])("fails when %s", (_, message, error) => {
      expect(errorsFor({ ...valid, message }).message).toBe(error);
    });

    it("accepts exactly 20 characters", () => {
      expect(errorsFor({ ...valid, message: "a".repeat(20) })).toEqual({});
    });
  });

  it("fails a missing field rather than throwing", () => {
    expect(errorsFor({ name: "Maja" })).toHaveProperty("email");
  });
});

describe("fieldErrors", () => {
  it("returns only the first message per field", () => {
    expect(errorsFor({ name: "", email: "", message: "" })).toEqual({
      name: "Enter your name.",
      email: "Enter an email address like name@example.com.",
      message: "Write a message.",
    });
  });
});

describe("validateField", () => {
  it("returns undefined for a valid value", () => {
    expect(validateField("email", "maja@studio.se")).toBeUndefined();
  });

  it("returns the field's first message for an invalid value", () => {
    expect(validateField("email", "maja@")).toBe(
      "Enter an email address like name@example.com.",
    );
    expect(validateField("message", "short")).toBe(
      "Write at least 20 characters.",
    );
  });
});
