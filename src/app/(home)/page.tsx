import { ProjectIndex } from "@/features/project-index/project-index";
import { personJsonLd } from "@/features/seo/json-ld";
import { JsonLd } from "@/features/seo/json-ld-script";
import { pageMetadata, SITE_DESCRIPTION } from "@/features/seo/metadata";
import { siteUrl } from "@/lib/site";

// No title: the homepage keeps the root default, without the template.
export const metadata = pageMetadata({
  description: SITE_DESCRIPTION,
  path: "/",
});

export default function Home() {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <JsonLd data={personJsonLd(siteUrl)} />
      <h1 className="type-meta text-ink-muted px-4 pt-6 min-[720px]:px-8">
        Full-stack developer · Copenhagen / Skåne · Selected work
      </h1>
      <ProjectIndex />
    </div>
  );
}
