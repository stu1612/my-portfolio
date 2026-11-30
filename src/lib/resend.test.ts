import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { sendEmail } from "./resend";

const apiKey = "re_secret_key_123";
const email = {
  from: "Portfolio <onboarding@resend.dev>",
  to: ["stu@example.com"],
  subject: "Portfolio: message from Maja Lind",
  text: "A private message body",
  reply_to: ["maja@studio.se"],
};
const secrets = [
  apiKey,
  "stu@example.com",
  "maja@studio.se",
  "private message",
];

let logged: string[];

beforeEach(() => {
  logged = [];
  const capture = (...args: unknown[]) => {
    logged.push(args.map(String).join(" "));
  };
  vi.spyOn(console, "error").mockImplementation(capture);
  vi.spyOn(console, "log").mockImplementation(capture);
  vi.spyOn(console, "warn").mockImplementation(capture);
});

afterEach(() => {
  for (const line of logged) {
    for (const secret of secrets) expect(line).not.toContain(secret);
  }
  vi.restoreAllMocks();
});

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

describe("sendEmail", () => {
  it("posts the email as JSON to Resend with a bearer key", async () => {
    const fetch = vi.fn(async () => json(200, { id: "abc" }));
    const result = await sendEmail(email, { apiKey, fetch });

    expect(result).toEqual({ ok: true });
    expect(fetch).toHaveBeenCalledTimes(1);
    const [url, init] = fetch.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://api.resend.com/emails");
    expect(init.method).toBe("POST");
    expect(init.headers).toEqual({
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    });
    expect(JSON.parse(String(init.body))).toEqual(email);
    expect(init.signal).toBeInstanceOf(AbortSignal);
  });

  it("fails on a non-2xx answer and logs only the status and error name", async () => {
    const fetch = vi.fn(async () =>
      json(403, {
        statusCode: 403,
        name: "validation_error",
        message:
          "You can only send testing emails to your own email address (stu@example.com).",
      }),
    );
    const result = await sendEmail(email, { apiKey, fetch });

    expect(result).toEqual({ ok: false, reason: "validation_error" });
    expect(logged).toEqual(["resend: 403 validation_error"]);
  });

  it("fails on a non-JSON error answer", async () => {
    const fetch = vi.fn(
      async () => new Response("Bad gateway", { status: 502 }),
    );
    const result = await sendEmail(email, { apiKey, fetch });
    expect(result).toEqual({ ok: false, reason: "unknown" });
    expect(logged).toEqual(["resend: 502 unknown"]);
  });

  it("drops an error name that isn't a plain identifier", async () => {
    const fetch = vi.fn(async () =>
      json(422, { name: "bad name maja@studio.se" }),
    );
    const result = await sendEmail(email, { apiKey, fetch });
    expect(result).toEqual({ ok: false, reason: "unknown" });
  });

  it("fails without throwing when fetch throws", async () => {
    const fetch = vi.fn(async () => {
      throw new TypeError(`fetch failed for ${apiKey}`);
    });
    const result = await sendEmail(email, { apiKey, fetch });
    expect(result).toEqual({ ok: false, reason: "TypeError" });
    expect(logged).toEqual(["resend: request failed (TypeError)"]);
  });

  it("gives up after the timeout", async () => {
    const fetch = vi.fn(
      (_url: string | URL | Request, init?: RequestInit) =>
        new Promise<Response>((_, reject) => {
          init?.signal?.addEventListener("abort", () =>
            reject(init.signal?.reason),
          );
        }),
    );
    const result = await sendEmail(email, { apiKey, fetch, timeoutMs: 10 });
    expect(result).toEqual({ ok: false, reason: "TimeoutError" });
  });
});
