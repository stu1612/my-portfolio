// Content Collections config: reads content/, validates frontmatter against
// src/lib/content/schemas.ts and compiles each MDX body at build time.
// Pages never import the generated data directly: use src/lib/content.
import { readdirSync } from "node:fs";
import { defineCollection, defineConfig } from "@content-collections/core";
import { z } from "zod";
import {
  assertSingle,
  readingMinutes,
  skippedFiles,
  slugFromPath,
  urlFor,
} from "./src/lib/content/derive";
import { compileBody } from "./src/lib/content/mdx/compile";
import {
  aboutSchema,
  caseStudySchema,
  nowSchema,
  postSchema,
} from "./src/lib/content/schemas";

// Content Collections silently drops a file whose frontmatter is not valid YAML
// (it reads files before its error listeners attach). Compare the folder with
// what loaded: production fails the build and names the file, dev only warns.
function assertNoneSkipped(directory: string, docs: { slug: string }[]) {
  const onDisk = readdirSync(directory).filter((f) => f.endsWith(".mdx"));
  const skipped = skippedFiles(
    onDisk,
    docs.map((d) => d.slug),
  );
  if (skipped.length === 0) return;
  const message = `Not loaded from ${directory}: ${skipped.join(", ")}. Check the frontmatter for invalid YAML (an unquoted colon in a title is common).`;
  if (process.env.NODE_ENV === "production") throw new Error(message);
  console.warn(`[content] ${message}`);
}

const caseStudies = defineCollection({
  name: "caseStudies",
  directory: "content/case-studies",
  include: "*.mdx",
  schema: caseStudySchema.extend({ content: z.string() }),
  transform: async ({ content, _meta, ...data }) => {
    const slug = slugFromPath(_meta.path);
    return {
      ...data,
      slug,
      url: urlFor("caseStudies", slug),
      readingMinutes: readingMinutes(content),
      code: await compileBody(content),
    };
  },
  onSuccess: (docs) => {
    assertNoneSkipped("content/case-studies", docs);
  },
});

const posts = defineCollection({
  name: "posts",
  directory: "content/blog",
  include: "*.mdx",
  schema: postSchema.extend({ content: z.string() }),
  transform: async ({ content, _meta, ...data }) => {
    const slug = slugFromPath(_meta.path);
    return {
      ...data,
      slug,
      url: urlFor("posts", slug),
      readingMinutes: readingMinutes(content),
      code: await compileBody(content),
    };
  },
  onSuccess: (docs) => {
    assertNoneSkipped("content/blog", docs);
  },
});

const now = defineCollection({
  name: "now",
  directory: "content",
  include: "now.mdx",
  schema: nowSchema.extend({ content: z.string() }),
  transform: async ({ content, ...data }) => ({
    ...data,
    slug: "now",
    url: urlFor("now"),
    readingMinutes: readingMinutes(content),
    code: await compileBody(content),
  }),
  // Exactly one Now file: a missing or duplicate file fails the build.
  onSuccess: (docs) => {
    assertSingle(docs, "now");
  },
});

const about = defineCollection({
  name: "about",
  directory: "content",
  include: "about.mdx",
  schema: aboutSchema.extend({ content: z.string() }),
  transform: async ({ content, ...data }) => ({
    ...data,
    slug: "about",
    url: urlFor("about"),
    readingMinutes: readingMinutes(content),
    code: await compileBody(content),
  }),
  // Exactly one About file: a missing or duplicate file fails the build.
  onSuccess: (docs) => {
    assertSingle(docs, "about");
  },
});

export default defineConfig({ content: [caseStudies, posts, now, about] });
