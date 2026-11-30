import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleEnd } from "@/components/ui/article-end";
import { ArticleHeader } from "@/components/ui/article-header";
import { formatDate } from "@/features/blog/format";
import { getNow } from "@/lib/content";
import { Mdx } from "@/lib/content/mdx/mdx";

const DECK =
  "What I'm working on, learning and looking for. A now page, after nownownow.com.";

export const metadata: Metadata = {
  title: "Now · Stu Bolderson",
  description: DECK,
};

export default function NowPage() {
  // A draft now.mdx is left out of production: the page is not found.
  const now = getNow();
  if (!now) notFound();

  return (
    <div className="px-4 min-[720px]:px-8">
      <ArticleHeader
        kicker={
          <>
            Now · Updated{" "}
            <time dateTime={now.updated}>{formatDate(now.updated)}</time>
          </>
        }
        title="Now"
        deck={DECK}
      />
      <article className="article-flow">
        <Mdx code={now.code} />
      </article>
      <ArticleEnd label="Back" back={{ href: "/", label: "Index" }} />
    </div>
  );
}
