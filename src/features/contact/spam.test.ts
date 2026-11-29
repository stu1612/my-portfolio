import { describe, expect, it } from "vitest";
import { isSpam, MIN_FILL_MS } from "./spam";

const now = 1_800_000_000_000;
const ago = (ms: number) => String(now - ms);

describe("isSpam", () => {
  it("is spam when the honeypot is filled", () => {
    expect(
      isSpam({ website: "https://spam.example", startedAt: ago(60_000) }, now),
    ).toBe(true);
  });

  it("ignores a honeypot that is only whitespace", () => {
    expect(isSpam({ website: "  ", startedAt: ago(60_000) }, now)).toBe(false);
  });

  it(`is spam when sent under ${MIN_FILL_MS}ms after the form was shown`, () => {
    expect(isSpam({ website: "", startedAt: ago(2_999) }, now)).toBe(true);
  });

  it(`is not spam at exactly ${MIN_FILL_MS}ms`, () => {
    expect(isSpam({ website: "", startedAt: ago(3_000) }, now)).toBe(false);
  });

  it.each([
    ["missing", undefined],
    ["empty", ""],
    ["not a number", "soon"],
    ["a File, not text", new Blob(["x"])],
  ])("is not spam when startedAt is %s (no JavaScript)", (_, startedAt) => {
    expect(isSpam({ website: "", startedAt }, now)).toBe(false);
  });

  it("is not spam with nothing at all", () => {
    expect(isSpam({}, now)).toBe(false);
  });
});
