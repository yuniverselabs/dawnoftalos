<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Editorial rules

- Write for informed non-specialists in clear American English. Define technical terms on first use.
- Distinguish verified facts, attributed claims, and analysis. Never invent announcements, metrics, quotations, consensus, or urgency.
- Check time-sensitive claims against current primary sources. Cite direct pages and synthesize them in original language.
- Scan the archive before drafting. New work needs a distinct angle, opening, and conclusion.
- Avoid hype, fear-based framing, generic roundups, AI disclaimers, and filler. Publish nothing when there is no substantive original post.
- Preserve accurate titles, excerpts, dates, types, statuses, SEO fields, and source lists in front matter.
- News articles and tutorials must have at least 400 substantive words in the body. News should explain the verified development, what remains uncertain, why it matters, and practical implications. Tutorials should include prerequisites, numbered steps, a realistic example, a result check, and relevant privacy, safety, cost, or limitation notes. Do not add filler to meet the count. Prioritize original value and direct primary sources over keyword repetition; no SEO tactic can guarantee a first-page ranking.
- Write news for average readers who want an easy way to stay current with AI. Make each post useful to someone just learning the subject while giving readers already familiar with AI enough specific context to understand what changed.
- Keep coverage balanced across OpenAI, Anthropic, Google, other developers, public institutions, and independent research. Include U.S. and international developments rather than letting any one company dominate.
- Look for consequential laws and policy, scientific uses of AI and superintelligence research, security incidents, AI-assisted cybersecurity, ethics, and effects on families and parents. Explain practical everyday uses and concrete precautions when relevant.
- Write specific, engaging headlines that accurately convey the news and give readers a reason to open the story. Avoid clickbait and unsupported claims.
- Do not end headings or headlines with periods. Keep headings specific and readable without sentence-ending punctuation.
- Pair news posts with appropriately licensed or original images. Keep image choices relevant to the story and record the source or license when adding new third-party assets.
- Select news artwork by the article's real subject. Use the original topic illustrations in `public/assets/images/news/`; reserve `robotics.jpg` for physical robotics coverage. Avoid generic toy or delivery robots for model, policy, security, search, family, and other unrelated stories. Vary images across nearby posts when the subject allows it.
- Link the first useful mention of a defined concept to its glossary entry and named products to a relevant tool guide in news, tools, and tutorials. Keep links contextual and avoid repeating the same destination in one article.
- Give every published news, glossary, tutorial, and tool entry descriptive tags. Add at least one `topic-*` tag to each tool guide and tutorial so topic filters include it; keep glossary titles term-first so alphabetical navigation remains useful.

# Scheduled publishing and deployment

- Markdown files in `content/news/`, `content/glossary/`, `content/tools/`, and `content/tutorial/` are the source of truth for the four post types. Do not generate posts into `public/` or a Vercel function's temporary filesystem.
- The daily GitHub Actions workflow runs at 08:17 UTC. It attempts one news post each day, one glossary entry each UTC week beginning Monday, one tool guide each month from the first, and one tutorial each month from the fifteenth. A missed run is checked again on the next daily run. An already published post in the current period satisfies that section's cadence.
- Run `npm run generate -- --dry-run` to inspect what is due, or `npm run generate -- --type news|glossary|tools|tutorial` for one section. Generation may return `NO_POST` when research cannot support a substantive, distinct article; never publish filler just to meet a schedule.
- Generated files include `status: published` by default. To withhold an entry, change its front matter to `status: draft` and deploy that commit. Drafts are excluded from collection pages, article routes, pagination, search, tags, feeds, and the sitemap. A draft does not satisfy the publishing cadence.
- Include valid publication date, slug, title, excerpt, categories, tags, SEO fields, and direct source URLs. News also needs an approved local image; tool guides need `tool_name`; tools and tutorials need a `topic-*` tag. Verify time-sensitive claims and source links before keeping a generated post.
- GitHub Actions commits generated Markdown to the production branch. Vercel deploys that branch through its Git integration. Keep `OPENAI_API_KEY` in GitHub Actions secrets and Brevo credentials in Vercel environment variables; never place secrets in Markdown or `public/`.
- Production is a Next.js app on Vercel. Use Next.js route handlers for server-side work and Vercel environment variables for runtime secrets. Do not restore PHP, static-export, HostGator, or cPanel deployment code.
- Preview deployments and prelaunch production deployments must stay out of search indexes. Keep `SITE_INDEXING_ENABLED=false` until the custom production domain is connected and verified; then set it to `true` and redeploy. Preview deployments remain `noindex` even when the production flag is enabled.
- The private `/observatory` console is a Next.js route on Vercel, backed by Upstash Redis when configured. Never store its secrets in client code or Markdown. Keep its route out of navigation and search indexes. Record country and state/region when Vercel supplies them; avoid storing query strings and form contents. See `OBSERVATORY.md` for setup.

# Agency workflow

- Treat the project manager in `agency/roles/project-manager.md` as the default entry point for every prompted content or site change. The PM checks the request and archive, scopes the work, and sends it through the relevant roles. See `agency/README.md` for handoffs.
- Routine post generation follows PM → copywriter and art director → QA → SEO → final QA. The daily generator makes separate model passes using those role briefs, then validates and builds before committing. `NO_POST` and failed QA mean no publication. Keep source facts and the user's current instructions authoritative across handoffs.
- Use the front-end and back-end/server developer roles for major design, interaction, deployment, integration, or server changes. Routine post creation does not invoke them. QA and SEO review their work where relevant.
- The weekly security role checks npm and GitHub-reviewed advisories affecting installed site packages. It may email actionable high or critical findings to `andrea.castle@gmail.com` through Resend, as the user authorized. Do not send routine status mail or unverified security claims. Keep `RESEND_API_KEY` in GitHub Actions secrets and the verified sending address in Actions variables. See `agency/README.md`.
