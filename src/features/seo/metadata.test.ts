import { describe, expect, it } from "vitest";
import { pageMetadata, SITE_TITLE } from "./metadata";

describe("pageMetadata", () => {
  it("builds a website page: title, description, canonical and full openGraph", () => {
    expect(
      pageMetadata({
        title: "About",
        description: "About Stu.",
        path: "/about",
      }),
    ).toEqual({
      title: "About",
      description: "About Stu.",
      alternates: { canonical: "/about" },
      openGraph: {
        siteName: "Stu Bolderson",
        locale: "en_GB",
        type: "website",
        url: "/about",
        title: "About",
        description: "About Stu.",
      },
    });
  });

  it("builds an article with its dates", () => {
    const meta = pageMetadata({
      title: "A post",
      description: "A post about things.",
      path: "/blog/a-post",
      type: "article",
      published: "2026-11-01",
      updated: "2026-11-20",
    });
    expect(meta.openGraph).toMatchObject({
      type: "article",
      siteName: "Stu Bolderson",
      url: "/blog/a-post",
      publishedTime: "2026-11-01",
      modifiedTime: "2026-11-20",
    });
  });

  it("uses the published date as modified when there is no update", () => {
    const meta = pageMetadata({
      title: "A post",
      description: "A post about things.",
      path: "/blog/a-post",
      type: "article",
      published: "2026-11-01",
    });
    expect(meta.openGraph).toMatchObject({ modifiedTime: "2026-11-01" });
  });

  it("keeps the site title when no title is given (the homepage)", () => {
    const meta = pageMetadata({ description: "Home.", path: "/" });
    expect(meta).not.toHaveProperty("title");
    expect(meta.openGraph).toMatchObject({ title: SITE_TITLE, url: "/" });
    expect(meta.alternates).toEqual({ canonical: "/" });
  });

  it("never sets og images, so the file-based card is used", () => {
    const meta = pageMetadata({ title: "X", description: "Y", path: "/x" });
    expect(meta.openGraph).not.toHaveProperty("images");
  });
});
