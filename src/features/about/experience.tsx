import Link from "next/link";
import type { About } from "@/lib/content";

type Entry = About["experience"][number];

/**
 * A short, scannable history in mono metadata: title and dates on one line
 * from 720px (dates right), stacked below. Detail belongs in the CV.
 */
export function Experience({ entries }: { entries: readonly Entry[] }) {
  return (
    <section
      aria-labelledby="experience"
      className="border-ink grid gap-6 border-t pt-4"
    >
      <h2 id="experience" className="type-meta text-ink-muted">
        Experience
      </h2>
      <ol className="grid">
        {entries.map((entry) => (
          <li
            key={entry.title}
            className="border-hairline grid gap-1 border-t py-4 first:border-t-0 first:pt-0 min-[720px]:grid-cols-[minmax(0,1fr)_auto] min-[720px]:gap-x-6"
          >
            <p className="type-meta">{entry.title}</p>
            <p className="type-meta text-ink-muted min-[720px]:col-start-2 min-[720px]:row-start-1 min-[720px]:text-right">
              {entry.when}
            </p>
            {(entry.note || entry.link) && (
              <p className="text-body-sm min-[720px]:col-span-full">
                {entry.note}
                {entry.link && (
                  <>
                    {entry.note && " "}
                    <Link
                      href={entry.link.href}
                      className="text-accent focus-ring underline underline-offset-3"
                    >
                      {entry.link.label}
                      <span aria-hidden="true"> →</span>
                    </Link>
                  </>
                )}
              </p>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
