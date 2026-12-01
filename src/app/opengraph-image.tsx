import { SITE_OG_IMAGE } from "@/features/seo/metadata";
import { OG_SIZE } from "@/features/seo/og-card";
import { ogImage } from "@/features/seo/og-image";
import { site } from "@/lib/site";

// Pages link this card through pageMetadata (SITE_OG_IMAGE); keep the two in step.
export const alt = SITE_OG_IMAGE.alt;
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage({ kicker: "Selected work", title: site.name });
}
