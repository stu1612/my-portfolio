import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { loadMdx } from "./mdx/load";
import {
  getAbout,
  getCaseStudies,
  getCaseStudy,
  getNow,
  getPost,
  getPosts,
} from "./index";

afterEach(() => vi.unstubAllEnvs());

describe("content queries (outside production)", () => {
  it("returns the case studies in index order, with computed fields", () => {
    const studies = getCaseStudies();
    expect(studies.map((s) => s.slug)).toEqual([
      "probell",
      "sundet",
      "portfolio",
    ]);
    expect(studies[0]).toMatchObject({
      displayName: "PROBELL",
      url: "/work/probell",
    });
    expect(studies[0].readingMinutes).toBeGreaterThanOrEqual(1);
  });

  it("keeps the live site apart from the computed page url", () => {
    expect(getCaseStudy("probell")).toMatchObject({
      url: "/work/probell",
      liveUrl: "https://probellnutrition.com",
    });
  });

  it("finds a case study by slug, or returns undefined", () => {
    expect(getCaseStudy("probell")?.slug).toBe("probell");
    expect(getCaseStudy("nope")).toBeUndefined();
  });

  it("returns posts newest first, and finds one by slug", () => {
    const posts = getPosts();
    expect(posts.length).toBeGreaterThan(0);
    const dates = posts.map((post) => post.published);
    expect(dates).toEqual([...dates].sort().reverse());
    expect(getPost(posts[0].slug)).toMatchObject({
      url: `/blog/${posts[0].slug}`,
    });
    expect(getPost("nope")).toBeUndefined();
  });

  it("returns the single Now entry", () => {
    expect(getNow()).toMatchObject({ slug: "now", url: "/now" });
  });

  it("returns the single About entry, with Sinolabs first", () => {
    const about = getAbout();
    expect(about).toMatchObject({ slug: "about", url: "/about" });
    expect(about!.experience[0].title).toContain("Sinolabs");
  });
});

describe("content queries (production)", () => {
  it("leaves drafts out", () => {
    vi.stubEnv("NODE_ENV", "production");
    expect(getCaseStudies().every((s) => !s.draft)).toBe(true);
    // All three case studies are published, so all three stay in production.
    // No content entry is a draft right now; derive.test.ts ("hides drafts
    // only in production") covers a draft being left out.
    expect(getCaseStudies().map((s) => s.slug)).toEqual([
      "probell",
      "sundet",
      "portfolio",
    ]);
    // now.mdx and about.mdx are published (draft: false), so they stay in
    // production.
    expect(getNow()?.draft).toBe(false);
    expect(getAbout()?.draft).toBe(false);
  });
});

describe("loadMdx", () => {
  it("renders a compiled body to HTML on the server", async () => {
    const now = getNow();
    expect(now).toBeDefined();
    const Content = await loadMdx(now!.code);
    const html = renderToStaticMarkup(createElement(Content));
    expect(html).toContain("building a restaurant costing app");
  });
});
