import { describe, expect, it } from "vitest";
import { sitemapEntries } from "./sitemap";

const siteUrl = new URL("https://stu.example");

const input = {
  siteUrl,
  caseStudies: [
    { url: "/work/probell", draft: false },
    { url: "/work/secret", draft: true },
  ],
  posts: [
    { url: "/blog/old", draft: false, published: "2026-10-01" },
    {
      url: "/blog/edited",
      draft: false,
      published: "2026-10-05",
      updated: "2026-11-20",
    },
    { url: "/blog/unfinished", draft: true, published: "2026-12-01" },
  ],
  now: { url: "/now", draft: false, updated: "2026-11-24" },
};

const byUrl = (path: string) =>
  sitemapEntries(input).find((e) => e.url === new URL(path, siteUrl).href);

describe("sitemapEntries", () => {
  it("lists the static routes as absolute URLs", () => {
    for (const path of ["/about", "/blog", "/contact"]) {
      expect(byUrl(path)).toBeDefined();
    }
    expect(byUrl("/")).toBeDefined();
  });

  it("leaves drafts out", () => {
    const urls = sitemapEntries(input).map((e) => e.url);
    expect(urls).not.toContain("https://stu.example/work/secret");
    expect(urls).not.toContain("https://stu.example/blog/unfinished");
    expect(urls).toContain("https://stu.example/work/probell");
  });

  it("dates posts by updated, else published", () => {
    expect(byUrl("/blog/old")?.lastModified).toBe("2026-10-01");
    expect(byUrl("/blog/edited")?.lastModified).toBe("2026-11-20");
  });

  it("dates /blog by its newest published post, ignoring drafts", () => {
    expect(byUrl("/blog")?.lastModified).toBe("2026-11-20");
  });

  it("dates /now by its update", () => {
    expect(byUrl("/now")?.lastModified).toBe("2026-11-24");
  });

  it("gives undated routes no lastModified", () => {
    for (const path of ["/", "/about", "/contact", "/work/probell"]) {
      expect(byUrl(path)).not.toHaveProperty("lastModified");
    }
  });

  it("leaves /now out when it is missing or a draft", () => {
    expect(
      sitemapEntries({ ...input, now: undefined }).map((e) => e.url),
    ).not.toContain("https://stu.example/now");
    expect(
      sitemapEntries({ ...input, now: { ...input.now, draft: true } }).map(
        (e) => e.url,
      ),
    ).not.toContain("https://stu.example/now");
  });
});
