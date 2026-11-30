import { describe, expect, it, vi } from "vitest";
import { submitContact, type SubmitDeps } from "./submit";

const now = 1_800_000_000_000;

function form(fields: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
}

const valid = {
  name: " Maja Lind ",
  email: "maja@studio.se",
  message: "Hi Stu, we're hiring a frontend developer in Malmö.",
  website: "",
  startedAt: String(now - 60_000),
};

function deps(overrides: Partial<SubmitDeps> = {}) {
  return {
    now,
    dryRun: false,
    deliver: vi.fn<SubmitDeps["deliver"]>(async () => ({ ok: true })),
    ...overrides,
  };
}

describe("submitContact", () => {
  it("delivers a valid message, trimmed, and reports sent", async () => {
    const d = deps();
    const state = await submitContact(form(valid), d);
    expect(d.deliver).toHaveBeenCalledWith({
      name: "Maja Lind",
      email: "maja@studio.se",
      message: valid.message,
    });
    expect(state).toEqual({
      status: "sent",
      name: "Maja Lind",
      email: "maja@studio.se",
    });
  });

  it("returns errors and the typed values when invalid, and delivers nothing", async () => {
    const d = deps();
    const state = await submitContact(
      form({ ...valid, email: "maja@", message: "short" }),
      d,
    );
    expect(d.deliver).not.toHaveBeenCalled();
    expect(state.status).toBe("invalid");
    expect(state.errors).toEqual({
      email: "Enter an email address like name@example.com.",
      message: "Write at least 20 characters.",
    });
    expect(state.values).toEqual({
      name: " Maja Lind ",
      email: "maja@",
      message: "short",
    });
  });

  it("treats missing fields as empty, not as a crash", async () => {
    const state = await submitContact(new FormData(), deps());
    expect(state.status).toBe("invalid");
    expect(Object.keys(state.errors ?? {})).toEqual([
      "name",
      "email",
      "message",
    ]);
  });

  it("reports sent for a filled honeypot and delivers nothing", async () => {
    const d = deps();
    const state = await submitContact(
      form({ ...valid, website: "https://spam.example" }),
      d,
    );
    expect(d.deliver).not.toHaveBeenCalled();
    expect(state.status).toBe("sent");
  });

  it("reports sent for an instant submit, even if invalid, and delivers nothing", async () => {
    const d = deps();
    const state = await submitContact(
      form({ ...valid, message: "", startedAt: String(now - 500) }),
      d,
    );
    expect(d.deliver).not.toHaveBeenCalled();
    expect(state.status).toBe("sent");
  });

  it("in dry run, reports sent with dryRun and delivers nothing", async () => {
    const d = deps({ dryRun: true });
    const state = await submitContact(form(valid), d);
    expect(d.deliver).not.toHaveBeenCalled();
    expect(state).toMatchObject({ status: "sent", dryRun: true });
  });

  it("in dry run, still validates", async () => {
    const state = await submitContact(
      form({ ...valid, name: "" }),
      deps({ dryRun: true }),
    );
    expect(state).toMatchObject({ status: "invalid", dryRun: true });
  });

  it("reports failed with the typed values when delivery fails", async () => {
    const state = await submitContact(
      form(valid),
      deps({ deliver: async () => ({ ok: false }) }),
    );
    expect(state.status).toBe("failed");
    expect(state.values?.message).toBe(valid.message);
  });
});
