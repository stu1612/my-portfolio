import { notFound } from "next/navigation";
import { OG_SIZE } from "@/features/seo/og-card";
import { ogImage } from "@/features/seo/og-image";
import { getCaseStudies, getCaseStudy } from "@/lib/content";
import { site } from "@/lib/site";

export const alt = `A case study by ${site.name}`;
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return getCaseStudies().map(({ slug }) => ({ slug }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const entry = getCaseStudy((await params).slug);
  if (!entry) notFound();
  return ogImage({
    kicker: `Case study · ${entry.client}`,
    title: entry.title,
  });
}
