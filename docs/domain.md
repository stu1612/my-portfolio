# Domain: what needs adding

Use this once you have bought your domain. It lists **where** the domain goes. The step-by-step order is in [launch.md](launch.md). No secret values belong in this file.

**My domain:** not chosen yet
**Bought from:** not chosen yet

## Vercel

- [ ] Project → Domains: add the bare domain
- [ ] Project → Domains: add the `www` subdomain, redirecting to the bare domain
- [ ] DNS records: only needed if the domain was bought outside Vercel (add what Vercel shows)
- [ ] Settings → Environment Variables, Production only: `SITE_URL` = `https://` plus the domain
- [ ] Production only: `CONTACT_FROM` = `Portfolio <contact@yourdomain.com>`, with your domain (after Resend shows Verified)
- [ ] Production: check `CONTACT_TO` and `RESEND_API_KEY` are set
- [ ] Redeploy, so the new values apply

## Resend

- [ ] Domains → add the domain
- [ ] Copy each record from its Records tab into the domain's DNS (DKIM and SPF)
- [ ] Wait for **Verified**

`contact@` is only the sender name here. It does not create a mailbox you can receive mail in.

## Google Search Console

- [ ] Add the domain and add its verification record to DNS
- [ ] Submit `/sitemap.xml`

## In the repo

Nothing is needed for the site to work on the new domain: canonical links, sitemap and share cards follow `SITE_URL`. These still mention an old address or describe the old setup:

- [ ] `content/case-studies/portfolio.mdx`: `liveUrl` is `https://stu-bolderson-portfolio.vercel.app/`; change it to the domain
- [ ] `AGENTS.md`: add the custom domain under Hosting (your edit)
- [ ] CV PDF (`public/cv/`): add the portfolio address if you want it there

## Outside the repo

- [ ] LinkedIn profile link
- [ ] GitHub profile link, and the website field on the repository
- [ ] CV copies you send to employers

## Check it worked

- [ ] The domain loads over HTTPS and `www` redirects
- [ ] `/sitemap.xml` lists your domain
- [ ] A contact form message lands in your inbox, not spam, and Reply goes to the sender
- [ ] A shared link shows its card (LinkedIn Post Inspector, Slack)
