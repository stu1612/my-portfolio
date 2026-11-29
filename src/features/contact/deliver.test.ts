import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_FROM, deliverContact } from "./deliver";

const input = {
  name: "Maja Lind",
  email: "maja@studio.se",
  message: "Hi Stu, we're hiring a frontend developer in Malmö.",
};
const env = {
  RESEND_API_KEY: "re_secret_key_123",
  CONTACT_TO: "stu@example.com",
};

let logged: string[];

beforeEach(() => {
  logged = [];
  vi.spyOn(console, "error").mockImplementation((...args: unknown[]) => {
    logged.push(args.map(String).join(" "));
  });
});

afterEach(() => {
  for (const line of logged) {
    for (const secret of [env.RESEND_API_KEY, env.CONTACT_TO, input.email]) {
      expect(line).not.toContain(secret);
    }
  }
  vi.restoreAllMocks();
});

const ok = () =>
  vi.fn(async () => new Response('{"id":"abc"}', { status: 200 }));
const body = (fetch: ReturnType<typeof ok>) =>
  JSON.parse(
    String((fetch.mock.calls[0] as unknown as [string, RequestInit])[1].body),
  );

describe("deliverContact", () => {
  it("sends to CONTACT_TO from the test sender by default", async () => {
    const fetch = ok();
    expect(await deliverContact(input, env, fetch)).toEqual({ ok: true });
    expect(body(fetch)).toMatchObject({
      from: DEFAULT_FROM,
      to: ["stu@example.com"],
      reply_to: ["maja@studio.se"],
    });
  });

  it("uses CONTACT_FROM when set", async () => {
    const fetch = ok();
    await deliverContact(
      input,
      { ...env, CONTACT_FROM: "Stu <hello@example.com>" },
      fetch,
    );
    expect(body(fetch).from).toBe("Stu <hello@example.com>");
  });

  it.each([
    ["RESEND_API_KEY", { CONTACT_TO: env.CONTACT_TO }],
    ["CONTACT_TO", { RESEND_API_KEY: env.RESEND_API_KEY }],
    ["RESEND_API_KEY, CONTACT_TO", { RESEND_API_KEY: " ", CONTACT_TO: "" }],
  ])(
    "fails and names %s when missing, without calling Resend",
    async (names, partial) => {
      const fetch = ok();
      expect(await deliverContact(input, partial, fetch)).toEqual({
        ok: false,
      });
      expect(fetch).not.toHaveBeenCalled();
      expect(logged).toEqual([`contact: missing ${names}`]);
    },
  );

  it("fails when Resend fails", async () => {
    const fetch = vi.fn(async () => new Response("{}", { status: 500 }));
    expect(await deliverContact(input, env, fetch)).toEqual({ ok: false });
  });
});
