import type { CvFile } from "@/lib/cv";

/** "Download CV, PDF, 120 KB": the icon has no text, so the name says it all. */
export const cvFloatLabel = (cv: CvFile) => `Download CV, PDF, ${cv.size}`;

/**
 * The CV download on desktop (1024px+): a 48px square icon fixed bottom
 * right, in the gutter beside the reading column. Square and flat like the
 * rest of the system (radius-sm, no shadow). Hover and :focus-visible look
 * identical: accent block, arrow nudges down (motion-safe only).
 */
export function CvFloat({ cv }: { cv: CvFile }) {
  return (
    <a
      href={cv.href}
      download
      aria-label={cvFloatLabel(cv)}
      className="group bg-ink text-surface focus-ring hover:bg-accent focus-visible:bg-accent fixed right-8 bottom-8 hidden size-12 place-items-center rounded-sm min-[1024px]:grid"
    >
      <svg
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        aria-hidden="true"
        className="size-5"
      >
        <g className="duration-(--duration-link) ease-(--ease-out-soft) motion-safe:transition-[translate] motion-safe:group-hover:translate-y-0.5 motion-safe:group-focus-visible:translate-y-0.5">
          <path d="M10 3v9M6 8.5l4 4 4-4" />
        </g>
        <path d="M3.5 14v2.5h13V14" />
      </svg>
    </a>
  );
}
