// Sitemap entries from the published content. The content getters already
// drop drafts in production; this filters again so a fixture can prove it.
// lastModified only where content has a real date: a fake "today" is worse
// than none. No priority or changeFrequency: Google ignores both.
import type { MetadataRoute } from "next";

type Dated = { url: string; draft: boolean };
type SitemapInput = {
  siteUrl: URL;
  caseStudies: Dated[];
  posts: (Dated & { published: string; updated?: string })[];
  now?: Dated & { updated: string };
};

export function sitemapEntries({
  siteUrl,
  caseStudies,
  posts,
  now,
}: SitemapInput): MetadataRoute.Sitemap {
  const live = <T extends Dated>(items: T[]) => items.filter((i) => !i.draft);
  const abs = (path: string) => new URL(path, siteUrl).href;
  const postDates = live(posts).map((p) => p.updated ?? p.published);
  const newestPost = postDates.sort().at(-1);
  const liveNow = now && !now.draft ? now : undefined;

  return [
    { url: abs("/") },
    { url: abs("/about") },
    { url: abs("/blog"), ...(newestPost && { lastModified: newestPost }) },
    ...live(posts).map((p) => ({
      url: abs(p.url),
      lastModified: p.updated ?? p.published,
    })),
    ...(liveNow
      ? [{ url: abs(liveNow.url), lastModified: liveNow.updated }]
      : []),
    { url: abs("/contact") },
    ...live(caseStudies).map((s) => ({ url: abs(s.url) })),
  ];
}
