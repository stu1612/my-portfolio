// Cheap bot checks with no service behind them. The action treats a hit as
// a success that sends nothing, so bots learn nothing. A rate limit or
// Turnstile would plug in next to this check.

/** A person needs longer than this to fill the form. */
export const MIN_FILL_MS = 3000;

export type SpamSignals = {
  /** The honeypot: hidden from people, filled by bots. */
  website?: unknown;
  /** Set by the browser when the form was first shown (epoch ms, as text). */
  startedAt?: unknown;
};

export function isSpam({ website, startedAt }: SpamSignals, now: number) {
  if (typeof website === "string" && website.trim() !== "") return true;

  // Without JavaScript there is no start time; only the honeypot applies.
  if (typeof startedAt !== "string" || startedAt.trim() === "") return false;
  const started = Number(startedAt);
  if (!Number.isFinite(started)) return false;

  return now - started < MIN_FILL_MS;
}
