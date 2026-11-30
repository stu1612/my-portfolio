import type { Metadata } from "next";
import { ArticleHeader } from "@/components/ui/article-header";
import { ContactForm } from "@/features/contact/contact-form";
import { cvFile } from "@/lib/cv";
import { site } from "@/lib/site";

// Placeholder copy for Stu to rewrite.
const DECK =
  "Hiring for a frontend or full-stack role in Copenhagen or Skåne, or have a project in mind? Send a message and I'll reply by email.";

export const metadata: Metadata = {
  title: "Contact · Stu Bolderson",
  description: DECK,
};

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
