// Page metadata in one shape. A page's openGraph replaces the root layout's
// whole openGraph object (Next merges metadata shallowly), so every page
// gets the full set here. og:image is left out: the file-based
// opengraph-image for the route supplies it.
import type { Metadata } from "next";
import { site } from "@/lib/site";

export const SITE_TITLE = `${site.name} · Full-stack developer, Copenhagen / Skåne`;
export const TITLE_TEMPLATE = `%s · ${site.name}`;
export const SITE_DESCRIPTION =
  "Stu Bolderson, full-stack developer in Copenhagen and Skåne: case studies of real client work, notes on building with an AI agent, and a CV.";

/** Shared openGraph fields; pages spread these into their own openGraph. */
export const baseOpenGraph = {
  siteName: site.name,
  locale: "en_GB",
} as const;

type PageMetadataInput = {
  /** The page's own part ("About", a post title). Omit to keep the site title. */
  title?: string;
  description: string;
  /** Path from the site root, e.g. "/about". Made absolute by metadataBase. */
  path: string;
} & (
  | { type?: "website" }
  | { type: "article"; published: string; updated?: string }
);

export function pageMetadata(input: PageMetadataInput): Metadata {
  const { title, description, path } = input;
  const ogTitle = title ?? SITE_TITLE;
  const openGraph: NonNullable<Metadata["openGraph"]> =
    input.type === "article"
      ? {
          ...baseOpenGraph,
          type: "article",
          url: path,
          title: ogTitle,
          description,
          publishedTime: input.published,
          modifiedTime: input.updated ?? input.published,
        }
      : {
          ...baseOpenGraph,
          type: "website",
          url: path,
          title: ogTitle,
          description,
        };

  return {
    ...(title !== undefined && { title }),
    description,
    alternates: { canonical: path },
    openGraph,
  };
}
