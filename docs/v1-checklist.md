# v1 final checklist

Work from top to bottom. When it is done, v1 is closed and iteration 2 can start.

## 1. Open the pull request

- [ ] `git push -u origin feat/09-close-out`
- [ ] `gh pr create --base dev`
- [ ] The `checks` CI job passes, including WebKit (its first ever run)
- [ ] The `lighthouse` CI job passes (also its first run). If either job fails, bring the log to Claude before merging

## 2. Read and check

- [ ] Open `public/cv/Stuart_Bolderson_CV.pdf`. It is only 6 KB: confirm it is your final CV
- [ ] Read the Outcome section of the Portfolio case study
- [ ] Read the Outcome section of the Sundet case study
- [ ] Check the Now page is current
- [ ] Keyboard only (Tab, Shift+Tab, Enter, Escape): you can always see where you are, on every page
- [ ] VoiceOver (Cmd+F5) on `/`, a case study and `/contact`
- [ ] A phone, portrait and landscape
- [ ] Safari, on Mac or iPhone

## 3. Close plan 09

- [ ] Set `Status: verified` in `prompts/09-close-out.md`
- [ ] Tick 09 in `ROADMAP.md`
- [ ] Commit both on the feature branch and push
- [ ] Merge the PR into `dev`, then `git switch dev && git pull`

## 4. Domain and launch

- [ ] Buy the domain
- [ ] Work through [domain.md](domain.md) (what needs the domain)
- [ ] Follow [launch.md](launch.md) from section 3 (the order, including merging `dev` into `main`)
- [ ] The contact form's mail lands in your inbox, not spam

## 5. Tidy up

- [ ] Update `AGENTS.md`: custom domain, verified sender, Lighthouse and WebKit checks, the `lighthouse` and `test:webkit` commands (proposed wording is under "AGENTS.md updates" in plan 09)
- [ ] Delete merged branches you no longer want, including `fix/publish-portfolio`

## Known issues to carry into iteration 2

Decide for each: do it, or drop it. None blocks launch.

- [ ] The "next project" link to the Portfolio case study is titled "Self-initiated"
- [ ] Homepage is the slowest to show its main content (about 3.2 s on a simulated phone)
- [ ] `/` and `/work/portfolio` have lower performance budgets than other pages; raise them once improved
- [ ] Advisory accessibility warning `landmark-unique` on the three case studies
- [ ] Case study gaps: how the Sundet demo gets its content and its scores; Portfolio shipped milestones and manual accessibility results
- [ ] Some tests expect exact page text, so editing content can break them
- [ ] Learn how the tests work (planned for after launch)

## Start iteration 2

- [ ] Review the Later list in `ROADMAP.md` and choose what comes next
- [ ] Run `/start`
