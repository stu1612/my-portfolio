// Site-wide facts shown in the shell: navbar, menu and footer.

export type NavItem = { label: string; href: string };

type SiteEnv = Record<string, string | undefined>;

/**
 * The canonical origin for metadata, the sitemap and structured data.
 * SITE_URL wins (plan 09 sets it with the domain), then Vercel's production
 * host, then localhost. Canonicals point at production even on previews.
 */
export function resolveSiteUrl(env: SiteEnv = process.env): URL {
  if (env.SITE_URL) return new URL(env.SITE_URL);
  if (env.VERCEL_PROJECT_PRODUCTION_URL) {
    return new URL(`https://${env.VERCEL_PROJECT_PRODUCTION_URL}`);
  }
  return new URL("http://localhost:3000");
}

export const siteUrl = resolveSiteUrl();

export const site = {
  name: "Stu Bolderson",
  location: "Lund",
  locationLong: "Lund, Sweden",
  timeZone: "Europe/Stockholm",
  availability: { open: true, label: "Open to work" },
  email: "boldersonstu@gmail.com",
  github: "https://github.com/stu1612",
  linkedin: "https://www.linkedin.com/in/stuartbolderson/",
  copyrightYear: 2026,
  // The CV PDF lives in public/ at this path. Replace the file and update
  // the month; the size is read from the file at build time (src/lib/cv.ts).
  cv: { href: "/cv/Stuart_Bolderson_CV.pdf", updated: "Nov 2026" },
  nav: [
    { label: "Index", href: "/" },
    { label: "About", href: "/about" },
    { label: "Blog", href: "/blog" },
    { label: "Now", href: "/now" },
    { label: "Contact", href: "/contact" },
  ] satisfies NavItem[],
} as const;
