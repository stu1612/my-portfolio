import { notFound } from "next/navigation";
import { formatDate } from "@/features/blog/format";
import { OG_SIZE } from "@/features/seo/og-card";
import { ogImage } from "@/features/seo/og-image";
import { getPost, getPosts } from "@/lib/content";
import { site } from "@/lib/site";

export const alt = `A blog post by ${site.name}`;
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return getPosts().map(({ slug }) => ({ slug }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const post = getPost((await params).slug);
  if (!post) notFound();
  return ogImage({
    kicker: `Blog · ${formatDate(post.published)}`,
    title: post.title,
  });
}
