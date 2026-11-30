import type { About } from "@/lib/content";

type TestimonialProps = NonNullable<About["testimonial"]>;

/**
 * One quote in the Callout frame: label and icon (not colour), the quote at
 * deck size, attribution in mono. No contact details. Rendered only when the
 * frontmatter has an approved quote.
 */
export function Testimonial({ quote, name, role, company }: TestimonialProps) {
  return (
    <figure className="frame grid gap-4 p-6">
      <p className="type-meta text-ink-muted flex items-center gap-2">
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
          className="size-4 shrink-0"
        >
          <path d="M2 4h5v5H4l-2 3V4ZM9 4h5v5h-3l-2 3V4Z" />
        </svg>
        Testimonial
      </p>
      <blockquote className="type-deck">
        {/* type-deck is muted for headers; the quote reads in ink. */}
        <p className="text-ink">“{quote}”</p>
      </blockquote>
      <figcaption className="type-meta text-ink-muted">
        {name}, {role}, {company}
      </figcaption>
    </figure>
  );
}
