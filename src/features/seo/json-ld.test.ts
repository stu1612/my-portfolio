import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { blogPostingJsonLd, personJsonLd } from "./json-ld";
import { JsonLd } from "./json-ld-script";

const siteUrl = new URL("https://stu.example");

describe("personJsonLd", () => {
  it("describes Stu with an id, address and profiles", () => {
    expect(personJsonLd(siteUrl)).toMatchObject({
      "@context": "https://schema.org",
      "@type": "Person",
      "@id": "https://stu.example/#person",
      name: "Stu Bolderson",
      jobTitle: "Full-stack developer",
      url: "https://stu.example/",
      address: { addressLocality: "Lund", addressCountry: "SE" },
      sameAs: [
        "https://github.com/stu1612",
        "https://www.linkedin.com/in/stuartbolderson/",
      ],
    });
  });
});

describe("blogPostingJsonLd", () => {
  const post = {
    title: "A post",
    description: "About a thing.",
    published: "2026-11-01",
    url: "/blog/a-post",
  };

  it("has the required fields, an absolute url and the Person as author", () => {
    expect(blogPostingJsonLd(post, siteUrl)).toMatchObject({
      "@type": "BlogPosting",
      headline: "A post",
      description: "About a thing.",
      datePublished: "2026-11-01",
      dateModified: "2026-11-01",
      url: "https://stu.example/blog/a-post",
      author: { "@id": personJsonLd(siteUrl)["@id"] },
    });
  });

  it("uses the update date as dateModified", () => {
    expect(
      blogPostingJsonLd({ ...post, updated: "2026-11-20" }, siteUrl),
    ).toMatchObject({ dateModified: "2026-11-20" });
  });
});

describe("JsonLd", () => {
  it("escapes < so a title can't close the script tag", () => {
    const html = renderToStaticMarkup(
      createElement(JsonLd, {
        data: { headline: "</script><script>alert(1)</script>" },
      }),
    );
    expect(html).not.toContain("</script><script>");
    expect(html).toContain("\\u003c/script>");
    const json = html.replace(/^<script[^>]*>|<\/script>$/g, "");
    expect(JSON.parse(json).headline).toBe(
      "</script><script>alert(1)</script>",
    );
  });
});
