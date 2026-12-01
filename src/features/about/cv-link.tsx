import { buttonClasses } from "@/components/ui/button";
import type { CvFile } from "@/lib/cv";

const META_ID = "cv-meta";

/**
 * The CV download as a button, with its "PDF · size · Updated" line as the
 * link's description. Full width below 720px (a 44px+ tap target from the
 * padding), its natural width above. Hidden from 1024px, where the floating
 * icon (CvFloat) takes over, so only one CV link is ever in the
 * accessibility tree. Returns two grid items so the About end block can
 * place them.
 */
export function CvLink({ cv }: { cv: CvFile }) {
  return (
    <>
      <a
        href={cv.href}
        download
        aria-describedby={META_ID}
        className={`${buttonClasses} flex w-full justify-center min-[720px]:inline-flex min-[720px]:w-auto min-[720px]:justify-self-start min-[1024px]:hidden`}
      >
        Download CV
        <span
          aria-hidden="true"
          // Nudge down (the file comes to you) only when motion is OK.
          className="inline-block duration-(--duration-link) ease-(--ease-out-soft) motion-safe:transition-[translate] motion-safe:group-hover:translate-y-0.5 motion-safe:group-focus-visible:translate-y-0.5"
        >
          ↓
        </span>
      </a>
      <p
        id={META_ID}
        className="type-meta text-ink-muted min-[720px]:row-start-2 min-[1024px]:hidden"
      >
        PDF · {cv.size} · Updated {cv.updated}
      </p>
    </>
  );
}
