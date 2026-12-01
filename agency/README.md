# Dawn of Talos agency desk

The project manager is the entry point for editorial work, whether a person asks for a post in chat or the daily GitHub Action is due. The generator reads the project-manager, copywriter, QA, and SEO briefs in `roles/` and calls them in order. These are separate role passes using the configured OpenAI model, not separate deployed services or people. The developer briefs are invoked for major changes, not routine posts. The weekly security workflow runs independently.

## Editorial handoff

1. **Project manager:** Check the schedule, archive, requested angle, and primary sources. Give the copywriter a specific brief or return `NO_POST` if no substantive angle is verifiable.
2. **Copywriter and art director:** Research, draft, link useful glossary/tool pages, and select a relevant image. The generator makes the final local news-image assignment using the topic selector.
3. **QA editor:** Check source support, factual attribution, dates, minimum length, readability, links, metadata, image relevance, and duplication. Return actionable revisions or `PASS`.
4. **SEO editor:** Improve the accurate title, description, headings, and contextual links without adding claims or keyword stuffing. The QA editor checks this final version again.
5. **Project manager:** Publish only after all checks and the site build pass. The scheduled workflow commits approved Markdown to `main`; Vercel deploys that commit. A failure or `NO_POST` produces no article.

Run `npm run generate -- --dry-run` for the schedule or `npm run generate -- --type news` for one section. A chat request can specify the type and topic; the PM uses the same handoff instructions and the user's latest direction. The roles do not automatically know a chat prompt when running later in GitHub Actions: put durable policy in `AGENTS.md` or a role brief.

## Change handoff

The PM assigns large page or product changes to the front-end or back-end/server role, then sends the result through QA and SEO/accessibility checks. Routine content does not need developer passes. The security role can request an urgent developer fix when a current advisory affects a dependency or configuration used here.

## Weekly security check

`.github/workflows/weekly-security.yml` runs a dependency audit every Tuesday at 09:23 UTC and supports manual dispatch. It uses `scripts/weeklySecurity.mjs` to identify high and critical advisories from npm's current advisory feed, write a GitHub job summary, and send a plain-text Resend alert to `andrea.castle@gmail.com` only if such findings exist. It does not send a weekly “all clear” email. The workflow does not auto-upgrade, auto-deploy, or send a test message. GitHub Actions can delay scheduled runs; monitor the Actions tab.

Configure `RESEND_API_KEY` as a GitHub Actions secret and `RESEND_FROM_EMAIL` as an Actions variable using a verified Resend sending domain. Both are needed for alerts. The address `andrea.castle@gmail.com` is authorized by the site owner for security alerts only. The Resend account connected to ChatGPT is not automatically available to GitHub Actions. Enable GitHub Dependabot alerts and security updates for the repository as another route to identify advisories. Critical security news outside npm advisories still requires a human or prompted security-agent review against primary vendor advisories before any site-impact claim is made.
