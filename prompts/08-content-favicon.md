# 08 · Content and favicon

Status: built

<!-- One value only: draft → approved (Stu) → built (agent, all agent-run checks pass) → verified (Stu, human checks pass).
     The plan-gate hook reads this line: app code is blocked until it says approved. -->

**Fixed rules for this plan: only Stu sets `approved` and `verified`. The agent sets `draft` and `built`.**

## Goal

The site shows Stu's gradient "S" in every browser tab, on an iOS home screen and in the web manifest. The browser toolbar colour matches each page's theme. The pending content edits (case study copy, the portfolio preview image, the roadmap) are committed through a reviewed PR, so plan 08b's SEO work starts from final content.

## Brief

Stu, verbatim: "I have also uploaded new favicon images to the project. within src. i have also attached a brief for you to check. We will finish this now before completing seo audit." And: "i will create a new branch … We can stay on the said branch, finish anything before completing the seo".

Roadmap line: "08 SEO audit gardening, favicon integration".

- **Favicon brief:** `docs/designs/08-favicon/favicon-brief.md`, kept as supplied. The design, a gradient "S" (Archivo 900, glow-1 → glow-3 on stage-base), is signed off, and the files are final: use them as they are and never regenerate or re-colour them.
- **Files, uncommitted on `dev`** (the branch picks them up): `src/app/favicon.ico` (16 + 32 px, replacing the default), `src/app/icon.svg` (1.1 KB, outlined path), `src/app/apple-touch-icon.png` (180 px), `public/icons/icon-192.png` and `public/icons/icon-512.png`.
- **Content, uncommitted on `dev`:** Stu's edits to `content/case-studies/{portfolio,probell,sundet}.mdx` (including the agent's spelling and wording pass on `portfolio.mdx` and Sundet's summary cut to 147 characters), `public/previews/portfolio.jpg` (2304 × 1296, 16:9), and `ROADMAP.md` (the 08 and 08b split, and new Later items).

## Decisions for you

**Decided with Stu, 2026-12-01:** both decisions approved as recommended. Jacob is the correct name.

1. **Favicon brief vs Next.js.** The brief is written for a generic `public/` setup. Next's App Router does part of it for us, and a few lines clash with AGENTS.md or with Chrome's checks. **Recommended:** follow the brief's intent with these changes. The icon files themselves don't change.
   - **Next file conventions, not hand-written `<link>` tags.** `src/app/favicon.ico`, `src/app/icon.svg` and `src/app/apple-icon.png` (renamed from `apple-touch-icon.png`) make Next add the `<link>` tags once, site-wide, with a content hash in each URL. That covers brief §3 (markup once, no extras) and §5.3 (cache busting) without renaming files by hand. `/favicon.ico` is still served from the root. Alternative: the brief's `public/` plus hand-written tags, which loses the hashes and duplicates what Next generates.
   - **`icon-192.png` and `icon-512.png` stay in `public/icons/`** (moved there by Stu). Only the manifest references them, and Next only serves `app/` files whose names match a convention.
   - **The manifest is `src/app/manifest.ts`** (typed `MetadataRoute.Manifest`, served at `/manifest.webmanifest` and auto-linked), not a hand-written `site.webmanifest`.
   - **Manifest `purpose`:** two entries per icon, one `"any"` and one `"maskable"`. Chrome warns on the combined `"any maskable"`, which would fail the brief's own "no manifest warnings" check.
   - **Manifest `name`:** "Stu Bolderson · Full-stack developer", `short_name` "Stu". It matches the title format in plan 08b, not the brief's "Stu — Web Developer".
   - **Colours from tokens.** `theme_color`, `background_color` and the `theme-color` meta read `stage-base` and `surface` through `parseTokenThemes` (AGENTS.md: no raw hex outside `tokens.css`). The SVG keeps its own hex values, because it's a final asset that is never edited.
   - **`theme-color` by route.** stage-base on the dark homepage, and the light `surface` on every other page, through a `viewport` export in each route-group layout. Safari tints its toolbar with this colour, so a single dark value would put a dark bar over the light reading pages. Alternative: the brief's single dark value everywhere.
   - **No custom cache headers.** The hashed URLs make long caching safe on Vercel's defaults. The manifest PNGs aren't hashed, so they keep the default revalidation.
2. **Jesper → Jacob.** The roadmap now names Jacob for the Sinolabs testimonial. **Approved:** update the guidance comments in `content/about.mdx` and the example in `content/README.md`. Leave the test fixtures ("Jesper Example") as they are: they're made-up names and don't need to match. Also leave plan 07 and `docs/designs/07-about/` as they are, because they're history and a brief kept as supplied.

No new npm dependencies or services.

## What I need to understand

- **App icon file conventions.** `favicon.ico`, `icon.*` and `apple-icon.*` in `app/` are turned into `<link>` tags by Next, with `type`, `sizes` and a hashed `href` read from the file. Other image files in `app/` aren't served at all. [Next.js: favicon, icon and apple-icon](https://nextjs.org/docs/app/api-reference/file-conventions/metadata/app-icons)
- **`manifest.ts`.** It returns a typed object that Next serves as `/manifest.webmanifest` and links in `<head>`. [Next.js: manifest](https://nextjs.org/docs/app/api-reference/file-conventions/metadata/manifest)
- **`viewport` and `themeColor`.** `theme-color` lives in the `viewport` export, not in `metadata`. A layout's `viewport` applies to every page below it, which is why each route group can set its own. [Next.js: generateViewport](https://nextjs.org/docs/app/api-reference/functions/generate-viewport)
- **Maskable icons.** Android crops a maskable icon to a circle or squircle, so the artwork must sit inside a central safe zone. That's why the 192 and 512 icons have extra padding. [web.dev: maskable icons](https://web.dev/articles/maskable-icon)
- **Interview questions to be able to answer:** Why does a site still need `/favicon.ico` when browsers support SVG icons? Why does Next add a hash to the icon URLs? What's the difference between an `apple-touch-icon` and a manifest icon?

## Implementation notes

Model: Sonnet. Mostly mechanical, but checking the generated `<head>` and the ICO-vs-SVG behaviour needs judgement.

**Branch.** `feat/08-content-favicon`, cut from `dev` with the uncommitted files in the working tree. `git switch -c` carries them across.

**Icons.** Leave `src/app/favicon.ico` and `src/app/icon.svg` as they are. Rename `src/app/apple-touch-icon.png` to `src/app/apple-icon.png` with `mv` (it is untracked). The 192 and 512 PNGs stay in `public/icons/`.

**Theme colours.** `src/features/seo/theme-color.ts` exports `themeColors(css) → { dark, light }` (stage-base and the light `surface`) using `parseTokenThemes` from `src/styles/tokens.ts`, plus `themeColorsFromTokens()`, which reads `src/styles/tokens.css` at build time. It has a unit test against the real tokens file. Plan 08b's OG cards reuse the same folder.

**Manifest** (`src/app/manifest.ts`): `name`, `short_name`, `display: "browser"`, `theme_color` and `background_color` = dark stage-base, and `icons`: each of `/icons/icon-192.png` and `/icons/icon-512.png` listed twice (`purpose: "any"` and `purpose: "maskable"`), with `type` and `sizes`.

**Viewport.** Add `export const viewport: Viewport = { themeColor: … }` to `src/app/(home)/layout.tsx` (dark) and `src/app/(pages)/layout.tsx` (light).

**ICO vs SVG.** Check the generated `<head>`. If Chrome's tab shows the ICO rather than the SVG (brief §3), add `metadata.icons` in the root layout to order them as the brief says, and record it in the Result.

**Apple icon corners.** The PNGs have an alpha channel. If the corners of `apple-icon.png` turn out transparent (black or white corners on iOS), stop and tell Stu rather than re-export it (brief: files are final).

## Out of scope

- **Everything SEO:** titles, canonical, sitemap, robots, OG images and structured data are plan 08b.
- **The Sundet TODOs:** on the roadmap's Later list.
- **Regenerating or re-colouring icons:** the files are final (brief §5.5).
- **Lighthouse favicon and manifest checks (brief §6):** plan 09's Lighthouse CI.

## Steps

### 1. Content and assets

Make the Jesper → Jacob change (decision 2). Commit Stu's content work as it stands: the three case study files, `content/about.mdx` and `content/README.md` if changed, `public/previews/portfolio.jpg`, `ROADMAP.md` and `docs/designs/08-favicon/`. Don't edit Stu's copy beyond decision 2.

Check: `npm run build` passes (the content schemas validate every file), and unit tests and e2e pass. Commit: `docs(content): case study copy, portfolio preview and roadmap`.

### 2. Favicon, manifest and theme colour

Follow the Implementation notes and decision 1. Add `e2e/favicon.spec.ts`:

- `/favicon.ico`, the `icon.svg` URL, the `apple-icon` URL, `/icons/icon-192.png`, `/icons/icon-512.png` and `/manifest.webmanifest` all return 200 with the right content type.
- On `/` and one light route, `<head>` has exactly one `rel="icon"` SVG link, at most one ICO link, one `apple-touch-icon` and one `manifest`, and no `mask-icon` or `msapplication-*`.
- The manifest has `display: "browser"`, both sizes listed as `any` and as `maskable`, and colours equal to the token values.
- `theme-color` is stage-base on `/` and surface on `/about`.

Take a screenshot of a Chrome tab showing the icon for the report.

Check: unit tests, build and e2e pass, and `package.json` is unchanged. Commit: `feat(favicon): app icons, manifest and theme colour`.

## Verification

- **Agent-run:** typecheck, lint, unit tests, and e2e (including `favicon.spec.ts`) plus axe, on a fresh server. A Chrome tab screenshot showing the icon. Screenshots at 375, 768 and 1440px, checked for no visual change to any page.
- **Stu:**
  - The gradient "S" shows in Chrome, Firefox and Safari tabs, in light and dark browser themes.
  - On iOS, "Add to Home Screen" shows the icon with no white or black corners.
  - DevTools › Application › Manifest shows both icons with no warnings.
  - Safari's toolbar is dark on `/` and light on the reading pages.

## AGENTS.md updates

- **Platform:** add "Icons use Next's file conventions in `src/app/` (`favicon.ico`, `icon.svg`, `apple-icon.png`); manifest icons live in `public/icons/` and the manifest is `src/app/manifest.ts`. `theme-color` is set per route group from tokens."

## Result

Built as planned in two steps (`d66c37e` content, `d40d9fe` favicon). No new dependencies, and `package.json` is unchanged.

**Changes from the plan, and why**

- **Two existing tests followed the content (approved by Stu during the build).** Step 1's e2e check failed on Stu's content edits, not on code. The Probell header test expected the old summary and stack order. The Sundet "no live site link" test had lost its subject, because Sundet now has a `liveUrl` and no published case study is left without one. The Probell strings were updated, and the no-liveUrl check moved to a component unit test, so it no longer depends on content.
- **No override needed for icon order.** Next already outputs the ICO (`sizes="32x32"`) before the SVG, which is the order brief §3 asks for, so `metadata.icons` wasn't added.
- **Apple icon corners checked.** The top-left pixel of `apple-icon.png`, `icon-192.png` and `icon-512.png` is opaque `#15131a`. No re-export needed.
- **No real Chrome tab screenshot.** Headless Chrome has no tab bar. Instead, `test-results/favicon/tab-preview.png` renders the SVG and ICO at 16, 32 and 64 px in mock light and dark tabs. The S is legible at 16 px on both. The real-tab check stays with Stu.

**Test files changed**

- `e2e/case-study.spec.ts`: the Probell summary and stack strings were updated, and the "no live site link without a liveUrl" test was removed (moved to a unit test).
- `src/features/case-study/case-study-header.test.tsx`: new. No link without `liveUrl`, and a link with it.
- `src/features/seo/theme-color.test.ts`: new. Token mapping, reading the real file, and the error when a token is missing.
- `e2e/favicon.spec.ts`: new. Icon and manifest responses, links appearing once on `/` and `/about`, the manifest's shape and colours, and `theme-color` per route.

**Checks run at close-out:** typecheck, lint, 260 unit tests, and 197 e2e tests including axe, all on a fresh server: all pass. Screenshots: 69 at 375, 768 and 1440px (plus menu and reduced-motion variants): all pass.

**Screenshot differences.** The layout is unchanged against plan 05's case study reference and the homepage. These differences come only from content:

- `/work/sundet` now shows LIVE SITE ↗, and its kicker is long: "CASE STUDY · SELF-INITIATED (BUILT FOR A LOCAL CLUB IN SKÅNE) · 2026".
- **Finding:** the "Next project" link at the end of `/work/probell` shows Sundet's `client` as its title, "Self-initiated (built for a local club in Skåne) →". Plan 08b's titles also use `client`, so the browser tab and search result would read "Self-initiated (built for a local club in Skåne) · Stu Bolderson". Suggested fix (content, for Stu): `client: Sundet Basketball`. "Self-initiated" is already in `role`.
- Sundet's two TODO lines are visible (known, on the roadmap's Later list).
- `probell.jpg` is still 2.04:1, so the 16:9 frame crops its right edge (known, from the earlier image review).

**Lighthouse CI:** not run. AGENTS.md says "from plan 08", but no Lighthouse CI is set up yet. The roadmap now puts the budgets in plan 09.

**Pending for Stu**

- The gradient "S" in Chrome, Firefox and Safari tabs, in light and dark browser themes.
- iOS "Add to Home Screen": no white or black corners.
- DevTools › Application › Manifest: both icons, no warnings.
- Safari's toolbar is dark on `/` and light on the reading pages.
- Decide on Sundet's `client` value before plan 08b (see the finding above).
