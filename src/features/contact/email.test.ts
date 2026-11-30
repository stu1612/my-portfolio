import { describe, expect, it } from "vitest";
import { toEmail } from "./email";

const input = {
  name: "Maja Lind",
  email: "maja@studio.se",
  message: "Hi Stu,\n\nwe're hiring a frontend developer in Malmö.",
};
const addresses = {
  to: "stu@example.com",
  from: "Portfolio <onboarding@resend.dev>",
};

describe("toEmail", () => {
  const email = toEmail(input, addresses);

  it("sends from the configured sender to the configured inbox", () => {
    expect(email.from).toBe("Portfolio <onboarding@resend.dev>");
    expect(email.to).toEqual(["stu@example.com"]);
  });

  it("names the sender in the subject", () => {
    expect(email.subject).toBe("Portfolio: message from Maja Lind");
  });

  it("replies to the visitor", () => {
    expect(email.reply_to).toEqual(["maja@studio.se"]);
  });

  it("has a plain text body with the name, email and message, and no html", () => {
    expect(email.text).toContain("Name: Maja Lind");
    expect(email.text).toContain("Email: maja@studio.se");
    expect(email.text).toContain(input.message);
    expect(email).not.toHaveProperty("html");
  });

  it("keeps markup as typed text", () => {
    const body = toEmail(
      { ...input, message: "<script>alert(1)</script> twenty chars" },
      addresses,
    ).text;
    expect(body).toContain("<script>alert(1)</script> twenty chars");
  });
});
