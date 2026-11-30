# 07 · About, Now and CV download

Status: built

<!-- One value only: draft → approved (Stu) → built (agent, all agent-run checks pass) → verified (Stu, human checks pass).
     The plan-gate hook reads this line: app code is blocked until it says approved. -->

**Fixed rules for this plan: only Stu sets `approved` and `verified`. The agent sets `draft` and `built`.**

## Goal

A hiring manager opens `/about` and learns in under a minute how Stu works: frontend down into the backend, built agentically with him reviewing every change, and learning the concepts himself first. They see a short Experience block led by Sinolabs, a testimonial from Sinolabs when there is an approved one, and can download the CV as a PDF from About or Contact. `/now` shows what Stu is working on now, from MDX, with its updated date.

## Brief

07 About, Now and CV download (Sinolabs experience and reference prominent)

Stu's About spec, to follow for content, order and layout: `docs/designs/07-about/about-page-spec.md` (kept as supplied). Design reference, **match closely** (values from tokens): `docs/designs/07-about/about.html` with `about.css`, drawn from the spec's §4.

Context from earlier plans:

- **Plan 03** built the `now` single-file collection (`updated`, `draft`) and `getNow()`. `content/now.mdx` is a `draft: true` TODO.
- **Plans 05b and 06** set the page pattern: `ArticleHeader` (kicker, `h1`, deck) in the reading column, then the body, then a way on. Plan 06 made the `Button` look (`ink` block, mono label) that the CV link reuses.
- `/about` and `/now` use `PlaceholderPage` today. After this plan it has no users and is deleted.

**Decided with Stu while drafting:**

- **The spec leads.** About focuses on how Stu works. Experience is a 3–4 line block, and Sinolabs is prominent as its first entry and through Jesper's testimonial (it replaces the first draft's large Sinolabs feature).
- **The CV link** appears on About and Contact, not the homepage.
- **CV on desktop is a floating icon.** From 1024px the About page drops the sticky aside. The CV link becomes a small square icon fixed at the bottom right, with no visible text. Below 1024px it stays the full button with its "PDF · 120 KB · Updated" line, as the spec draws. This replaces the spec's "no icon-only button" for desktop. The link's accessible name still states the type and size.
- **The navbar is unchanged.** The spec's "OL-style navbar with About marked current" is already met by the Menu, which marks About with `aria-current="page"`. Links in the bar would break a Navbar Must.

## Decisions for you

1. **Where About content lives. Recommended: a new `about` single-file collection** (`content/about.mdx`), like Now. The body is the five paragraphs. Frontmatter holds the intro, Experience and the testimonial, checked by Zod at build time. **This adds a collection (needs your OK).** Alternative: hard-code it in the page, which breaks "all writing lives in `content/`". Shape:

   ```yaml
   intro: Web developer in Lund, building from the frontend down into the backend. # the deck and meta description, max 160
   experience: # 1 to 4 entries, shown in this order
     - title: Frontend Developer Intern — Sinolabs, Copenhagen
       when: Mar 2023 – Aug 2023 # as written on LinkedIn and the CV
       note: Built and shipped a Vue 3 web application in a startup team. # optional
     - title: Freelance Web Developer
       when: 2025 – present
       note: Client sites including Probell Nutrition.
       link: { href: /work/probell, label: Case study } # optional, internal paths only
   testimonial: # optional; leave it out and the section isn't rendered
     quote: Exact wording, with permission.
     name: Jesper Surname
     role: CEO
     company: Sinolabs
   draft: false
   ```

   `when` is free text so it can match LinkedIn and the CV exactly (spec §3.3); no date formatting to drift.

2. **CV details live in `src/lib/site.ts`** as `site.cv = { href: "/cv/stu-bolderson-cv.pdf", updated: "Nov 2026" }`. That's the spec's "single source of truth", and both About and Contact read it. The size ("PDF · 120 KB") is read from the file at build time; if the file is missing, the build fails.
3. **Keep the CV PDF out of search. Recommended: yes**, with `X-Robots-Tag: noindex` on `/cv/*` via `headers()` in `next.config.ts`. Recruiters still get it from the button.
4. **Breakpoints. Recommended: use the site's 720px where the spec says 768px**, and 1024px for the switch to the floating CV icon. Every other page switches at 720px.
5. **The spec's prose width (~65ch) = the existing reading column** (`max-w-measure`, 43.75rem), the same one posts use.
6. **Testimonial label. Recommended: "TESTIMONIAL"** in the Callout style (mono, `ink-muted`, quote icon), quote at deck size, attribution in mono as the spec asks. No contact details (spec §3.4).
7. **Now page while `now.mdx` is a draft: `notFound()`**, as posts and case studies do. You publish `now.mdx` before this reaches `main`. The Now layout reuses the post template (kicker "Now · Updated 24 Nov 2026", `h1` "Now", a fixed deck, the body, back to Index), so there's no mockup.

## Not included (conflicts with project rules)

- **Download analytics** (spec §5, optional): AGENTS.md says no analytics in v1.
- **Lighthouse accessibility ≥ 95** (spec §6): Lighthouse budgets start in plan 08. Axe runs here.

## Content I need from you

Steps 1–4 build with placeholders. Step 5 puts in the real content:

- Experience dates (as on LinkedIn), and whether the diploma line has a year.
- Jesper's surname, exact wording and his OK. Without them the testimonial is left out of the file and the page has no section.
- The CV PDF, text-selectable and under about 500 KB, saved as `public/cv/stu-bolderson-cv.pdf`, and its "Updated" month. Check it says "References available on request" and holds nothing you don't want public.
- Whether to add "Currently learning Swedish."
- `now.mdx` text (can wait until verification).

The agentic-process link in paragraph 3 points to `/blog/plans-and-an-agent`, which is published. Say if you meant a different post.

## What I need to understand

- **Single-file collections:** Content Collections reads `content/about.mdx` like the Now file and checks its frontmatter with Zod at build time. A fifth Experience entry or a typo in a key stops the build with the field named. [Content Collections: configuration](https://www.content-collections.dev/docs/configuration)
- **Files in `public/`** are served from the site root, so `public/cv/stu-bolderson-cv.pdf` is `/cv/stu-bolderson-cv.pdf`. `download` asks the browser to save it; some phones open it instead, which is fine. [Next.js: public folder](https://nextjs.org/docs/app/api-reference/file-conventions/public-folder), [MDN: download](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/a#download)
- **Reading the PDF's size at build with Cache Components:** synchronous I/O (`fs.statSync`) finishes during prerender, so the page stays static. An `await`ed read inside a component would need `"use cache"` or `Suspense`. [Next.js: caching, prerendering](https://nextjs.org/docs/app/getting-started/caching)
- **`headers()`** run before `public/` files are served, so a `/cv/:path*` rule covers the PDF. `X-Robots-Tag` is `<meta name="robots">` for files without a `<head>`. [Next.js: headers](https://nextjs.org/docs/app/api-reference/config/next-config-js/headers)
- **Icon-only links:** with no visible text, the link's accessible name comes from `aria-label` ("Download CV, PDF, 120 KB"), so screen readers and voice control ("click Download CV") still work. The icon itself is `aria-hidden`. [MDN: aria-label](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-label)
- **One link, two looks:** the end-of-page button and the floating icon are both in the HTML, and CSS shows one per width. `display: none` also removes the hidden one from the accessibility tree, so screen readers find exactly one CV link.
- **Questions you should be able to answer:**
  - Why is the About text in `content/` and not in the page, and what happens when a field is wrong?
  - Where is the CV's path defined, and what changes when you replace the PDF?
  - Why is the CV public but not indexed?
  - How does an icon-only link stay accessible, and why is there only one CV link in the accessibility tree?

## Implementation notes

Model: Sonnet. A collection that copies the Now pattern, two pages from existing components, and one grid. The judgement calls are written down here.

**Content**

- `src/lib/content/schemas.ts`: `aboutSchema`, strict. Fields:
  - `intro`: 1–160 characters.
  - `experience`: 1–4 entries of `{ title, when, note?, link? }`.
  - `link`: `{ href, label }`, where `href` starts with `/`.
  - `testimonial?`: `{ quote, name, role, company }`.
  - `draft`.
  - Export `type AboutFrontmatter`.
- `content-collections.ts`: an `about` collection like `now` (`include: "about.mdx"`, `assertSingle`). `derive.ts`: `urlFor("about")` is `/about`. `index.ts`: `getAbout()`, with the same draft rule as `getNow()`.
- `content/about.mdx`: the spec's copy, with `[TODO]` dates and no `testimonial` (no approved wording yet). `draft: false`, because e2e runs on a production build (see Risk). `content/README.md` gets an "About" section with the YAML above and the spec's content rules.

**CV**

- `src/lib/site.ts`: `cv: { href, updated }`.
- `src/lib/cv.ts` (server only): `cvFile()` returns `{ href, updated, size }`. It uses `fs.statSync(path.join(process.cwd(), "public", site.cv.href))`; a missing file throws `CV file not found: public/cv/…` and the build fails.
- `formatBytes(n)` (pure, tested) gives "120 KB" or "1.2 MB".
- **Placeholder PDF:** if Stu's isn't in place yet, the agent commits a one-page placeholder, written by a throwaway Node script with no dependency. The report says so, and step 5 replaces it.

**Components** (`src/features/about/`)

- `cv-link.tsx`: `<a href download>` with the `Button` look.
  - Export `buttonClasses` from `src/components/ui/button.tsx` rather than copying it.
  - Label "Download CV", with an `↓` that nudges 2px down on hover and `:focus-visible` (`motion-safe:` only).
  - The meta line "PDF · 120 KB · Updated Nov 2026" is linked by `aria-describedby`, so the link states type and size (spec §5).
  - A `full` prop makes it full-width (About on phones); the padding gives a tap target of 44px or more.
- `cv-float.tsx`: the desktop CV link, icon only.
  - `<a href download aria-label="Download CV, PDF, 120 KB">` around an inline SVG (an arrow into a tray, `aria-hidden`). The label is built from `cvFile()`.
  - `hidden min-[1024px]:grid`, `fixed right-8 bottom-8`, 48px square (`size-12`), `ink` background, `surface` icon, `radius-sm`. No shadow and no `radius-full` (design system Musts).
  - `accent` on hover and `:focus-visible`, with the arrow nudging 2px down (`motion-safe:` only). Uses the standard focus ring.
  - It sits in the gutter beside the reading column. At 1024px that gutter is about 160px, so it never covers the text.
- `experience.tsx`: a `<section aria-labelledby>` with a meta "EXPERIENCE" heading under an `ink` rule, and an `<ol>`.
  - Each entry: `title` (meta) and `when` (meta, `ink-muted`) on one line from 720px, with dates right-aligned; stacked below 720px.
  - `note` in `body-sm`; `link` as an accent link with `→`.
- `testimonial.tsx`: a `<figure>` with the Callout frame (`surface-raised`, `hairline`, `radius-md`).
  - A `TESTIMONIAL` label with a quote icon (`aria-hidden`).
  - `<blockquote>` at `type-deck`, then a `<figcaption>` in meta: "Name, Role, Company".
- `src/app/(pages)/about/page.tsx`: one reading column at every width. In order: header, prose, experience, testimonial, an end block, then `CvFloat`.
  - **Below 720px:** the end block stacks the full-width CV button, its meta line and "Get in touch →".
  - **720–1023px:** the end block puts the CV button and "Get in touch →" side by side.
  - **From 1024px:** the end block's CV button and meta line are `min-[1024px]:hidden`, leaving only "Get in touch →". The floating icon is the CV link.
  - Header: `ArticleHeader` with kicker "About · Lund, Sweden", `h1` "About", and the deck from `intro`.
  - Prose: `<Mdx>` in `article-flow`.
  - Metadata: `title` "About · Stu Bolderson", `description` from `intro`.
- `src/app/(pages)/contact/page.tsx`: under the direct-email line, "Or download my CV (PDF · 120 KB)" from `cvFile()`, as a plain accent link with `download`.
- `src/app/(pages)/now/page.tsx`: `getNow()`; `undefined` calls `notFound()`. `ArticleHeader` (kicker with a `<time>`, via the blog's `formatDate`), `Mdx`, then `ArticleEnd` back to Index.
- Delete `src/components/ui/placeholder-page.tsx`.

**`next.config.ts`:** `async headers()` with `{ source: "/cv/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex" }] }`.

**Tokens:** none new.

**Risks**

- **Drafts and e2e:** e2e runs against `next start`, which leaves out drafts. So `about.mdx` and `now.mdx` are `draft: false` with placeholder text during the build, and step 5 and Stu replace it. `[TODO]` text must not reach `main`; that's a Stu check.
- **Tests that use `/about`:** `e2e/layout.spec.ts` uses `/about` for the skip-link, focus-ring and scroll tests. They target the shell and should pass. If one breaks, stop and report; don't edit it.
- **The fixed icon and the page fade:** `position: fixed` is relative to the viewport only if no ancestor has a `transform`, `filter` or `contain`. If the root `<ViewTransition>` wrapper or the shell sets one, the icon will scroll with the page. The e2e check catches this. Fix it by rendering the icon outside that ancestor (for example in a portal to `body`), not by changing the shell, and report.

## Out of scope

- Download analytics, a portrait, skills grids, more than one testimonial.
- The CV on the homepage or in the Menu.
- A `/cv` HTML page or a generated PDF.
- Open Graph images and `Person` structured data: plan 08.
- The restaurant costing app: it's mentioned in the prose only (it's on the roadmap under Later).

## Steps

### 1. About collection, CV file and helpers

Add `aboutSchema`, the collection, `getAbout()`, `content/about.mdx`, the README section, `site.cv`, `src/lib/cv.ts` with `formatBytes`, and the placeholder PDF if needed. Tests:

- `schemas.test.ts`: a valid entry passes; 0 or 5 Experience entries fail; a missing `testimonial` passes, a partial one fails; a `link.href` without a leading `/` fails; an `intro` over 160 characters fails; an unknown key fails
- `cv.test.ts`: `formatBytes` (bytes, KB, MB rounding); `cvFile()` throws with the path named when the file is missing (stubbed `fs`)
- `index.test.ts`: `getAbout()` follows the draft rule

Check: typecheck, lint, unit tests, `npm run build`. Then confirm a build with the PDF renamed fails with "CV file not found". Commit: `feat(about): about collection, cv file and helpers`.

### 2. About page

Build `cv-link.tsx`, `cv-float.tsx`, `experience.tsx`, `testimonial.tsx`, export `buttonClasses`, write the page and add the `/cv/:path*` header, to the mockup. New `e2e/about.spec.ts`:

- one `h1`, "About"; the deck is the frontmatter `intro`
- Experience is an ordered list whose first entry mentions Sinolabs; the case study link goes to `/work/probell` and returns 200; the blog link in the prose returns 200
- no testimonial `<figure>` while the frontmatter has none
- the CV link has `download` and a description containing "PDF" and "KB"; its `href` returns 200 with `content-type: application/pdf` and `x-robots-tag: noindex`
- at 375px the CV link is full-width and at least 44px tall, and comes after Experience
- at every width (375, 768, 1024, 1440px) exactly one link named "Download CV…" is in the accessibility tree
- at 1024 and 1440px it's the floating icon: no visible text, accessible name "Download CV, PDF, 120 KB", at least 44px square, still in the same viewport position after scrolling to the bottom, and its box doesn't overlap the reading column
- "Get in touch →" shows at every width and goes to `/contact`
- hover and `:focus-visible` look identical on both CV links
- axe passes (the route loop already covers `/about`)

The testimonial component gets a unit render test (`testimonial.test.tsx`, as `post-list.test.tsx` does), so the "with testimonial" case is covered without a published quote. Check: typecheck, lint, unit tests, e2e and axe. Commit: `feat(about): about page with experience, testimonial slot and cv download`.

### 3. CV on Contact

Add the CV line to `/contact`. Extend `e2e/contact.spec.ts` with one test: the line's link has `download` and the same `href` as About's. Check: typecheck, lint, unit tests, e2e. Commit: `feat(contact): link the cv`.

### 4. Now page

Replace the placeholder, set `now.mdx` to `draft: false` with placeholder text, and delete `placeholder-page.tsx`. New `e2e/now.spec.ts`: one `h1`; the kicker's `<time dateTime>` equals the frontmatter `updated`; the body renders; the back link goes to `/`. Check: typecheck, lint, unit tests, e2e and axe. Commit: `feat(now): now page from mdx`.

### 5. Real content

Only once Stu has supplied it: dates, the testimonial (if approved), the PDF and its month, and the Swedish line if wanted. No code changes. Check: `npm run build`, e2e. If the testimonial is added, the e2e "no testimonial" check is now wrong: stop and ask Stu, don't edit it silently. Commit: `content(about): experience dates, testimonial and cv`. If the content isn't ready, skip the step and list it under Pending in the Result.

### 6. Screenshots against the mockup

`/about` and `/now` are already in the route loop (375, 768, 1440px). Add `/about` at 1024px (the floating icon's first width), and with each CV link focused (button at 375px, icon at 1440px). Compare with `about.html` at the same widths, list every difference, and fix only bugs in this plan's files. Save renders as `docs/designs/07-about-375.png` and `-1440.png`. Check: typecheck, lint, unit tests, e2e, axe, screenshots. Commit: `test(about): screenshots against the mockup`.

## Verification

- **Agent-run:**
  - typecheck, lint, unit tests and `npm run build` (all three pages static)
  - the build fails clearly with a missing CV or a fifth Experience entry
  - e2e and axe on `/about`, `/now` and `/contact`, including the PDF's headers
  - screenshots at 375, 768, 1024 and 1440px compared with `about.html`
- **Stu** (the spec's §6 acceptance criteria):
  - every `[TODO]` is filled or its element removed
  - Experience titles and dates match LinkedIn and the CV
  - the testimonial is Jesper's exact, approved wording, or it isn't there
  - the prose is about 200 words or fewer and every claim is one you'd defend in an interview
  - the CV downloads correctly on your phone and on desktop, and it's the current one
  - `now.mdx` is written for real

## AGENTS.md updates

Proposed. Stu edits AGENTS.md and the design system.

- **Who owns what → Content:** "MDX in the repo with typed collections for case studies, blog, Now and About." (Replaces "case studies, blog and Now", and drops "The collections tool is chosen in plan 03".)
- **Who owns what → CV:** "A PDF in `public/cv/`, committed by Stu. Path and updated date in `site.cv`. Linked from About and Contact. Not indexed (`X-Robots-Tag: noindex`)."
- **Design system → new "CV link" component:** the full `Button` look with a meta line below 1024px; from 1024px a 48px square icon fixed bottom right (`ink`, `radius-sm`, no shadow), with an `aria-label` that states type and size. Only one is ever in the accessibility tree.
- **Design system → new "Testimonial" component:** the Callout frame with a `TESTIMONIAL` label and quote icon, the quote at deck size, mono attribution, no contact details; rendered only with approved wording.

## Result

Built as planned:

- **About:** an `about` collection with the spec's prose, Experience led by Sinolabs, and a testimonial slot that renders nothing without an approved quote.
- **CV:** `site.cv` plus a build-time size check that fails the build when the PDF is missing. Below 1024px it's the full CV button; from 1024px, the floating icon. `/cv/*` is served with `noindex`.
- **Contact and Now:** a CV link on Contact, and the Now page built from MDX. `PlaceholderPage` is deleted.

**Changed from the plan, and why**

- **Real content (step 5) skipped:** none was supplied yet. The CV is a 737-byte placeholder PDF made by a throwaway script, so labels read "737 B". The Experience dates are `[TODO]`, there's no testimonial, and `now.mdx` is placeholder text published so its tests run.
- **The "missing CV fails the build" check moved from step 1 to step 2:** no page called `cvFile()` until the About page existed. Confirmed in step 2: the build stops on `/about` with `CV file not found: public/cv/stu-bolderson-cv.pdf`.
- **`ArticleHeader`'s `kicker` is now `ReactNode`** (was `string`), so the Now kicker can hold a `<time>`. Existing callers are unchanged.
- **`buttonClasses` holds only the button's look** (no display or alignment). `Button` adds `inline-flex justify-self-start` itself and renders as before. The CV link adds full width below 720px.
- **The About ending is a plain "Get in touch →" link**, not `ArticleEnd`, to match the mockup's end block.
- **The `ViewTransition` risk didn't happen:** the fixed icon stays in place while scrolling (e2e checks it at 1024 and 1440px).

**Test files changed**

- New:
  - `e2e/about.spec.ts`: header, Experience order and links, no testimonial, PDF headers, one CV link at 4 widths, full-width button at 375px, side by side at 768px, a fixed and clear icon at 1024/1440px, hover/focus parity for both links.
  - `e2e/now.spec.ts`, `src/lib/cv.test.ts`, `src/features/about/testimonial.test.tsx`.
- Extended:
  - `src/lib/content/schemas.test.ts`: `aboutSchema`.
  - `e2e/contact.spec.ts`: the CV link matches About's.
  - `e2e/screenshots.spec.ts`: About at 1024px, and both CV links focused.
- Changed:
  - `src/lib/content/index.test.ts`: added `getAbout()` cases. The production check that `getNow()` is undefined became "Now is published", because this plan publishes `now.mdx`. Leaving drafts out of production is still tested through `portfolio.mdx`.
  - `e2e/typography.spec.ts`: the meta-line check targeted the placeholder's "Coming soon", which this plan deletes. Same four assertions, now on About's kicker (also `type-meta`). The plan's Risks hadn't listed this.

**Checks run:** typecheck, lint, 255 unit tests, `npm run build` (About, Now and Contact static), e2e and axe 193 of 193 on a fresh server, 69 screenshots, and About, Now and Contact again with reduced motion (27).

**Screenshots against `about.html`** (`docs/designs/07-about-375.png`, `-1440.png`)

- Matches at 375, 768, 1024 and 1440px: header, prose, Experience (stacked below 720px, dates right from 720px), the end block, and the floating icon from 1024px.
- Expected differences:
  - No testimonial: the frontmatter has none.
  - CV size and month are real values from the placeholder file.
  - The header uses the real navbar, not the mockup's stand-in.
- At 768px "Get in touch" sits about 130px right of the CV button: the meta line under the button sets the column width. The mockup does the same, so it's left as designed.
- `→` draws long: the known mono `latin` subset issue from plan 06, not this plan's files.
- At the bottom of the page, the floating icon sits over the right end of the footer's hairline (the footer text is left, so nothing is covered). Same in the mockup.
- With reduced motion, focus and hover still turn the CV link accent; the arrow doesn't move.

**Real content, added after close-out** (`bc71ebc`)

- Stu supplied the CV (`public/cv/Stuart_Bolderson_CV.pdf`; `site.cv.href` updated), four Experience entries with dates (Novare Potential added), and the Now text (`updated: 2026-11-30`).
- Test files changed to match the new content, same assertions otherwise:
  - `e2e/about.spec.ts`: 4 Experience entries (was 3); the CV href is the new filename.
  - `e2e/now.spec.ts`: the updated date is 30 Nov 2026; the body check looks for "building a restaurant costing app".
  - `src/lib/content/index.test.ts`: the `loadMdx` check looks for the same Now heading.
- Checks: typecheck, lint, 255 unit tests, e2e and axe 193 of 193 on a fresh server.

**Decided by Stu**

- **Testimonial deferred:** waiting for Jesper's approval, so it's out of this plan. The slot stays empty and renders nothing; adding the quote later is a content change plus switching the e2e "no testimonial" check to assert the quote renders.
- **768px gap:** kept as designed.

**Pending for Stu**

- Whether to add "Currently learning Swedish."
- No `[TODO]` text reaches `main`.
- Prose about 200 words or fewer, every claim one you'd defend in an interview.
- The CV downloads correctly on your phone (desktop done).
