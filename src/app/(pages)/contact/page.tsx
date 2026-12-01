import { ArticleHeader } from "@/components/ui/article-header";
import { ContactForm } from "@/features/contact/contact-form";
import { pageMetadata } from "@/features/seo/metadata";
import { cvFile } from "@/lib/cv";
import { site } from "@/lib/site";

const DECK =
  "Hiring a frontend or full-stack developer in Copenhagen or Skåne? Send a message and I'll reply by email within two working days.";

export const metadata = pageMetadata({
  title: "Contact",
  description: DECK,
  path: "/contact",
});

export default function ContactPage() {
  const cv = cvFile();
  return (
    <div className="px-4 min-[720px]:px-8">
      <ArticleHeader
        kicker={`Contact · ${site.locationLong}`}
        title="Let's talk"
        deck={DECK}
      />
      <div className="max-w-measure mx-auto">
        <ContactForm />
      </div>
      <p className="max-w-measure text-body-sm text-ink-muted mx-auto mt-8 pb-16">
        Or email{" "}
        <a
          href={`mailto:${site.email}`}
          className="text-accent focus-ring underline underline-offset-3"
        >
          {site.email}
        </a>{" "}
        directly, or{" "}
        <a
          href={cv.href}
          download
          className="text-accent focus-ring underline underline-offset-3"
        >
          download my CV
        </a>{" "}
        (PDF · {cv.size}).
      </p>
    </div>
  );
}
