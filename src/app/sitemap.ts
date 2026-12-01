import type { MetadataRoute } from "next";
import { sitemapEntries } from "@/features/seo/sitemap";
import { getCaseStudies, getNow, getPosts } from "@/lib/content";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return sitemapEntries({
    siteUrl,
    caseStudies: getCaseStudies(),
    posts: getPosts(),
    now: getNow(),
  });
}
