// Page metadata in one shape. A page's openGraph replaces the root layout's
// whole openGraph object (Next merges metadata shallowly), so every page
// gets the full set here. That also drops the root's file-based card, so
// og:image defaults to it explicitly. A route with its own opengraph-image
// file (case studies, posts) passes ownCard: true and leaves images out:
// set here, images would replace the route's own card (checked in the build).
import type { Metadata } from "next";
import { site } from "@/lib/site";

export const SITE_TITLE = `${site.name} · Full-stack developer, Copenhagen / Skåne`;
export const TITLE_TEMPLATE = `%s · ${site.name}`;
export const SITE_DESCRIPTION =
  "Stu Bolderson, full-stack developer in Copenhagen and Skåne: case studies of real client work, notes on building with an AI agent, and a CV.";

/** The site-wide card, served by src/app/opengraph-image.tsx. */
export const SITE_OG_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: `${site.name}, full-stack developer in Copenhagen and Skåne`,
  type: "image/png",
} as const;

/** Shared openGraph fields; pages spread these into their own openGraph. */
export const baseOpenGraph = {
  siteName: site.name,
  locale: "en_GB",
  images: [SITE_OG_IMAGE],
};

type PageMetadataInput = {
  /** The page's own part ("About", a post title). Omit to keep the site title. */
  title?: string;
  description: string;
  /** Path from the site root, e.g. "/about". Made absolute by metadataBase. */
  path: string;
  /** True when the route has its own opengraph-image file. */
  ownCard?: boolean;
} & (
  | { type?: "website" }
  | { type: "article"; published: string; updated?: string }
);

export function pageMetadata(input: PageMetadataInput): Metadata {
  const { title, description, path, ownCard } = input;
  const ogTitle = title ?? SITE_TITLE;
  const { images, ...shared } = baseOpenGraph;
  const base = ownCard ? shared : { ...shared, images };
  const openGraph: NonNullable<Metadata["openGraph"]> =
    input.type === "article"
      ? {
          ...base,
          type: "article",
          url: path,
          title: ogTitle,
          description,
          publishedTime: input.published,
          modifiedTime: input.updated ?? input.published,
        }
      : {
          ...base,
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
