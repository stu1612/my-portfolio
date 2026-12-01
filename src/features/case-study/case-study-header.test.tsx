import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CaseStudyHeader } from "./case-study-header";

const entry = {
  title: "A headline",
  summary: "The problem, in one sentence.",
  client: "Client",
  role: "Role",
  year: 2026,
  stack: ["Astro"],
  readingMinutes: 3,
};

describe("CaseStudyHeader", () => {
  it("shows no live site link without a liveUrl", () => {
    const html = renderToStaticMarkup(<CaseStudyHeader {...entry} />);
    expect(html).not.toContain("Live site");
    expect(html).not.toContain("<a ");
  });

  it("links to the live site when there is a liveUrl", () => {
    const html = renderToStaticMarkup(
      <CaseStudyHeader {...entry} liveUrl="https://example.com" />,
    );
    expect(html).toContain('href="https://example.com"');
    expect(html).toContain("Live site");
  });
});
