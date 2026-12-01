import Link from "next/link";
import { ArticleHeader } from "@/components/ui/article-header";
import { listKicker } from "@/features/blog/format";
import { PostList } from "@/features/blog/post-list";
import { pageMetadata } from "@/features/seo/metadata";
import { getPosts } from "@/lib/content";

const DECK =
  "How I build for the web: plans written before code, working with an AI agent, and the decisions behind each feature.";

export const metadata = pageMetadata({
  title: "Blog",
  description: DECK,
  path: "/blog",
});

export default function BlogPage() {
  const posts = getPosts();
  return (
    <div className="px-4 min-[720px]:px-8">
      <ArticleHeader
        kicker={listKicker(posts.length)}
        title="Blog"
        deck={DECK}
      />
      <PostList posts={posts} />
      <p className="max-w-measure mx-auto py-16">
        <Link
          href="/"
          className="type-meta focus-ring hover:text-accent focus-visible:text-accent inline-flex items-center gap-2"
        >
          <span aria-hidden="true">←</span> Index
        </Link>
      </p>
    </div>
  );
}
