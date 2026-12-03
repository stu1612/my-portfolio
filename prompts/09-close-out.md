# 09 · Close-out

Status: built

<!-- One value only: draft → approved (Stu) → built (agent, all agent-run checks pass) → verified (Stu, human checks pass).
     The plan-gate hook reads this line: app code is blocked until it says approved. -->

**Fixed rules for this plan: only Stu sets `approved` and `verified`. The agent sets `draft` and `built`.**

## Goal

The site ships as v1. Every page meets written performance and accessibility budgets, and CI fails if a later change breaks them. The site runs on Stu's own domain, and contact mail from that domain reaches the inbox instead of spam. Stu has a short launch checklist to work through.

## Brief

Close-out: Lighthouse budgets, accessibility audit, domain, launch

Roadmap line: "09 Close-out: Lighthouse budgets, accessibility audit, domain (site + verified Resend sender; contact mail lands in spam until then), launch". There is no design reference, and the plan changes no visible UI.

Context from earlier plans:

- **Plans 00, 01, 07 and 08** each deferred Lighthouse CI to "plan 08", and the roadmap has moved it here. Plan 01 asked for font file size budgets. Plan 07 asked for Lighthouse accessibility ≥ 95. Plan 08 asked for the favicon and manifest checks.
- **Plan 00** suggested adding WebKit (Safari) to Playwright at the audit. Plan 08b moved that to this plan.
- **Plan 06** sends contact mail from `onboarding@resend.dev`, which only delivers to the Resend account's own address and lands in spam. `CONTACT_FROM` changes when the domain is verified.
- **Plan 08b** made `SITE_URL` the one place the canonical origin changes. Setting it in Vercel is all the site needs; no code changes for the domain.
- The roadmap's Later list has two visible TODOs on the Sundet case study. They are content, not code, but they would be live on launch day (see decision 5).

## Decisions for you

1. **Lighthouse tool. Recommended:** `@lhci/cli` (Lighthouse CI) as a devDependency, run in CI against the production build. It is the standard tool and AGENTS.md already names "Lighthouse CI budgets". It's a **new dependency**, so I need a yes. Alternative: the plain `lighthouse` package with a small script, which gives no assertions or median-of-runs handling.
2. **Budgets. Recommended:** measure first, then set the floors just below the measured baseline so they catch regressions without flaking. Targets I'll aim for (mobile preset, median of 3 runs): performance ≥ 0.9, accessibility ≥ 0.95 (the spec's number), best practices ≥ 0.95, SEO ≥ 0.95, plus resource limits: JS ≤ 200 KB, fonts ≤ 150 KB, total ≤ 1 MB per page (limits get fixed at the measured baseline). Failures on the four category scores **fail CI**. Resource limits only **warn**. Alternative: all warn-only, which won't stop a regression.
3. **WebKit. Recommended:** add a `webkit` Playwright project that runs the smoke and axe specs, **in CI only**. The bundled WebKit may not run on your macOS version (the config already notes that Playwright's Chromium doesn't), so locally it's opt-in with `WEBKIT=1`. Alternative: skip WebKit and rely on one manual Safari check by you.
4. **Domain and Resend. Your action; I can't do it for you.** Decide the domain name and where to register it. **Recommended:** buy it through Vercel (Hobby supports custom domains) so DNS stays in one place; Resend's verification records (SPF, DKIM) are then added in the same dashboard. A cheaper registrar works too, but then DNS sits in two places. A new domain and registrar is a new service, so I need your OK on the choice. The plan puts the exact steps in `docs/launch.md`; you do them, and nothing secret passes through me.
5. **Sundet TODOs before launch. Recommended:** you fill them in (how the demo gets its content; Lighthouse and accessibility scores) before launch. The scores can come from this plan's Lighthouse run. The plan adds an e2e check that no route renders the text "TODO" or "Placeholder", so a leftover can't reach production. Alternative: launch with the section hidden and fill it later.
6. **Production origin. Recommended:** `www` redirects to the bare domain (or the reverse, your pick), done in Vercel's domain settings. The domain goes in as `SITE_URL` in Vercel, set for Production only.
7. **Search Console and LinkedIn. Recommended:** after launch you verify the domain in Google Search Console (DNS record), submit `/sitemap.xml`, and update your LinkedIn and GitHub profile links. No analytics, per AGENTS.md.

New dependency: `@lhci/cli` (decision 1). No other new dependencies. New service: the domain registration (decision 4); Resend is already in use.

## What I need to understand

- **Lighthouse categories and what the scores mean.** Performance is a weighted mix of lab metrics (LCP, TBT, CLS). The accessibility score is a subset of axe checks, so it's narrower than your axe test. [Lighthouse scoring](https://developer.chrome.com/docs/lighthouse/performance/performance-scoring)
- **Lighthouse CI.** `lhci autorun` starts the server from `startServerCommand`, runs each URL several times, and asserts against the config. Assertions use ESLint-style `error` / `warn`, either on category scores (`categories:performance` with `minScore`) or on resource sizes (`resource-summary:script:size` with `maxNumericValue` in **bytes**). [Configuration docs](https://github.com/googlechrome/lighthouse-ci/blob/main/docs/configuration.md)
- **Lab vs field data.** A CI score is a lab run on a throttled simulated phone. It does not say what real visitors see. Be ready to say why the budget is a regression guard, not a guarantee.
- **Why the budget floors sit below the baseline.** Lighthouse has run-to-run noise on shared CI machines, so a floor at exactly today's score would fail on a good day.
- **Axe covers about a third of WCAG issues.** Automated checks can't judge focus order, meaningful alt text, or whether a screen reader reads sensibly. That's why this plan adds a manual pass for you (VoiceOver and keyboard).
- **WCAG reflow (1.4.10).** Content must work at 320 CSS px wide with no horizontal scroll and no loss of content. This is what 400% zoom on a desktop checks.
- **SPF and DKIM.** Two DNS records Resend gives you. SPF lists who may send for the domain; DKIM signs each message so receivers can verify it. That is why verified-domain mail stops landing in spam.
- **Interview questions to be able to answer:** What did you budget and why those numbers? What would you do if LCP regressed? What does your a11y testing cover, and what does it not?
- **Spike:** none. The first step is itself the measurement.

## Implementation notes

Model: Sonnet. The work is configuration and measurement with fixed targets. If a Lighthouse finding needs a real design change (not a small fix), stop and report instead of improvising; that is for Opus or a new plan.

**Lighthouse CI.**

- Add `@lhci/cli` as a devDependency and a `lighthouserc.cjs` at the repo root. Read the docs for the installed version through Context7 (`/googlechrome/lighthouse-ci`) before writing the config.
- `collect`: `startServerCommand: "npm run start -- -p 3200"` (after `npm run build`), a `url` list built from `e2e/routes.ts` so new routes join automatically, `numberOfRuns: 3`, and the default mobile settings. `CONTACT_DRY_RUN=1` is set on the server as in `playwright.config.ts`.
- `routes.ts` is TypeScript and `lighthouserc.cjs` is CommonJS. Keep the URL list in a tiny shared JSON or read it with a small script. Choose whichever needs no new dependency.
- `assert`: category scores as in decision 2, using `assertMatrix` or `assertions` as the docs show for the installed version; resource limits as `resource-summary:*` assertions at `warn`.
- `upload`: `temporary-public-storage` gives a report link in the CI log. Reports are public for a short time; the pages are public anyway. If that feels wrong, use `filesystem` and upload the folder as a CI artifact.
- New npm script `lighthouse`: `lhci autorun`. Add a `lighthouse` job to `.github/workflows/ci.yml` beside `checks`, same Node and cache setup, with Chrome from the runner image.
- Locally, run it with Chrome via `CHROME_PATH`, if the install needs it.

**Accessibility.**

- `e2e/a11y.spec.ts` keeps its WCAG tags. Add a second pass with the `best-practice` tag at `warn` level: log the results and fail only on WCAG tags. Do not weaken the existing test.
- New `e2e/reflow.spec.ts`: every route at 320 × 640 has `document.documentElement.scrollWidth <= clientWidth`.
- New `e2e/keyboard.spec.ts`: on `/`, `/about` and `/contact`, Tab from the top reaches the skip link (if the shell has one; otherwise the first interactive element), every focusable element shows a visible focus indicator (`outline-style` is not `none` and the width is at least 2px, per the design system), and the open menu traps focus and closes on Escape and returns focus to the button. Only test what the shell already does; if the shell fails one of these, stop and report.
- New `e2e/no-placeholders.spec.ts`: no route's visible text contains "TODO", "Placeholder", "Lorem" or "FIXME".
- Reduced motion: run the existing screenshots with `REDUCED_MOTION=1` once at 375 and 1440px and look at them.
- WebKit: add `{ name: "webkit", use: devices["Desktop Safari"], testMatch: /(smoke|a11y)\.spec\.ts/ }` to `playwright.config.ts`, enabled only when `CI` or `WEBKIT=1` is set. CI installs it with `npx playwright install --with-deps chromium webkit`. Check how the existing `e2e` project is selected by `npm run test:e2e` (`--project=e2e`) and add a `test:webkit` script rather than changing what `test:e2e` runs.

**Domain and launch (docs only).**

- `docs/launch.md`: the checklist in Verification below, with the exact Vercel and Resend steps in order. No code or secrets.
- `.env.example`: update the `CONTACT_FROM` and `SITE_URL` comments to say the domain is live (values stay empty).
- `site.ts` needs no change. `SITE_URL` in Vercel Production is the whole domain switch.
- The mail test after verification: the form sends from `CONTACT_FROM` (for example `Portfolio <contact@yourdomain>`) to `CONTACT_TO` (your Gmail; a verified domain can send to any address). Check the From and Reply-To headers so replying goes to the visitor, as plan 06 built it.

## Out of scope

- **Hand-written changelogs, Lab page, theme toggle, cursor-following preview, testimonials:** all on the roadmap's Later list. They stay there.
- **Analytics:** none in v1 (AGENTS.md).
- **Performance redesigns.** Small fixes for Lighthouse findings are in scope (an image `sizes`, a preload, a missing `lang`). Anything that changes the design or architecture goes to a new plan.
- **Sundet case study text.** You write it (decision 5). I only add the check that placeholders can't ship.
- **Buying the domain, DNS changes and the production deploy.** You do those; the plan documents them.
- **RSS feed:** still not on the roadmap.

## Steps

### 1. Lighthouse baseline

Add `@lhci/cli` (once approved), `lighthouserc.cjs` with **no assertions yet** (collect only) and the `lighthouse` script. Run it locally against the production build for every route. Record per-route category scores and the JS, font and total transfer sizes in a table under Result. Note the lowest value for each category and anything Lighthouse lists as failing.

Check: `npm run lighthouse` finishes and the table is in the plan. Commit: `chore(lighthouse): add lighthouse ci and record baseline`.

### 2. Fix findings and set the budgets

Fix findings that are small and in scope (see Implementation notes). Stop and report anything bigger. Then add the assertions from decision 2, with floors just below the measured baseline (never above the numbers in decision 2), and the `lighthouse` job in CI. Re-run three times to confirm the assertions don't flake.

Check: `npm run lighthouse` passes three times in a row; typecheck, lint and unit tests pass. Commit: `feat(ci): lighthouse budgets for every route`.

### 3. Accessibility audit tests

Add the reflow, keyboard and no-placeholder specs and the best-practice axe pass. Fix what they find if the fix is small; otherwise stop and report. Run the existing e2e on a fresh server, per the memory note about Mac sleep and reused servers.

Check: `npm run test:e2e` passes. The Sundet TODO check is expected to fail until you fill the text (decision 5). If it still fails then, say so in the report instead of weakening it. Commit: `test(a11y): reflow, keyboard focus and placeholder checks`.

### 4. WebKit in CI

Add the webkit project, the `test:webkit` script and the CI install step. Try it locally with `WEBKIT=1`. If the bundled WebKit can't run on this Mac, say so and rely on CI.

Check: `WEBKIT=1 npm run test:webkit` passes, or CI shows it passing on the PR. Commit: `test(e2e): webkit project for smoke and axe`.

### 5. Launch checklist

Write `docs/launch.md` and update the `.env.example` comments. Run `npm run build` once and confirm the sitemap and canonicals use `SITE_URL` when it's set, using a throwaway value in the shell only.

Check: build passes; `docs/launch.md` has no placeholders. Commit: `docs(launch): domain, resend and launch checklist`.

### 6. Audit report

Fill in the Result: the Lighthouse table before and after, what was fixed, what the audit found, any accessibility notes from the specs, and every test file added or changed. Set `Status: built` after typecheck, lint and unit tests pass.

Check: the Stop hook is satisfied. Commit: `docs(plan): 09 built`.

## Verification

- **Agent-run:** typecheck, lint, unit tests, e2e including axe, reflow, keyboard and placeholder checks, WebKit in CI, Lighthouse CI budgets, and screenshots at 375, 768 and 1440px (plus reduced motion at 375 and 1440). No design reference, so I compare against the previous plans' screenshots and list any differences.
- **Stu, before launch** (full steps in `docs/launch.md`):
  1. Fill the two Sundet TODOs. Publish `now.mdx` if it is still a draft.
  2. **Keyboard pass:** go through each page using only Tab, Shift+Tab, Enter and Escape. Can you always see where you are?
  3. **VoiceOver pass** (Cmd+F5) on `/`, a case study and `/contact`: headings, links and the form read sensibly.
  4. **Real devices:** a phone in portrait and landscape, and Safari on Mac or iPhone.
  5. **Domain:** register it, attach it to the Vercel project, add `SITE_URL`, set the `www` redirect, and confirm HTTPS.
  6. **Resend:** add the domain, add the SPF and DKIM records, wait for "Verified", then set `CONTACT_FROM` in Vercel.
  7. **Mail test:** send the contact form from the live site to your own address. It must land in the inbox, not spam, and Reply goes to the sender.
  8. **Share previews:** paste the live URL into LinkedIn's Post Inspector and a Slack message; the card shows.
  9. **Search Console:** verify the domain and submit `/sitemap.xml`.
  10. **Launch:** merge `dev` into `main` (your action), confirm the production deploy, update your LinkedIn and GitHub links.

## AGENTS.md updates

Proposed, for your approval (I never edit this file myself):

- **Who owns what → Hosting:** add "Custom domain: <your domain>" once chosen. Keep "No other host".
- **Who owns what → Contact email:** replace the test-sender wording with "Sender `CONTACT_FROM` on the verified domain."
- **Checks:** change "From plan 08: Lighthouse CI budgets pass" to "From plan 09: Lighthouse CI budgets pass (`lighthouserc.cjs`)". Add "WebKit runs the smoke and axe specs in CI."
- **Commands:** add `npm run lighthouse` and `npm run test:webkit`.

## Result

Filled at close-out: what changed from the plan and why, test files changed (if any), and checks still pending for Stu.

### Lighthouse baseline (step 1)

Local run on Stu's Mac, production build, mobile preset, Chrome, median of 3 runs. Transfer sizes in KB. Accessibility, best practices and SEO are 1.00 on every route except `/about` SEO.

| Route | Perf (median / min) | LCP ms | TBT ms | A11y | SEO | JS | Font | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `/` | **0.79** / 0.74 | 3653 | 433 | 1 | 1 | 148 | 108 | 346 |
| `/about` | 0.93 / 0.87 | 831 | 301 | 1 | **0.92** | 154 | 108 | 285 |
| `/blog` | 0.95 / 0.93 | 784 | 265 | 1 | 1 | 154 | 108 | 289 |
| `/blog/plans-and-an-agent` | 0.95 / 0.93 | 823 | 264 | 1 | 1 | 154 | 108 | 285 |
| `/blog/content-that-fails-the-build` | 0.96 / 0.92 | 806 | 233 | 1 | 1 | 154 | 108 | 284 |
| `/now` | 0.93 / 0.91 | 801 | 325 | 1 | 1 | 154 | 108 | 285 |
| `/contact` | 0.94 / 0.87 | 789 | 288 | 1 | 1 | 166 | 108 | 296 |
| `/work/probell` | 0.98 / 0.97 | 875 | 176 | 1 | 1 | 154 | 108 | 307 |
| `/work/sundet` | 0.94 / 0.92 | 948 | 281 | 1 | 1 | 154 | 108 | 322 |
| `/work/portfolio` | 0.95 / 0.89 | 2745 | 219 | 1 | 1 | 154 | 108 | 307 |

Lowest values: performance 0.79 (`/`), SEO 0.92 (`/about`). Resource sizes are well inside the decision 2 limits (JS ≤ 200, fonts ≤ 150, total ≤ 1000 KB). CLS is 0 everywhere.

Findings to look at in step 2:

- **`/`:** below the 0.9 target. LCP 3.7 s and TBT 433 ms; Lighthouse flags `lcp-discovery-insight` and `network-dependency-tree-insight`.
- **`/work/portfolio`:** LCP 2.7 s with the same `lcp-discovery-insight`, though the score is 0.95.
- **`/about`:** SEO 0.92 from `link-text` (a link with non-descriptive text).
- **TBT** is 180–430 ms across the site (JS 148–166 KB). Not a failure on its own.

### Budgets (step 2)

LCP image priority on the homepage preview and case study cover, the `/about` link text, the budgets in `lighthouserc.cjs` and the `lighthouse` CI job. `/` and `/work/portfolio` have lower performance floors as known gaps.

Three local runs in a row passed on 2026-12-03 (`/` 0.89, 0.89, 0.92; every other route 0.95 or higher). Two earlier runs failed on performance (`/` 0.70, `/about` 0.88) on a recently restarted, busy Mac; the swings were mostly in TBT. The budgets were not changed. CI has not run the job yet.

### Lighthouse after (last of the three passing runs)

Same setup as the baseline. Accessibility, best practices and SEO are 1.00 on every route; CLS is 0.

| Route | Perf before → after | LCP ms | TBT ms | JS | Font | Total |
| --- | --- | --- | --- | --- | --- | --- |
| `/` | 0.79 → 0.92 | 3216 | 137 | 148 | 108 | 346 |
| `/about` | 0.93 → 0.99 | 790 | 123 | 154 | 108 | 285 |
| `/blog` | 0.95 → 0.98 | 803 | 175 | 154 | 108 | 289 |
| `/blog/plans-and-an-agent` | 0.95 → 0.99 | 792 | 145 | 154 | 108 | 285 |
| `/blog/content-that-fails-the-build` | 0.96 → 0.99 | 785 | 148 | 154 | 108 | 284 |
| `/now` | 0.93 → 0.99 | 784 | 139 | 154 | 108 | 285 |
| `/contact` | 0.94 → 0.99 | 791 | 137 | 166 | 108 | 296 |
| `/work/probell` | 0.98 → 0.99 | 806 | 134 | 154 | 108 | 307 |
| `/work/sundet` | 0.94 → 0.99 | 801 | 144 | 154 | 108 | 322 |
| `/work/portfolio` | 0.95 → 0.97 | 2152 | 161 | 154 | 108 | 307 |

Not all of the performance change is from the fixes: TBT depends on how busy the Mac is, and it was quieter for these runs. LCP on `/` (3.2 s) is still the weakest number.

### Accessibility audit

- Axe WCAG checks, reflow at 320px, focus rings on `/`, `/about` and `/contact`, and the menu focus trap all pass.
- Axe best practices (warn only): `landmark-unique` on the three case studies. Not fixed.
- Placeholder check **fails** on `/work/sundet` and `/work/portfolio`: both have two real TODOs. The plan only knew about Sundet's. The test was left failing on purpose.

### Changes from the plan

- The placeholder check matches `TODO` and `FIXME` in capitals only, so the real phrase "a todo app" passes.
- The CI WebKit step runs even when the Chrome tests fail.
- WebKit cannot be installed on this Mac (Playwright does not support it on macOS 12), so it is **unproven until CI runs it**.
- The Lighthouse reports are saved as a CI artifact (`filesystem`), not uploaded to public storage.

### Test files added or changed

- Added: `e2e/reflow.spec.ts`, `e2e/keyboard.spec.ts`, `e2e/no-placeholders.spec.ts`.
- `e2e/a11y.spec.ts`: added the warn-only best-practice pass; existing tests unchanged.
- `e2e/about.spec.ts`: the blog link is now found by its new name, "written up the process".
- Config: `playwright.config.ts` (WebKit project), `lighthouserc.cjs` (budgets).

### Pending

- Agent: screenshots, including reduced motion (close-out). CI results for `lighthouse` and WebKit (on the PR).
- Stu: the four TODOs and the checklist in `docs/launch.md`.

### After the build

At Stu's request the four TODOs were removed: Portfolio now states the measured scores, Sundet claims nothing new, and the missing details are on the roadmap. This replaces the failing placeholder check and the TODO items listed above.

### Close-out checks (2026-12-03)

- **E2E and axe:** 268 passed. After the one-sentence correction to the Portfolio Outcome, the case study, placeholder and axe specs were rerun: 50 passed.
- **Lighthouse budgets:** pass. Accessibility, best practices and SEO are 1.00 on every route. Performance 0.89 to 1.00: `/` 0.93 (floor 0.80), `/work/portfolio` 0.89 (floor 0.85), every other route 0.97 or higher (floor 0.90). Resource sizes within limits.
- **Screenshots:** 75 with motion and 75 with reduced motion, all captured. A sample of eight was reviewed by eye and showed no broken layout. There is no design reference, and earlier plans' screenshots were not kept, so **no before-and-after comparison was made**. The Portfolio screenshot predates the sentence correction.
- **Seen in the screenshots, not changed:** the next-project link to the Portfolio case study is titled "Self-initiated", because it shows the `client` field. The contact page lists the CV as 6 KB, which is small for a CV: open the file and confirm it is the final one.
- **Not yet run:** the CI `lighthouse` job and WebKit (both first run on the PR).

### Checks pending for Stu

Follow `docs/launch.md`: keyboard pass, VoiceOver pass, real devices, domain, Resend, merge to `main`, mail test, share previews, Search Console. Also read both case study Outcome sections, and check the CV file.
