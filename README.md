# Dawn of Talos

Dawn of Talos is a Next.js publication for clear AI news, glossary entries, tool guides, and tutorials. Markdown in `content/` is the source of truth; there is no CMS or content database. The production target is Vercel as a Next.js app. There is no PHP or HostGator deployment path.

## Content and publishing

| Folder | Section | Scheduled cadence |
| --- | --- | --- |
| `content/news/` | News | One post each UTC day |
| `content/glossary/` | Glossary | One entry each UTC week, beginning Monday |
| `content/tools/` | Tools | One guide each UTC month, from the first |
| `content/tutorial/` | Tutorials | One tutorial each UTC month, from the fifteenth |
| `content/pages/` | Site pages | Edited manually |

Each editorial file has front matter including `type`, `published_at`, and `status`. Generated posts use `status: published`. Change a file to `status: draft` and deploy the change to withhold it from article routes, section archives, search, tags, RSS, and the sitemap. Omitting `status` also defaults to published. The date shown to readers comes from `published_at`.

News posts use original topic illustrations from `public/assets/images/news/`. The generator assigns an image based on the story and avoids repeating the same image in nearby posts where a relevant variant exists. These illustrations are conceptual, not photos of the reported event.

The [GitHub Actions generator](.github/workflows/daily-generate.yml) runs every day at 08:17 UTC, researches each due section, validates the build, and commits new Markdown to `main`. An existing published entry in a period satisfies that section's cadence; a draft does not. The generator may skip a period if it cannot produce a distinct, well-sourced post. [GitHub schedules](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule) can be delayed, so the next daily run checks due periods again. GitHub may disable scheduled workflows in a public repository after 60 days without activity; check the Actions tab if posts stop appearing. This is intentionally a GitHub workflow: Vercel functions cannot persist new Markdown into the Git repository.

```bash
cp .env.example .env.local
npm run generate -- --dry-run
npm run generate -- --type glossary
npm run test:generation
```

Set `OPENAI_API_KEY` as a **GitHub Actions repository secret** for scheduled generation. `OPENAI_CONTENT_MODEL` is an optional Actions variable. Keep these credentials out of the Vercel project unless a future runtime feature needs them. The workflow needs permission to push to `main`; if branch protection blocks its bot commit, permit the workflow's GitHub Actions identity or change the publishing workflow to use reviewed pull requests.

## Local development

Use Node.js 22 and npm. The repository pins Vercel's Node major version through `package.json`.

```bash
npm ci
npm run dev
```

The development server runs at `http://localhost:7777`. Run `npm run lint`, `npm run typecheck`, and `npm run build` before shipping. `npm run start` serves a production build locally. Put local Brevo credentials in the ignored `.env.local` file only when testing the newsletter.

## Vercel deployment

1. Import `yuniverselabs/dawnoftalos` into a Vercel project. Use the repository root, the Next.js framework preset, `main` as the Production Branch, and the repository's default `npm run build`. Do not set a static Output Directory or enable static export.
2. Set `NEXT_PUBLIC_SITE_URL` to the final production origin, such as `https://dawnoftalos.com`, in the **Production** environment. Set `NEXT_PUBLIC_CONTACT_EMAIL` there too. Keep `SITE_INDEXING_ENABLED=false` during acceptance testing. Add the production domain in Vercel and update DNS when the project is ready to serve traffic; only then set `SITE_INDEXING_ENABLED=true` and redeploy.
3. Set `BREVO_API_KEY`, `BREVO_LIST_ID`, `BREVO_TEMPLATE_ID`, and `BREVO_REDIRECTION_URL` as **Production** environment variables. The redirect must be an HTTPS URL on the final site, such as `https://dawnoftalos.com/newsletter/confirmed/`. These server-side names must not use `NEXT_PUBLIC_`. See [Brevo setup](brevo/README.md).
4. Allow Vercel's Git integration to deploy pushes to `main`. Pull requests can get Preview deployments; the app marks previews `noindex` and serves a disallow-all `robots.txt` there. Do not set the production site URL to a preview domain.
5. After the first deployment, check `/`, `/about/`, `/news/`, `/glossary/`, `/tools/`, `/tutorial/`, `/search/`, `/robots.txt`, `/sitemap.xml`, and `/feed.xml`. Test the signup with a fresh email alias and confirm that a generated commit triggers a new deployment.

The newsletter uses a Next.js POST route at `/api/subscribe/` and Brevo double opt-in. It validates consent, origin, a honeypot, and request size. Add a Vercel Firewall rate-limit rule for that path if your plan supports it. The private Observatory uses a persistent Redis store when configured; see [Observatory setup](OBSERVATORY.md). Images use Next.js image optimization on Vercel.

For project setup and runtime details, see Vercel's [Git deployment](https://vercel.com/docs/git), [environment variables](https://vercel.com/docs/environment-variables), and [Node.js version](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions) documentation.

## Launch checklist

- [x] Replace the legacy PHP runtime with the Next.js application and Vercel route handlers.
- [x] Build News, Glossary, Tools, and Tutorial collections from Markdown with drafts excluded everywhere.
- [x] Add the multi-type scheduled generator, agency review passes, image selection, editorial release gate, and weekly security review.
- [x] Build the private Next.js Observatory with Upstash persistence, password sessions, CSRF checks, rate limiting, location details, independent table pagination, suspicious-path review, and application-level IP blocking.
- [x] Pass lint, type checking, generation, image, Observatory, editorial, dependency-security, and production-build checks.
- [ ] Review the complete migration diff, commit it, and push the production branch to GitHub.
- [ ] Import the repository into Vercel and confirm a Preview deployment before assigning the production domain.
- [ ] Add the Vercel, Brevo, Upstash, and Observatory Production environment variables listed in `.env.example`. Vercel-injected `KV_REST_API_URL` and writable `KV_REST_API_TOKEN` are accepted directly.
- [ ] Add `OPENAI_API_KEY` and `RESEND_API_KEY` as GitHub Actions secrets, `OPENAI_CONTENT_MODEL` and `RESEND_FROM_EMAIL` as Actions variables, and confirm Actions can push to `main`.
- [ ] Run the generation workflow manually once and confirm that its commit triggers a Vercel deployment.
- [ ] Test Observatory login, traffic capture, pagination, self-block prevention, block/unblock behavior, and Vercel Firewall rules on the production deployment.
- [ ] Complete the real-browser accessibility and newsletter double-opt-in checks.
- [ ] Connect `dawnoftalos.com` in Vercel, then make the final Namecheap DNS change after preview acceptance.
- [ ] After the custom domain and HTTPS work, set `SITE_INDEXING_ENABLED=true`, redeploy, and verify the production robots response permits indexing.
- [ ] After DNS and HTTPS settle, submit the sitemap in Google Search Console and begin monitoring indexing and Core Web Vitals.

## Editorial and advertising

Editorial rules and scheduling instructions are in [AGENTS.md](AGENTS.md). Dormant ad reservations are documented in [ADS_READINESS.md](ADS_READINESS.md); they load no ad code until activated.

The site targets WCAG 2.2 A and AA. The current code review and browser checks still needed are recorded in [ACCESSIBILITY_AUDIT.md](ACCESSIBILITY_AUDIT.md).

The [agency desk](agency/README.md) defines the project manager, copywriter and art director, QA, SEO, front-end, back-end/server, and weekly security roles. The daily generator calls the first four as separate passes before publishing. The weekly security workflow uses current npm and GitHub-reviewed advisories and sends actionable high or critical findings to the owner through Resend when its GitHub Actions secret and verified sender variable are configured. The front-end and back-end roles are for larger changes only.

The generator and daily publishing workflow enforce a 400-word minimum for published News posts and Tutorials. The published archive has been rewritten and source-checked against that standard; short entries are never padded merely to meet a number. Eleven unsourced generic News stubs remain drafts and are excluded from search results and the sitemap.

Run `npm run audit:editorial` to audit published News and Tutorial entries. The `--strict` option fails on short or unsourced entries, missing or oversized SEO metadata, title/H1 mismatches, and headings ending in periods. The daily GitHub workflow uses this strict audit as a publication gate.
