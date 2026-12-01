import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleHeader } from "@/components/ui/article-header";
import { CvFloat } from "@/features/about/cv-float";
import { CvLink } from "@/features/about/cv-link";
import { Experience } from "@/features/about/experience";
import { Testimonial } from "@/features/about/testimonial";
import { personJsonLd } from "@/features/seo/json-ld";
import { JsonLd } from "@/features/seo/json-ld-script";
import { pageMetadata } from "@/features/seo/metadata";
import { getAbout } from "@/lib/content";
import { Mdx } from "@/lib/content/mdx/mdx";
import { cvFile } from "@/lib/cv";
import { site, siteUrl } from "@/lib/site";

export function generateMetadata(): Metadata {
  const about = getAbout();
  if (!about) return {};
  return pageMetadata({
    title: "About",
    description: about.intro,
    path: "/about",
  });
}

export default function AboutPage() {
  const about = getAbout();
  if (!about) notFound();
  // Read at build: a missing PDF fails the build, not the download.
  const cv = cvFile();

  return (
    <div className="px-4 min-[720px]:px-8">
      <JsonLd data={personJsonLd(siteUrl)} />
      <ArticleHeader
        kicker={`About · ${site.locationLong}`}
        title="About"
        deck={about.intro}
      />
      <article className="article-flow">
        <Mdx code={about.code} />
      </article>
      <div className="max-w-measure mx-auto mt-16 grid gap-16 pb-16">
        <Experience entries={about.experience} />
        {about.testimonial && <Testimonial {...about.testimonial} />}
        {/* The end: CV button and contact link. From 1024px the button gives
            way to the floating icon and only the contact link stays. */}
        <div className="grid content-start gap-4 min-[720px]:grid-cols-[auto_minmax(0,1fr)] min-[720px]:items-center min-[720px]:gap-x-8 min-[1024px]:grid-cols-1">
          <CvLink cv={cv} />
          <Link
            href="/contact"
            className="type-meta focus-ring hover:text-accent focus-visible:text-accent inline-flex items-center gap-2 justify-self-start"
          >
            Get in touch <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
      <CvFloat cv={cv} />
    </div>
  );
}
