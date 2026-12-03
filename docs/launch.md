# Launch checklist

Work through these in order. "Your domain" means the bare domain you choose. No secret values belong in this file or in the repo.

## 1. Before you merge

- [ ] Fill the TODOs in `content/case-studies/sundet.mdx` (how the demo gets its content; Lighthouse and accessibility results).
- [ ] Fill the TODOs in `content/case-studies/portfolio.mdx` (live URL and shipped milestones; Lighthouse and accessibility results). The scores are in `prompts/09-close-out.md` under Result.
- [ ] Check `content/now.mdx` is current and has `draft: false`.
- [ ] Run `npm run test:e2e`. The placeholder checks must now pass.
- [ ] On the PR to `dev`, both CI jobs pass: `checks` (including WebKit) and `lighthouse`.

## 2. Manual accessibility and device pass

- [ ] Keyboard: every page using only Tab, Shift+Tab, Enter and Escape. You can always see where you are.
- [ ] VoiceOver (Cmd+F5) on `/`, a case study and `/contact`: headings, links and the form read sensibly.
- [ ] A phone, in portrait and landscape.
- [ ] Safari on a Mac or iPhone.

## 3. Domain (Vercel)

- [ ] Buy the domain in the Vercel dashboard (Domains), so DNS stays in one place. If you buy it elsewhere, follow the DNS instructions Vercel shows when you add it.
- [ ] Open the project, go to Domains, and add both your domain and its `www` subdomain.
- [ ] Set `www` to redirect to the bare domain (or the reverse, and use that one as `SITE_URL`).
- [ ] In Settings → Environment Variables, add `SITE_URL` for **Production only**: `https://` followed by your domain, with no trailing path.
- [ ] Confirm the domain loads over HTTPS and `www` redirects.

## 4. Email (Resend)

- [ ] In Resend, go to Domains and add your domain.
- [ ] Copy every record on the domain's Records tab (DKIM and SPF) into Vercel DNS, exactly as shown. Vercel adds the domain to record names itself, so enter only the part before it (for example `send`).
- [ ] Wait until Resend shows **Verified**.
- [ ] In Vercel, set `CONTACT_FROM` for Production, in the form `Portfolio <contact@yourdomain.com>`, using your own domain.
- [ ] Check `CONTACT_TO` (the inbox you read) and `RESEND_API_KEY` are set for Production.

## 5. Launch

- [ ] Merge `dev` into `main`.
- [ ] Confirm the production deploy succeeds. Variables only apply to new deployments, so if you changed any after it, redeploy.
- [ ] Open `/sitemap.xml` and view the source of `/about`: the URLs and the canonical link use your domain.

## 6. After launch

- [ ] Mail test: send the contact form from the live site with an address you own. It lands in the inbox, not spam, shows your domain as sender, and Reply goes to the address you typed.
- [ ] Share previews: paste the live URL into LinkedIn's Post Inspector and a Slack message. The card shows.
- [ ] Google Search Console: add your domain, verify it with the DNS record, and submit `/sitemap.xml`.
- [ ] Update the portfolio link on LinkedIn and GitHub.
