import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

// /cv/ is not disallowed: its X-Robots-Tag noindex only works if crawlers can
// fetch the file, and a disallowed URL can still be indexed from links.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: new URL("/sitemap.xml", siteUrl).href,
  };
}
