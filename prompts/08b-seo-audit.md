# 08b · SEO audit

Status: verified

<!-- One value only: draft → approved (Stu) → built (agent, all agent-run checks pass) → verified (Stu, human checks pass).
     The plan-gate hook reads this line: app code is blocked until it says approved. -->

**Fixed rules for this plan: only Stu sets `approved` and `verified`. The agent sets `draft` and `built`.**

## Goal

A recruiter who searches "Stu Bolderson developer", or who sees a link to the site on LinkedIn or Slack, gets a clean result: a consistent title, a real description, and a branded preview card. Search engines can find every published page through a sitemap, and they know who Stu is from structured data. The audit also checks every route against a written SEO checklist, so plan 09's launch starts from a known baseline.

## Brief

SEO audit

Roadmap line: "08b SEO audit". Plan 08 (content and favicon) ships first: the icons, manifest and `theme-color`, plus the content fixes. There is no design reference. The Open Graph card is drawn from the homepage's dark theme and tokens.

Context from earlier plans:

- **Plans 03 and 05b** left RSS, the sitemap and OG images out, with `getPosts()` as the seam. RSS is still out of scope (see below).
- **Plan 07** left Open Graph images and `Person` structured data to this plan. It added `X-Robots-Tag: noindex` on `/cv/*`.
- **Plan 06** said the domain would come in "plan 08". The roadmap has since moved the domain, Lighthouse budgets and the accessibility audit to **plan 09**. This plan works on the `*.vercel.app` URL and leaves a single place for 09 to change.
- **What's there today:** each route sets its own `title` and `description` by hand. The root title says "Stu — Full-stack developer", while the pages say "· Stu Bolderson". There's no `metadataBase`, canonical URL, Open Graph, sitemap, `robots.txt` or JSON-LD. Plan 08 replaced the default favicon.

## Decisions for you

**Decided with Stu, 2026-12-01:** all recommendations accepted. Decisions 1 and 6 record the specific choices.

1. **Open Graph images. Recommended:** generate them with `next/og` (it's built into Next, so no new dependency). There's one site-wide card (name, role, "Copenhagen / Skåne" on the dark stage), plus one card per case study and per blog post with that page's title. They're rendered at build time. **Decided with Stu: type only.** The card is a still of the homepage stage: the three radial fields over `stage-base`, with no grain. It has a mono kicker at the top, a large Archivo ExtraBold caps title (at most 3 lines), and a mono footer line, "Full-stack developer · Copenhagen / Skåne", plus "● Open to work" when `site.availability.open` is true. No preview screenshots, because they turn to mush at thumbnail size. Alternative: one static PNG for the whole site, made once by hand. That's simpler, but a shared case study then shows a generic card.
2. **Fonts in the OG cards. Recommended:** commit two static TTF files to `src/features/seo/fonts/`: Archivo ExtraBold and IBM Plex Mono Medium (both under the OFL licence, about 150 KB together). They're read only at build time and never sent to visitors. `next/og` can't use the `next/font` files. This is a small exception to the AGENTS.md line "both via `next/font/google`", and the rule change is proposed below. Alternative: the built-in fallback font in `next/og`, which looks off-brand.
3. **Site URL. Recommended:** a single `siteUrl` in `src/lib/site.ts`, read from Vercel's `VERCEL_PROJECT_PRODUCTION_URL`, with `http://localhost:3000` as the fallback. It's used for `metadataBase`, the canonical URLs, the sitemap and the JSON-LD. Plan 09 swaps in the domain with a one-line change, or with a `SITE_URL` env var that this plan adds as an optional override. Canonical URLs always point at production, even on preview deployments.
4. **Structured data. Recommended:** `Person` on `/` and `/about` (name, job title, Lund address, GitHub and LinkedIn as `sameAs`), and `BlogPosting` on each post. Case studies get none: no schema.org type fits them well enough to earn a rich result.
5. **Title format. Recommended:** a root template, `"%s · Stu Bolderson"`. Pages set only their own part ("About", "Probell", a post title). The homepage default becomes "Stu Bolderson · Full-stack developer, Copenhagen / Skåne", which fixes the "Stu" vs "Stu Bolderson" mismatch.
6. **Placeholder copy becomes meta descriptions.** `/blog` and `/contact` still use decks marked "Placeholder copy for Stu to rewrite", and the build turns them into search snippets. **Decided with Stu:** step 1 replaces both decks and removes the placeholder comments.
   - `/blog`: "How I build for the web: plans written before code, working with an AI agent, and the decisions behind each feature."
   - `/contact`: "Hiring a frontend or full-stack developer in Copenhagen or Skåne? Send a message and I'll reply by email within two working days."
   - Case study summaries are also meta descriptions. Sundet's summary was 179 characters and is shortened in plan 08, so the 160-character check passes.
7. **Homepage `h1`.** Today it's the meta line "Full-stack developer · Copenhagen / Skåne · Selected work". It doesn't include your name, but the title and the `Person` data do. **Recommended:** keep it. It's a design choice from plan 04, and the title carries the name for search. Alternative: start it with "Stu Bolderson ·".
8. **WebKit in Playwright** (plan 00 suggested adding it at "plan 08's audit"). **Recommended:** move it to plan 09's accessibility audit. It's about the browser, not SEO.

No new npm dependencies or services.

## What I need to understand

- **`metadataBase` and URL-based metadata.** Canonical, `og:image` and `og:url` must be absolute URLs. `metadataBase` lets each page write a relative path, and Next joins it to the base. Without it, Next guesses: localhost in dev, the preview URL on previews, `VERCEL_PROJECT_PRODUCTION_URL` in production. We set it explicitly so the sitemap and JSON-LD, which don't use `metadataBase`, share the same origin. [Next.js: generateMetadata › metadataBase](https://nextjs.org/docs/app/api-reference/functions/generate-metadata#metadatabase)
- **Metadata merging.** A page's metadata is shallow-merged over its layout's. If a page sets `openGraph`, it replaces the whole root `openGraph` object, including `siteName`, rather than merging with it. That's why the plan uses one shared helper for page metadata. [Next.js: Metadata › merging](https://nextjs.org/docs/app/getting-started/metadata-and-og-images)
- **File-based metadata.** `app/sitemap.ts`, `app/robots.ts` and `opengraph-image.tsx` are special files. Next serves them at `/sitemap.xml`, `/robots.txt` and an `og:image` URL, and it adds the `<meta>` tags automatically. An `opengraph-image.tsx` in a route folder applies to that route and every route below it. [Next.js: Metadata files](https://nextjs.org/docs/app/api-reference/file-conventions/metadata)
- **`ImageResponse` (`next/og`).** It renders JSX to a PNG using Satori. It supports a subset of CSS: flexbox only, and no Tailwind classes. Fonts must be TTF, OTF or WOFF passed in as data, not woff2. [Next.js: ImageResponse](https://nextjs.org/docs/app/api-reference/functions/image-response)
- **JSON-LD.** A `<script type="application/ld+json">` rendered on the server, with `<` escaped so content can't break out of the tag. [Next.js: JSON-LD guide](https://nextjs.org/docs/app/guides/json-ld), [schema.org/Person](https://schema.org/Person)
- **Canonical URLs.** A canonical URL tells search engines which URL is the real one. That matters here because every page is also reachable on `*.vercel.app` preview URLs. Vercel already sends `X-Robots-Tag: noindex` on preview deployments, so this plan doesn't add its own.
- **Interview questions to be able to answer:** Why do canonical URLs matter on Vercel? Why do the OG images render at build time and not per request? What does `Person` structured data change in Google, and what doesn't it change (no ranking boost, it only helps Google identify who the site is about)? Why is the CV marked `noindex`?
- **No spike needed.** The one unknown is whether `opengraph-image.tsx` under a dynamic segment renders statically with `cacheComponents: true`. Step 3 checks the build output and has a fallback.

## Implementation notes

Model: Sonnet. The APIs are well documented and the steps are fully specified. The OG card is the only design work, and it's small.

**Folder.** `src/features/seo/` holds the pure builders (metadata, sitemap entries, JSON-LD), the `JsonLd` component, the OG card component and its fonts. Routes import from it. `src/lib/site.ts` gains `siteUrl`.

**Site URL** (`src/lib/site.ts`):

```ts
export function resolveSiteUrl(env = process.env): URL; // SITE_URL ?? https://VERCEL_PROJECT_PRODUCTION_URL ?? http://localhost:3000
export const siteUrl = resolveSiteUrl();
```

It's pure so Vitest can test it. Add `SITE_URL=` to `.env.example` with a one-line comment ("Optional. Overrides the canonical origin; set with the domain in plan 09").

**Root metadata** (`src/app/layout.tsx`): `metadataBase: siteUrl`, `title: { default, template: "%s · Stu Bolderson" }`, a default `description`, and `openGraph: { siteName, locale: "en_GB", type: "website" }`. Also `twitter: { card: "summary_large_image" }`, and `alternates: { canonical: "/" }`, which only the home route inherits.

**Page metadata helper** (`src/features/seo/metadata.ts`):

```ts
pageMetadata({ title, description, path, type?: "website" | "article", published?, updated? }): Metadata
```

It returns `title`, `description` and `alternates.canonical: path`, plus a full `openGraph` (siteName, locale, type, url, title, description, with publishedTime and modifiedTime for articles). The full `openGraph` is needed because page `openGraph` replaces the root one. It leaves `images` out, so the file-based `opengraph-image` is used. Every page calls it, and its unit tests cover both shapes.

**Sitemap** (`src/app/sitemap.ts`): use a pure `sitemapEntries({ caseStudies, posts, now })` in `src/features/seo/sitemap.ts`. It lists the static routes (`/`, `/about`, `/blog`, `/now`, `/contact`) plus every published case study and post, with drafts excluded because the getters already drop them. `lastModified` comes from the content dates: a post's `updated ?? published`, Now's `updated`, and `/blog` from the newest post. Routes with no date (`/`, `/about`, `/contact`, case studies) get no `lastModified`, because a fake "today" is worse than none. No `priority` or `changeFrequency`: Google ignores both.

**Robots** (`src/app/robots.ts`): `rules: { userAgent: "*", allow: "/" }`, `sitemap: new URL("/sitemap.xml", siteUrl)`. `/cv/` keeps its `X-Robots-Tag` header and is _not_ disallowed in robots.txt: a disallowed URL can still be indexed from links, and `noindex` only works if crawlers can fetch the file.

**OG images:**

- `src/features/seo/og-card.tsx`: a pure `OgCard({ kicker, title })` JSX for Satori, 1200×630. The background is `stage-base` with the three `--stage-shape-*` radial fields (`field-1..3`). Leave out the grain: Satori can't draw SVG filters. The kicker is mono uppercase `ink-muted`, and the title is uppercase Archivo ExtraBold in `ink`, at most 3 lines, with the font size stepped down for long titles. A rule sits above a mono uppercase footer: "Full-stack developer · Copenhagen / Skåne" on the left, and "● Open to work" on the right only when `site.availability.open`. No images. Colours come from `tokens.css` through `parseTokenThemes` in `src/styles/tokens.ts`, read at build. Never hard-code hex values (AGENTS: no raw colour values).
- `src/features/seo/og-fonts.ts` reads both TTFs once at module scope with `readFile(join(process.cwd(), "src/features/seo/fonts/…"))`.
- Files: `src/app/opengraph-image.tsx` (site card: kicker "Selected work", title "Stu Bolderson"), `src/app/(pages)/work/[slug]/opengraph-image.tsx` (kicker "Case study · {client}", title = `title`), `src/app/(pages)/blog/[slug]/opengraph-image.tsx` (kicker "Blog · {date}", title = post title). Each exports `alt`, `size` and `contentType`, and the dynamic ones export `generateStaticParams` from the same slugs as their pages.
- Get the TTFs from the Google Fonts repository (github.com/google/fonts, `ofl/archivo/static/Archivo-ExtraBold.ttf` if present, otherwise instance the variable font; `ofl/ibmplexmono/IBMPlexMono-Medium.ttf`) and commit each `OFL.txt` beside them.
- **Fallback:** if the dynamic `opengraph-image` won't prerender under `cacheComponents` (a build error or a request-time route in the build output), stop and report. Don't change `cacheComponents`.

**JSON-LD:** `src/features/seo/json-ld.ts` has pure `personJsonLd()` and `blogPostingJsonLd(post)`. They're built from `site` and the post, with absolute URLs from `siteUrl`. `src/features/seo/json-ld-script.tsx` renders the script tag with `JSON.stringify(data).replace(/</g, "\\u003c")`. `Person` is on `/` and `/about`, and `BlogPosting` (headline, description, datePublished, dateModified, author → the Person's `@id`, url) is on posts.

**e2e** (`e2e/seo.spec.ts`, which runs over `routes.ts`):

- `<title>` is unique across routes. It ends with " · Stu Bolderson", except on `/`.
- The meta description is 50–160 characters.
- `link[rel=canonical]` is absolute and ends with the route's path.
- `og:title`, `og:description`, `og:url` and `og:image` are present, and `og:image` returns 200 `image/png`.
- `/sitemap.xml` lists exactly `routes` (no more, no less). `/robots.txt` names the sitemap.
- JSON-LD parses on `/`, `/about` and each post, with the expected `@type`.
- A not-found URL (`/blog/nope`) has `noindex`. Keep in mind the known duplicate-meta issue on reused servers (see memory and plan 06 Result): run on a fresh server.

## Out of scope

- **Domain, Lighthouse CI budgets, accessibility audit, WebKit:** plan 09. The seam is `SITE_URL`.
- **RSS feed:** not on the roadmap. `getPosts()` still has everything it needs.
- **Favicon, app icons, manifest and `theme-color`:** plan 08.
- **Search Console registration and sitemap submission:** done by Stu after the domain is live (plan 09).
- **Changing page copy** beyond the two placeholder decks in decision 6.
- **`hreflang` and a Swedish version:** the site is English only.

## Steps

### 1. Site URL, title template and page metadata

Read `src/app/layout.tsx`, every `page.tsx` under `src/app/`, and `src/lib/site.ts`. Add `resolveSiteUrl` and `siteUrl` to `site.ts`, with `src/lib/site.test.ts` covering the three env cases. Write `src/features/seo/metadata.ts` and its test. Update the root metadata as in the notes. Switch every page's `metadata` and `generateMetadata` to `pageMetadata(...)`. Titles become the page's own part ("About", the client name, the post title), and posts pass `type: "article"` with their dates. Replace the `/blog` and `/contact` decks with the decision 6 wording and delete their "Placeholder copy" comments. Add `SITE_URL` to `.env.example`. Then write the title, description, canonical and `og:*` parts of `e2e/seo.spec.ts`, leaving out the `og:image` fetch.

Check: unit tests pass. `npm run build` passes. The new e2e checks pass on a fresh server. Commit: `feat(seo): site url, title template and canonical metadata`.

### 2. Sitemap and robots

Write `src/features/seo/sitemap.ts` (`sitemapEntries`) with tests: drafts are absent (the getters already drop them, but feed in a fixture), dates map as described, and the static routes are present. Add `src/app/sitemap.ts` and `src/app/robots.ts`. Extend `e2e/seo.spec.ts`: the sitemap URLs exactly equal `routes`, robots names the sitemap URL, and `/cv/` isn't disallowed.

Check: unit tests and e2e pass. Commit: `feat(seo): sitemap and robots`.

### 3. Open Graph images

Add the fonts with their licences, `og-fonts.ts`, `og-card.tsx` and the three `opengraph-image.tsx` files. Run `npm run build` and confirm that all OG routes are prerendered (static or SSG in the route table). If they aren't, follow the fallback. Extend `e2e/seo.spec.ts`: every route's `og:image` returns 200 `image/png`. Save the three kinds of card (site, one case study, one post) to `test-results/og/` and look at each one: text fits with no overflow at the longest current title, and the colours match the dark theme. List anything off.

Check: build, unit tests and e2e pass, and the cards have been viewed. Commit: `feat(seo): open graph cards from tokens`.

### 4. Structured data

Write `json-ld.ts` with tests: required fields are present, URLs are absolute, and `<` in a title is escaped by the script component. Write `json-ld-script.tsx`, then render `Person` on `/` and `/about` and `BlogPosting` on posts. Extend `e2e/seo.spec.ts` to parse the scripts and check `@type`.

Check: unit tests and e2e pass, and axe still passes (the script tags add nothing visible). Commit: `feat(seo): person and blog posting structured data`.

### 5. Audit pass

Go through every route in `e2e/routes.ts`, plus `/blog/nope` and `/cv/…`, against this checklist, using the built site (`npm run build && npm start`) and reading the HTML. Write the findings into this plan's Result as a table (route, check, pass or finding):

- one `h1`; headings in order with no skipped levels
- every `img` has meaningful `alt` (or `alt=""` if decorative); preview images are `next/image` with sizes
- link text makes sense out of context (no "read more" or "here")
- internal links are crawlable `<a href>`, not click handlers
- title and description are unique and within length; no placeholder copy
- canonical, OG and JSON-LD are present as specified
- 404 pages return status 404 with `noindex`; the CV PDF has `X-Robots-Tag: noindex`
- `lang="en"`; the viewport meta is present
- favicon, apple icon and manifest present and linked once (from plan 08)

Fix only findings that are metadata or markup on lines this plan already touches. Report everything else for Stu or plan 09. Don't change visible design.

Check: the table is written and every fix is covered by a passing test. Commit: `docs(plan): 08b seo audit findings`.

## Verification

- **Agent-run:** typecheck, lint, unit tests, e2e (including `seo.spec.ts`) and axe, on a fresh server. Screenshots at 375, 768 and 1440px of all routes, checked for no visual change (this plan shouldn't change any page's look). The three OG cards viewed and listed.
- **Stu:**
  - Read the three OG cards in `test-results/og/`. Do they feel like the site?
  - After `dev` → `main` deploys to production, paste the production URL, one case study and one post into the [LinkedIn Post Inspector](https://www.linkedin.com/post-inspector/) and the [Rich Results Test](https://search.google.com/test/rich-results). Preview deployments may be behind Vercel's login, so test on production.
  - Check the titles in a browser tab and a search-result preview: do they read well?

## AGENTS.md updates

- **Who owns what › Fonts:** replace it with "Archivo (variable, width and weight axes) and IBM Plex Mono, both via `next/font/google` for pages. Open Graph cards read static TTFs of the same two families from `src/features/seo/fonts/`. No other families." (only if decision 2 is approved)
- **Platform:** add "Page metadata goes through `pageMetadata()` in `src/features/seo/`; the canonical origin is `siteUrl` in `src/lib/site.ts`. New routes add themselves to `e2e/routes.ts`, and the sitemap test checks the two match."

## Result

Built in 5 steps (6 commits plus the plan commit). Typecheck and lint are clean, and 285 unit tests and 232 e2e and axe tests pass, on a fresh server with `caffeinate`.

### What changed from the plan, and why

1. **The homepage sets its own canonical, not the root layout.** A root `alternates.canonical: "/"` is inherited by every page that doesn't set one, including not-found pages, so `/blog/nope` would have claimed the homepage as its canonical URL. The homepage now calls `pageMetadata({ path: "/" })`. A test checks that a not-found page has no canonical.
2. **`pageMetadata` defaults `og:image` to the site card, and routes with their own card pass `ownCard: true`.** The plan said to leave `images` out so the file-based card is used. That only works on a route with its own `opengraph-image` file: a page that sets `openGraph` replaces the root's file-based card, so `/about`, `/now`, `/blog` and `/contact` had no `og:image`. Checked in the build: setting `images` also overrides a card file in the same folder, despite what the docs say, so case studies and posts opt out. Tests cover both shapes and which card each route gets.
3. **Fonts are 258 KB, not about 150 KB.** Google Fonts has no static Archivo, so ExtraBold (wght 800, wdth 100) was instanced from the variable font with `fontTools`, in a throwaway virtualenv outside the project, so no dependency was added. Licences are `Archivo-OFL.txt` and `IBMPlexMono-OFL.txt`, because two files can't both be `OFL.txt`.
4. **The "● Open to work" dot is drawn as a circle, not typed.** Neither font has the glyph, and Satori then tried to download a font during the build (failed with 400).
5. **Case study titles use `title`, not `client`** (audit finding): "Self-initiated · Stu Bolderson" became "Developer Portfolio · Stu Bolderson".
6. **Added unit tests beyond the plan:** `og-theme`, `og-card` (title sizing), and the JSON-LD escape. The plan only required the pure builders.
7. **`/work/[slug]` and `/blog/[slug]` OG routes prerender** (● SSG in the build output) under `cacheComponents`, so the plan's fallback wasn't needed.

### Test files changed

New: `e2e/seo.spec.ts`, `src/lib/site.test.ts`, `src/features/seo/metadata.test.ts`, `sitemap.test.ts`, `og-theme.test.ts`, `og-card.test.ts`, `json-ld.test.ts`. No existing test file was changed.

### Checks run

- **Typecheck, lint, unit tests, e2e and axe:** pass. One full e2e run timed out because the Mac slept (the known false failure). One layout test (`case-study.spec.ts` "long code line", 375px) failed once in 3 full runs and passed alone and on the rerun, so it's flaky and unrelated.
- **Screenshots at 375, 768 and 1440px, compared against a build of `dev`:** 75 each. Differences:
  - **`/blog` and `/contact`, all widths:** the new decks (decision 6). Header text is different and longer, so those pages are 32px taller at 375px. The page layout is otherwise the same.
  - **Navbar clock digit** (about 8×10 px) on almost every shot: the live clock changing between runs.
  - **Homepage at 375 and 768px:** the row titles caught in different states of the selected-row fade. The baseline also differs from itself between runs, so it's capture timing, not this plan.
  - Everything else: no difference.
- **Lighthouse CI:** not run. There's no script yet (plan 09).
- **Prettier:** `src/features/seo/theme-color.test.ts` and `e2e/favicon.spec.ts` (plan 08) fail `format:check`. I left them alone.

### Pending for Stu

- Read the three cards in `test-results/og/` (saved during step 3). Do they feel like the site? One thing to judge: card titles are Archivo 800 at normal width, while the homepage index titles are 900 at 125% width.
- After `dev` → `main` deploys: paste the production URL, one case study and one post into the [LinkedIn Post Inspector](https://www.linkedin.com/post-inspector/) and the [Rich Results Test](https://search.google.com/test/rich-results).
- Check the titles in a browser tab and a search-result preview.
- Audit findings marked "for Stu" or "plan 09" in the table above: the "here" link in `about.mdx`, the placeholder comment in `contact-form.tsx`, the visible TODOs, and the not-found page (no `lang` or `h1`, status 200, duplicate icon tags).

### Audit findings (step 5)

Read from the production build (`npm run build && npm start`) over every route in `e2e/routes.ts`, plus `/blog/nope`, `/work/nope` and the CV PDF.

| Route                             | Check                                                              | Result                                                                                                                                                                                                                                                               |
| --------------------------------- | ------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| All 10 routes                     | One `h1`; no skipped heading levels                                | Pass                                                                                                                                                                                                                                                                 |
| All 10 routes                     | Heading order                                                      | Finding: the shell's menu headings ("Follow", "Contact", `h2`) come before the page's `h1` in the DOM. No levels are skipped. It's a design choice from plan 02, so it's left as is.                                                                                 |
| `/`, case studies                 | `img` alt; `next/image` with `sizes` and `srcset`                  | Pass: every preview image has descriptive alt text, `sizes` and a `srcset`                                                                                                                                                                                           |
| All 10 routes                     | Internal links are `<a href>`; no `onclick`                        | Pass                                                                                                                                                                                                                                                                 |
| `/about`                          | Link text makes sense out of context                               | **Finding for Stu:** "I've written up the process [here](/blog/plans-and-an-agent)" in `content/about.mdx:31`. That's a copy change, which is out of scope. Suggestion: "…built that way: [how I build with plans and an agent](/blog/plans-and-an-agent)."          |
| All 10 routes                     | Titles and descriptions unique; descriptions 50 to 160 characters  | Pass. Every description is 72 to 159 characters once HTML entities are decoded.                                                                                                                                                                                      |
| `/work/portfolio`                 | Title                                                              | **Fixed:** it was "Self-initiated · Stu Bolderson", because the title used the `client` field. Case studies now use `title`. Covered by `e2e/seo.spec.ts`.                                                                                                           |
| `/blog`, `/contact`               | No placeholder copy                                                | Pass: decision 6 copy is in, and the placeholder comments are gone                                                                                                                                                                                                   |
| `/contact`                        | Placeholder copy in code                                           | **Finding for Stu:** `src/features/contact/contact-form.tsx:129` still has a "Placeholder copy for Stu to rewrite" comment, on the form's helper text. Out of scope (decision 6 covered the decks only).                                                             |
| `/work/sundet`, `/work/portfolio` | No placeholder copy                                                | **Finding for Stu:** visible "TODO:" lines (two on each page). They're already on the roadmap's Later list for Sundet. Portfolio's TODOs (live URL, Lighthouse scores) fit plan 09.                                                                                  |
| All 10 routes                     | Canonical, OG tags, `og:image`; JSON-LD on `/`, `/about` and posts | Pass (e2e)                                                                                                                                                                                                                                                           |
| `/blog/nope`, `/work/nope`        | `noindex`, no canonical                                            | Pass                                                                                                                                                                                                                                                                 |
| `/blog/nope`, `/work/nope`        | Status 404                                                         | **Finding for plan 09:** HTTP 200, the known Cache Components behaviour that Stu accepted in plan 05.                                                                                                                                                                |
| `/blog/nope`, `/work/nope`        | `lang="en"`, an `h1`                                               | **Finding for plan 09:** the not-found page is Next's built-in error page (`<html id="__next_error__">`), with no `lang` and no `h1`. There's no `src/app/not-found.tsx`. A custom not-found page is visible design work, so it belongs to 09's accessibility audit. |
| `/blog/nope`                      | Icons linked once                                                  | Finding: on a request-time not-found page, the icon and apple-icon tags appear twice. This is the same streamed duplicate-metadata issue as plan 06. It goes away if 09 adds a custom not-found page.                                                                |
| CV PDF                            | `X-Robots-Tag: noindex`                                            | Pass                                                                                                                                                                                                                                                                 |
| All 10 routes                     | `lang="en"`, viewport meta                                         | Pass                                                                                                                                                                                                                                                                 |
| All 10 routes                     | Favicon, apple icon and manifest linked once                       | Pass. The `icon` count of 2 is `favicon.ico` plus `icon.svg`, as planned in 08.                                                                                                                                                                                      |
