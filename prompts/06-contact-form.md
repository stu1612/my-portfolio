# 06 · Contact form

Status: verified

<!-- One value only: draft → approved (Stu) → built (agent, all agent-run checks pass) → verified (Stu, human checks pass).
     The plan-gate hook reads this line: app code is blocked until it says approved. -->

**Fixed rules for this plan: only Stu sets `approved` and `verified`. The agent sets `draft` and `built`.**

## Goal

A recruiter on `/contact` writes their name, email and a message and presses Send. Mistakes are explained next to the field before anything is sent, and again by the server if JavaScript is off. A valid message arrives in Stu's inbox through Resend with the sender as Reply-To, and the page confirms it. Bots that fill the hidden field or submit instantly get a fake success and send nothing.

## Brief

06 Contact form: validation, spam protection, Resend

Context:

- **AGENTS.md** already owns this: "Contact email: Resend, called from a server action. Validation with Zod, shared by client and server. Added in plan 06." Zod 4 is installed (plan 03).
- **Design system:** "form fields" are under "Not yet designed", so this plan proposes options. Musts that apply: WCAG AA (UI boundaries 3:1), identical hover and `:focus-visible`, the 2px `accent` focus ring, and "colour never carries meaning alone (form states pair colour with text and an icon)".
- `/contact` is a placeholder today. `site.email` and the Menu's CONTACT group already show the email address.

Design options (open in a browser; the email field shows its error state, and the panels under the dashed line show the form after sending):

- `docs/designs/06-contact/a.html`, `b.html`, `c.html`, with `contact.css`

## Decisions for you

1. **Form design. Recommended: A, framed fields.**
   - **A: framed fields** (`a.html`). The page header from the blog list (kicker, `h1`, deck) in the reading column, then the form in the same column. Labels in `meta` above each field. Fields are `surface-raised` with a 1px `ink-muted` border and `radius-md`. A submit button in `ink` with a mono `SEND MESSAGE →` label turns `accent` on hover and focus. It reads as part of the same site and is the most obviously a form.
   - **B: a letter** (`b.html`). No boxes: each field is a line under an `ink` rule, typed text at deck size, ruled lines in the message, and a large `Send →` like the case study ending. The most editorial, but weaker as an affordance, and the ruled textarea is fiddly to keep aligned when text wraps or zooms.
   - **C: split** (`c.html`). At the wide measure from 1024px: header and direct details (email, LinkedIn and GitHub, location) on the left under `ink` rules, A's form on the right. It repeats what the Menu already shows and adds a layout used nowhere else.
   - **All options:** errors show under the field in `error` with a warning icon and words. After sending, the form is replaced by a framed panel: `✓ MESSAGE SENT` (`success`) with a thank-you line and `SEND ANOTHER`, or `⚠ NOT SENT` (`error`) with the address to email instead. Under the form: "Or email boldersonstu@gmail.com directly."
   - **Found while mocking:** `hairline` field borders are 1.32:1 against the page, which fails the 3:1 Must for UI boundaries. Fields use `ink-muted` (6.0:1); callouts and code frames keep `hairline` because they aren't controls.
2. **Fields. Recommended: name, email, message, nothing else.**
   - Name: 1 to 100 characters, no line breaks (it goes in the email subject).
   - Email: a valid address, at most 254 characters.
   - Message: 20 to 5,000 characters. The hint "At least 20 characters" shows under it.
   - Alternative: a topic choice (Job, Freelance, Other). It adds a control without changing what you'd do with the message.
3. **Calling Resend. Recommended: `fetch` to Resend's REST API, no new dependency.** One `POST https://api.resend.com/emails` with a bearer key, about 30 lines, tested with a stubbed `fetch`. It follows plan 03's choice to avoid dependencies we don't need. Alternative: the official `resend` SDK pinned at `6.38.1` (the newest release over two weeks old; it adds `postal-mime` and `standardwebhooks`). Either way the server action is the only caller.
4. **Sender address. Recommended: `onboarding@resend.dev` until the domain exists (plan 08).** Resend's test sender only delivers to the email address of the Resend account itself, which is exactly the recipient here. So make the account with the inbox you want messages in. Plan 08 verifies the domain and changes one environment variable (`CONTACT_FROM`), no code.
5. **Spam protection. Recommended: a honeypot field and a minimum fill time, with no new service.**
   - **Honeypot:** a `website` field, hidden from people and screen readers, that bots tend to fill.
   - **Minimum time:** the browser records when the form was first shown; a submission under 3 seconds is treated as a bot. The page is prerendered, so the time is set in the browser, not at render. Without JavaScript there is no time, and only the honeypot applies.
   - **Caught spam** gets the same success panel and sends nothing, so bots learn nothing.
   - **Not included:** Cloudflare Turnstile (a new service, and a third-party script on the page) and rate limiting (needs a shared store such as Upstash, another service; memory doesn't persist across Vercel functions). Seam: one `isSpam()` check in the action. Resend's free tier (100 a day) caps the damage meanwhile.
6. **Works without JavaScript. Recommended: yes.** The `<form>` posts to the server action either way. With JavaScript, fields are checked on blur and on submit with the same Zod schema, and nothing is sent until they pass. Without it, the server's errors render in the same places.
7. **Testing without sending email. Recommended: a `CONTACT_DRY_RUN=1` switch** that Playwright sets on the server it starts. With it, the action validates and checks for spam, then returns success without calling Resend. Unit tests cover the Resend request with a stubbed `fetch`. You send one real message yourself as the final check.
8. **Environment.** `RESEND_API_KEY` (secret), `CONTACT_TO` (your inbox) and `CONTACT_FROM` (defaults to `Portfolio <onboarding@resend.dev>`), in `.env.local` and in Vercel. A new `.env.example` lists the names only. `.gitignore` ignores `.env*`, so it gets a `!.env.example` line.

## What I need to understand

- **Server actions and `useActionState`:** the form's `action` is a server function. React posts the form data to it and gives back its return value as state, plus a `pending` flag. Without JavaScript it's an ordinary form POST. [Next.js: Forms](https://nextjs.org/docs/app/guides/forms), [React: useActionState](https://react.dev/reference/react/useActionState)
- **React resets the form after an action.** In React 19, uncontrolled fields are cleared once a form action finishes. To keep a visitor's text after a server error, the action returns the submitted values and the fields use them as `defaultValue`.
- **Shared validation:** one Zod schema in `src/features/contact/schema.ts` runs in the browser (fast feedback) and again in the action (the only check that counts, since anyone can POST to it). It imports `zod/mini`, the same package with a smaller browser bundle.
- **Resend's REST API:** `POST /emails` with `from`, `to`, `subject`, `text` and `reply_to`. It answers `200` with `{ id }`, or an error status with `{ name, message }`. [Resend: send email](https://resend.com/docs/api-reference/emails/send-email)
- **Questions you should be able to answer:**
  - Why validate twice, and which check actually protects you?
  - Why does a bot get "Message sent" instead of an error?
  - How would you add rate limiting, and why isn't an in-memory counter enough on Vercel?
  - Why can the test sender only email you, and what changes when the domain is verified?

## Implementation notes

Model: Sonnet. A typical form with a server action and one HTTP call. The judgement calls (focus handling, keeping values, progressive enhancement) are written down here.

**Files**

- `src/features/contact/schema.ts` (pure, `zod/mini`):
  - `contactSchema`: `name` (trimmed, 1–100, no `\r` or `\n`), `email` (`z.email()`, ≤ 254), `message` (trimmed, 20–5,000). Messages written for people: "Enter your name.", "Enter an email address like name@example.com.", "Write at least 20 characters." and so on.
  - `type ContactInput`, and `fieldErrors(result)` turning a failed parse into `{ name?: string; email?: string; message?: string }` (first message per field).
- `src/features/contact/spam.ts` (pure): `isSpam({ website, startedAt }, now)`. True if `website` is non-empty, or `startedAt` is a number less than 3,000ms before `now`. A missing or malformed `startedAt` is not spam (no JavaScript).
- `src/features/contact/email.ts` (pure): `toEmail(input, { to, from })` returns `{ from, to, subject: "Portfolio: message from <name>", text, reply_to: email }`. Plain text only, so nothing the visitor types becomes HTML.
- `src/lib/resend.ts` (server only): `sendEmail(email, { apiKey, fetch })`. POST with `Authorization: Bearer`, JSON body, `{ ok: true } | { ok: false, reason }`. Never logs the key, the message or addresses; on failure it logs the Resend error `name` and the status only. It lives in `src/lib/` because plan 07 or later may send other mail; if that's building ahead, it moves into the feature.
- `src/features/contact/action.ts` (`"use server"`): `sendContact(prev, formData)`. It reads the fields, runs `isSpam` (spam: success, nothing sent), then `contactSchema` (errors plus the values back), then sends unless `CONTACT_DRY_RUN === "1"`. It returns `ContactState`: `{ status: "idle" | "invalid" | "sent" | "failed"; errors?; values?; name?; email?; dryRun? }`. A missing `RESEND_API_KEY` or `CONTACT_TO` gives `failed`, and logs which name is missing (not the value).
- `src/components/ui/field.tsx`: `Field` (label, control, hint, error), with `TextInput` and `TextArea` styles from Decision 1. It wires `id`, `aria-describedby` (hint and error) and `aria-invalid`. The error line is `body-sm` in `error`, with the warning icon (`aria-hidden`) and the words. Generic, so it's in `ui/`.
- `src/components/ui/button.tsx`: the submit button. `ink` block, `type-meta` label, `radius-sm`, `accent` on hover and `:focus-visible`, arrow nudge with `motion-safe:` only.
- `src/features/contact/contact-form.tsx` (`"use client"`):
  - `useActionState(sendContact, { status: "idle" })`.
  - Client checks: on blur (once a field has been touched) and on submit; a failed submit calls `preventDefault()` and focuses the first invalid field.
  - `startedAt` is a hidden input set in an effect on mount.
  - `pending`: the button reads "Sending…" and ignores repeat clicks (`aria-disabled`, not `disabled`, so focus stays).
  - `sent`: the form is replaced by the success panel (`role="status"`), and focus moves to it. `SEND ANOTHER` brings back an empty form.
  - `failed`: the error panel (`role="alert"`) shows above the button, and the fields keep their values.
- `src/app/(pages)/contact/page.tsx`: replaces the placeholder. `ArticleHeader` (kicker "Contact · Lund, Sweden", `h1` "Let's talk", deck), then `ContactForm`, then the direct email line. The deck and the panel copy are placeholders for Stu.
- `.env.example` (names only), `.gitignore` (`!.env.example`), and `playwright.config.ts` (`webServer.env: { CONTACT_DRY_RUN: "1" }`).

**Tokens:** none new. Fields use `ink-muted`, `surface-raised`, `radius-md` and `error`; the success label uses `success`. A test in `tokens.test.ts` asserts `ink-muted` on `surface` and `surface-raised` is at least 3:1 in the light theme (it already passes 4.5:1, but this states why fields use it).

**Fallbacks**

- If `zod/mini` can't express a rule the full API can, the schema imports `zod` and the plan reports the size of `/contact`'s browser JavaScript before and after.
- If Resend's API rejects `reply_to` in the REST body as written in the docs, check the current API reference before changing it, and report.

**Risk:** a locally reused server (`reuseExistingServer`) that Playwright didn't start won't have `CONTACT_DRY_RUN`, so with a real key in `.env.local`, e2e would send real messages to your inbox. The e2e spec checks dry-run mode first (the action echoes `dryRun: true` in its state) and fails fast if it's off.

## Out of scope

- Turnstile, rate limiting and any other spam service (seam: `isSpam()` in the action).
- A confirmation email to the visitor. It would also need a verified domain.
- Storing messages anywhere but the email.
- The domain and its Resend verification (plan 08 changes `CONTACT_FROM`).
- An HTML email template or React Email.
- About, Now and CV (plan 07).

## Steps

### 1. Schema, spam check and email builder

Write `schema.ts`, `spam.ts` and `email.ts`, test-first, in `src/features/contact/*.test.ts`:

- schema: a valid input passes (trimmed); each field's empty, too-short and too-long cases fail with its message; a name with a line break fails; a malformed email fails
- `fieldErrors` returns the first message per field
- `isSpam`: website filled; 2,999ms and 3,000ms; `startedAt` missing, empty or not a number (not spam)
- `toEmail`: subject, `reply_to`, and a text body with the name, email and message

Check: typecheck, lint, unit tests. Commit: `feat(contact): shared schema, spam check and email builder`.

### 2. Resend call and the server action

Write `src/lib/resend.ts` and `action.ts`, plus `.env.example`, the `.gitignore` line and the Playwright env. Tests with a stubbed `fetch` and `process.env`:

- `sendEmail` posts the right URL, headers and JSON; a non-2xx answer gives `{ ok: false }`; a thrown `fetch` gives `{ ok: false }`; nothing logged contains the key or the message
- the action: invalid input gives `invalid` with errors and the values; spam gives `sent` and no `fetch`; dry run gives `sent` and no `fetch`; a Resend failure gives `failed`; a missing key gives `failed`

Check: typecheck, lint, unit tests, `npm run build`. Commit: `feat(contact): send messages through resend from a server action`.

### 3. Fields, button and the contact page

Write `field.tsx`, `button.tsx`, `contact-form.tsx` and the page, to the chosen mockup. New `e2e/contact.spec.ts`:

- the page has one `h1`; each field has a label; the honeypot is not focusable and not in the accessibility tree
- leaving the email field with "maja@" shows its error with the icon, and sets `aria-invalid` and `aria-describedby`
- submitting an empty form shows three errors, sends nothing, and focuses the name field
- a valid message shows the success panel with the name, and focus moves to it; `SEND ANOTHER` brings back an empty form
- filling the honeypot still shows success (dry run)
- with JavaScript off (`javaScriptEnabled: false`), an invalid submit shows the server's errors with the typed values kept, and a valid one shows success
- field borders are at least 3:1 against the page (computed colours)
- hover and `:focus-visible` look identical on the button
- axe passes, including with errors showing

Check: typecheck, lint, unit tests, e2e and axe. Commit: `feat(contact): contact form page`.

### 4. Screenshots against the mockup

Add screenshot cases for `/contact` with errors showing and after sending, at 375, 768 and 1440px (the route loop already covers the empty form). Compare with the chosen mockup rendered at the same widths, list every difference, and fix only bugs in this plan's files. Save the chosen mockup's renders as `docs/designs/06-contact-375.png` and `-1440.png`, and delete the other two options. Check: typecheck, lint, unit tests, e2e, axe, screenshots. Commit: `test(contact): screenshots against the mockup`.

## Verification

- **Agent-run:**
  - typecheck, lint, unit tests and `npm run build`
  - e2e and axe on `/contact`, with JavaScript on and off
  - screenshots at 375, 768 and 1440px (empty, errors, sent), compared with the chosen mockup
- **Stu:**
  - create the Resend account with your inbox address, then add `RESEND_API_KEY` and `CONTACT_TO` to `.env.local` and to Vercel (Preview and Production)
  - on a Vercel preview deploy, send yourself one real message: does it arrive, and does Reply go to the sender's address?
  - fill the form on your phone: are the errors clear, and does the keyboard show `@` for the email field?
  - rewrite the deck and the panel copy (the "two working days" line is a placeholder, not a promise I can make for you)

## AGENTS.md updates

Proposed. Stu edits AGENTS.md and the design system.

- **Design system → new "Form fields" section** (and remove "form fields" from "Not yet designed"): the chosen design from Decision 1; field borders use `ink-muted`, never `hairline` (3:1 for UI boundaries); errors under the field with icon and words; result panels in a frame with a labelled icon.
- **Who owns what → Contact email** (replaces "Added in plan 06"): "Resend's REST API, called with `fetch` from the contact server action (no SDK). Sender `CONTACT_FROM`; the test sender `onboarding@resend.dev` until the domain is verified."
- **Rules:** "Never log form contents, email addresses or secrets. Log error names and status codes only."
- **Checks:** "e2e runs with `CONTACT_DRY_RUN=1`: no real email is sent in tests."

## Result

Built as planned: design A, name, email and message, Resend through `fetch` (no SDK), test sender by default, honeypot plus a 3-second minimum, works without JavaScript, `CONTACT_DRY_RUN` for e2e.

**Changed from the plan, and why**

- **Build order (Stu's request):** the form UI and an action with an unwired send came first; Resend was wired after Stu reviewed the approach. The email builder moved from step 1 to the Resend step so all Resend work landed together.
- **Two extra files:** `submit.ts` holds the action's logic (spam, validation, dry run, delivery) as a plain function, so it is tested without Next or `process.env`; `action.ts` is a thin `"use server"` wrapper. `deliver.ts` reads the settings and calls Resend, so missing-setting cases are tested with a plain object.
- **Resend timeout:** the call gives up after 10 seconds, so a slow Resend can't leave a visitor on "Sending…".
- **Logging:** Resend's error messages can contain addresses (the test-sender rule names the account address), so only the HTTP status and the error `name` are logged, and a name that isn't a plain identifier is dropped.
- **The action passes the three settings by name**, not all of `process.env` (also needed for the types).
- **Field text uses `text-body`** (18px), found in the screenshot comparison.
- **Form to panel cross-fades:** the action runs in a transition, so the root `<ViewTransition default="page-fade">` fades the page for 200ms (opacity only, instant under reduced motion). Kept, as it follows the motion rules.
- **E2E investigation:** intermittent hangs during the build were the Mac sleeping mid-run (matched to `pmset` sleep times), not the code. Long runs use `caffeinate -i`.

**Test files changed**

- New: `src/features/contact/schema.test.ts`, `spam.test.ts`, `submit.test.ts`, `email.test.ts`, `deliver.test.ts`, `src/lib/resend.test.ts`, `e2e/contact.spec.ts`.
- `src/styles/tokens.test.ts`: `ink-muted` is at least 3:1 on `surface` and `surface-raised` (field borders).
- `e2e/screenshots.spec.ts`: `/contact` with errors and after sending, at 375, 768 and 1440px.
- `playwright.config.ts`: `webServer.env: { CONTACT_DRY_RUN: "1" }`.

**Checks run:** typecheck, lint, 230 unit tests, `npm run build` (`/contact` stays static), e2e and axe 173 of 173 on a fresh server, 66 screenshots.

**Screenshots against design A** (`docs/designs/06-contact-375.png`, `-1440.png`)

- Fixed: field text was 16px, not body size; field height followed.
- Mockup artifact: fields, panels and the button are rounded in the app (`radius-md`, `radius-sm`) and square in the mockup, which can't read the radius tokens from raw `tokens.css`.
- Not this plan's files: the `→` in the button renders long because the mono font loads only the `latin` subset (the site's `←` back links do the same); the header's menu icon and spacing differ from the mockup's stand-in.

**Found, not fixed (outside this plan)**

- Not-found pages (`/blog/nope`, `/work/nope`) show a duplicate `<meta name="robots">` from the second visit to a long-running server. Fresh servers, as in CI, pass.
- The case study "long code line scrolls" test failed once in a parallel run and passed 10 of 10 alone.

**Pending for Stu**

- Add `RESEND_API_KEY` and `CONTACT_TO` in Vercel (Preview and Production).
- Send one real message (locally with `npm run dev`, then on a preview deploy): it arrives, and Reply goes to the sender.
- On your phone: are the errors clear, and does the keyboard show `@` for the email field?
- Rewrite the deck and the panel copy ("usually within two working days" is a placeholder).
