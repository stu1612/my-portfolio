// schema.org structured data, as plain objects. Built from `site` and the
// content, with absolute URLs on the canonical origin. Rendered by JsonLd.
import { site } from "@/lib/site";

type Thing = Record<string, unknown>;

const abs = (path: string, siteUrl: URL) => new URL(path, siteUrl).href;
const personId = (siteUrl: URL) => `${abs("/", siteUrl)}#person`;

export function personJsonLd(siteUrl: URL): Thing {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": personId(siteUrl),
    name: site.name,
    jobTitle: "Full-stack developer",
    url: abs("/", siteUrl),
    address: {
      "@type": "PostalAddress",
      addressLocality: site.location,
      addressCountry: "SE",
    },
    sameAs: [site.github, site.linkedin],
  };
}

type PostInput = {
  title: string;
  description: string;
  published: string;
  updated?: string;
  url: string;
};

export function blogPostingJsonLd(post: PostInput, siteUrl: URL): Thing {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    datePublished: post.published,
    dateModified: post.updated ?? post.published,
    url: abs(post.url, siteUrl),
    author: { "@type": "Person", "@id": personId(siteUrl), name: site.name },
  };
}

/** JSON for a script tag: "<" escaped so content can't close the tag. */
export function serializeJsonLd(data: Thing): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
