import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Testimonial } from "./testimonial";

describe("Testimonial", () => {
  it("renders the quote in a figure with a labelled attribution", () => {
    const html = renderToStaticMarkup(
      <Testimonial
        quote="Stu was great to work with."
        name="Jesper Example"
        role="CEO"
        company="Sinolabs"
      />,
    );
    expect(html).toMatch(/^<figure/);
    expect(html).toContain("Testimonial");
    expect(html).toContain(
      '<blockquote class="type-deck"><p class="text-ink">“Stu was great to work with.”</p></blockquote>',
    );
    expect(html).toContain(
      '<figcaption class="type-meta text-ink-muted">Jesper Example, CEO, Sinolabs</figcaption>',
    );
  });

  it("shows no contact details", () => {
    const html = renderToStaticMarkup(
      <Testimonial quote="Q" name="N" role="R" company="C" />,
    );
    expect(html).not.toMatch(/mailto:|tel:|@/);
  });
});
