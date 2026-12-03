# Roadmap

Current intent only: one line per plan, no implementation detail. Details belong in each plan, written when it is built. Stu owns this file; the agent may propose changes but never edits it. Replace lines when plans change; history lives in `prompts/`.

## M1 · Foundation — shippable: an empty but deployed site

- [✅] 00 Setup: tooling, tokens, test runners, hooks, commands, deploy to Vercel
- [✅] 01 Typography and fonts: Archivo + IBM Plex Mono wired to the type scale
- [✅] 02 Layout shell: navbar with live metadata line, footer, route-based themes, page transitions

## M2 · Content — shippable: a real portfolio

- [✅] 03 Content pipeline: one MDX system with typed collections for case studies, blog and Now
- [✅] 04 Project index: dark gradient stage, rows, title fade, preview images, mobile behaviour
- [✅] 05 Case study template
- [✅] 05b Blog list and post template
- [✅] 06 Contact form: validation, spam protection, Resend

## M3 · Launch — shippable: v1

- [✅] 07 About, Now and CV download (Sinolabs experience and reference prominent)
- [✅] 08 SEO audit gardening, updated content data for SEO, upload favicons - CLEANUP before seo is implemented
- [✅] 08b SEO audit
- [ ] 09 Close-out: Lighthouse budgets, accessibility audit, domain (site + verified Resend sender; contact mail lands in spam until then), launch

## Later

- [ ] Case study gaps (removed TODOs): Sundet, how the demo gets its content, and its Lighthouse and accessibility scores; Portfolio, live URL, shipped milestones and manual accessibility checks
- Sinolabs testimonial on About, once Jacob approves the wording (content change, plus the e2e "no testimonial" check flips)
- Probell testimonial from Gazmend
- Hand-written project changelogs
- Lab page for CSS experiments
- Theme toggle for reading pages
- Cursor-following preview image
