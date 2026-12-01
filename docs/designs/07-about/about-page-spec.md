# About Page — Content & Layout Spec

> Stu's spec for plan 07, kept here as supplied. Where it conflicts with AGENTS.md or the design system, `prompts/07-about-now-cv.md` records what was decided.
> Status: **Draft v1** — placeholders marked `[TODO]` must be filled before build sign-off.

---

## 1. Purpose

The About page answers one question for a hiring manager in under a minute:
**"How does this person work, and can I trust them with real code?"**

It does this by focusing on _how I work and what I'm learning_, not a CV history. Past experience appears only as (a) one line explaining my working style and (b) a short, scannable Experience block. The full history lives in the downloadable CV.

### Positioning (must stay true in every line)

- Web developer working frontend → backend, not frontend-only.
- Builds agentically: writes specs, plans and guardrails; reviews, tests and signs off on every change.
- Learns the code properly: studies and tests the concepts a project needs **before** the build goes deep.
- Real-world grounding: operations / hospitality background, still works in a kitchen.
- Tone: plain, confident, understated. No hype words ("passionate", "rockstar", "obsessed").

---

## 2. Page Structure (top → bottom)

| #   | Section       | Content type                    | Notes                                    |
| --- | ------------- | ------------------------------- | ---------------------------------------- |
| 1   | Page header   | Heading + one-line intro        | Sets context instantly                   |
| 2   | About copy    | 5 short paragraphs (MDX prose)  | Core of the page, ~180 words             |
| 3   | Experience    | 3-line structured block         | Mono metadata styling                    |
| 4   | Testimonial   | 1 quote (optional)              | Only with real, permission-given wording |
| 5   | CV download   | Primary CTA button              | Downloads PDF                            |
| 6   | Contact nudge | One line + link to contact form | Secondary CTA                            |

---

## 3. Content

### 3.1 Page header

```
About
Web developer in Lund, building from the frontend down into the backend.
```

### 3.2 About copy (MDX)

```mdx
I'm Stu, a web developer based in Lund, building for the web from the
frontend down into the backend.

I came to code after years in hospitality, operations and data work, and
it shows in how I build: plan properly, ship something that works, and
care about the person on the other end of it.

These days I work agentically. I write the specs, the plans and the
guardrails. AI agents do much of the building, and I review, test and sign
off on every change. This site was built that way — I've written up the
process [here](/blog/[TODO-agentic-blueprint-post]).

But I don't let the tools do my learning for me. Before a project gets
going, I map out the code and concepts it will need, then study and test
them myself before the setup goes too far. My current project, a costing
tool for small restaurants, is built that way on purpose. It's a hands-on
deep dive into the backend, not a fully agentic build. The idea grew out of
years of watching good kitchens lose money on spreadsheets.

When I'm not coding, I'm usually behind a pizza oven at Cucco Osteria.
```

**Content rules**

- Every claim must be defensible in an interview (e.g. be able to explain any part of this codebase line by line).
- The blog link must point to a real post before launch. If the post isn't written, remove the link — don't ship a dead one.
- Optional line if applicable: language skills (e.g. "Currently learning Swedish."). `[TODO: decide]`

### 3.3 Experience block

```
Experience

Frontend Developer Intern — Sinolabs, Copenhagen        [TODO: dates]
Built and shipped a Vue 3 web application in a startup team.

Freelance Web Developer                                  [TODO: dates]–present
Client sites including Probell Nutrition → case study

Full Stack Diploma — Code Institute                      [TODO: year]
First Class Honours
```

**Rules**

- Max 3–4 entries. Detail belongs in the CV.
- Titles and dates must match LinkedIn and the CV exactly.
- "Probell Nutrition → case study" links to the Probell project page.
- No hospitality roles here — the one line in the prose covers it.

### 3.4 Testimonial (optional)

```
"[TODO: exact wording from Jesper]"
— Jesper [TODO: surname], CEO, Sinolabs
```

**Rules**

- Only ship with real wording and explicit permission. Never ghost-write it.
- One quote only. If none is available at launch, omit the section entirely (no empty placeholder in production).
- No reference contact details on the page. "References available on request" goes on the CV.

### 3.5 CV download

```
[ Download CV (PDF) ]
Updated [TODO: Month Year]
```

### 3.6 Contact nudge

```
Want to talk? → Get in touch   (links to /contact)
```

---

## 4. Layout

### 4.1 General

- **Theme:** light (text-heavy page, per design decisions — the dark gradient theme is reserved for the homepage/index).
- **Navigation:** shared OL-style top navbar with "About" marked as current (`aria-current="page"`).
- **Reading width:** prose column max ~65ch for comfortable line length.
- **Typography:**
  - Archivo — headings and body prose.
  - IBM Plex Mono — metadata only: experience dates/roles, "Updated" label on CV, testimonial attribution.
- **No animation libraries.** Any motion is CSS-only and respects `prefers-reduced-motion`.

### 4.2 Desktop (≥ 1024px)

```
┌──────────────────────────────────────────────────────────────┐
│  OL-style navbar                                    [About]  │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│  About                                                       │
│  Web developer in Lund, building from the frontend…          │
│                                                              │
│  ┌──────────────────────────────┐   ┌─────────────────────┐  │
│  │ About copy (prose, ~65ch)    │   │ Sticky aside        │  │
│  │                              │   │                     │  │
│  │ ¶ intro                      │   │ [ Download CV ]     │  │
│  │ ¶ background                 │   │ Updated Nov 2026    │  │
│  │ ¶ agentic workflow           │   │                     │  │
│  │ ¶ learning approach          │   │ Get in touch →      │  │
│  │ ¶ kitchen                    │   │                     │  │
│  └──────────────────────────────┘   └─────────────────────┘  │
│                                                              │
│  Experience (mono metadata)                                  │
│  ─────────────────────────────────────────────               │
│  Role — Company                               dates          │
│  Role — Company                               dates          │
│  Diploma — Institution                        year           │
│                                                              │
│  "Testimonial quote…"                                        │
│  — Name, Role, Company                                       │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```

- Two-column grid for the prose + aside (e.g. `grid-template-columns: minmax(0, 65ch) 16rem`).
- Aside is `position: sticky` so the CV button stays visible while reading.
- Experience and testimonial span the content width below the prose.

### 4.3 Mobile (< 768px)

```
┌────────────────────────┐
│ navbar                 │
├────────────────────────┤
│ About                  │
│ One-line intro         │
│                        │
│ About copy (prose)     │
│                        │
│ Experience             │
│ Role — Company         │
│ dates                  │
│ …                      │
│                        │
│ "Testimonial"          │
│                        │
│ [ Download CV ]  ←full │
│ Updated Nov 2026  width│
│                        │
│ Get in touch →         │
└────────────────────────┘
```

- Single column; aside collapses to the bottom.
- CV button full-width, min tap target 44×44px.
- Experience dates move under the role (stacked) instead of right-aligned.

### 4.4 Tablet (768–1023px)

- Single column like mobile, but CV button and contact link sit side by side at the end.

---

## 5. CV Download — Implementation

- **File:** static PDF at `/public/cv/stu-[TODO-surname]-cv.pdf`. Descriptive filename so it's recognisable in a recruiter's downloads folder.
- **Markup:** a real link, not a JS handler:
  ```html
  <a href="/cv/stu-[surname]-cv.pdf" download>
    Download CV <span class="meta">(PDF, [size] KB)</span>
  </a>
  ```
- **Single source of truth:** path, filename and "Updated" date defined once (e.g. a `site.config.ts` constant) and reused on the About page, homepage and contact page.
- **Accessibility:** link text states the file type and size; visible focus state; no icon-only button.
- **Quality bar:** PDF is text-selectable (ATS-readable), not an image export. Keep under ~500 KB.
- **CV content rules:** matches the About page and LinkedIn (titles, dates); includes "References available on request".
- **Optional:** track downloads with privacy-friendly analytics (no cookie banner needed). `[TODO: decide]`

---

## 6. Acceptance Criteria

- [ ] All `[TODO]` placeholders resolved or the related element removed.
- [ ] Prose ≤ ~200 words; reads in under a minute.
- [ ] Experience titles/dates match CV and LinkedIn.
- [ ] Testimonial is real and approved — or section omitted.
- [ ] Blog link resolves to a published post — or link removed.
- [ ] CV link downloads the correct, current PDF on desktop and mobile.
- [ ] Light theme, Archivo/IBM Plex Mono used per rules above.
- [ ] Responsive at 375px, 768px, 1024px, 1440px.
- [ ] Keyboard navigable; visible focus states; `aria-current` on nav item.
- [ ] Lighthouse accessibility ≥ 95.
- [ ] No third-party animation libraries; `prefers-reduced-motion` respected.
