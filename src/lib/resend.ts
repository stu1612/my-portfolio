// Resend's REST API, called with fetch (no SDK). Server only: the key must
// never reach the browser. Shared in src/lib because later plans may send
// other mail; until then the contact action is the only caller.

const ENDPOINT = "https://api.resend.com/emails";
const TIMEOUT_MS = 10_000;

export type SendResult = { ok: true } | { ok: false; reason: string };

type SendOptions = {
  apiKey: string;
  fetch?: typeof globalThis.fetch;
  timeoutMs?: number;
};

/**
 * Sends one email. Never throws. Logs only the HTTP status and Resend's
 * error name: never the key, the body or addresses (Resend's error messages
 * can contain addresses).
 */
export async function sendEmail(
  email: object,
  { apiKey, fetch = globalThis.fetch, timeoutMs = TIMEOUT_MS }: SendOptions,
): Promise<SendResult> {
  let response: Response;
  try {
    response = await fetch(ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(email),
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (error) {
    const reason = error instanceof Error ? safeName(error.name) : "unknown";
    console.error(`resend: request failed (${reason})`);
    return { ok: false, reason };
  }

  if (response.ok) return { ok: true };

  const reason = await errorName(response);
  console.error(`resend: ${response.status} ${reason}`);
  return { ok: false, reason };
}

async function errorName(response: Response): Promise<string> {
  try {
    const body: unknown = await response.json();
    if (body && typeof body === "object" && "name" in body) {
      return safeName(body.name);
    }
  } catch {
    // Not JSON: fall through.
  }
  return "unknown";
}

/** Error names are identifiers like validation_error; anything else is dropped. */
function safeName(value: unknown): string {
  return typeof value === "string" && /^[A-Za-z_]{1,64}$/.test(value)
    ? value
    : "unknown";
}
