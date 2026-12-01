import { describe, expect, it } from "vitest";
import { resolveSiteUrl } from "./site";

describe("resolveSiteUrl", () => {
  it("prefers SITE_URL", () => {
    expect(
      resolveSiteUrl({
        SITE_URL: "https://stu.example",
        VERCEL_PROJECT_PRODUCTION_URL: "portfolio.vercel.app",
      }).href,
    ).toBe("https://stu.example/");
  });

  it("falls back to Vercel's production host, over https", () => {
    expect(
      resolveSiteUrl({ VERCEL_PROJECT_PRODUCTION_URL: "portfolio.vercel.app" })
        .href,
    ).toBe("https://portfolio.vercel.app/");
  });

  it("falls back to localhost when neither is set", () => {
    expect(resolveSiteUrl({}).href).toBe("http://localhost:3000/");
  });
});
