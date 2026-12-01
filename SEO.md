# Search visibility and editorial quality

The site already serves canonical URLs, crawlable section and article pages, a sitemap, an RSS feed, descriptive titles and excerpts, open-graph images, breadcrumbs, and article structured data. Preview deployments are `noindex`, and the internal search page and private Observatory are excluded from indexing. Published articles expose original topic artwork where relevant. Google ignores the `meta keywords` tag, so the site does not emit it.

## Editorial quality gate

As of November 30, 2026, all 109 published News articles and all 23 published Tutorials pass the source-backed 400-word editorial minimum. Eleven additional unsourced, generic News stubs remain drafts and do not appear in search or the sitemap. The archive preserves historical event dates while adding original context: what changed, what remains uncertain, why it matters, and practical implications. Tutorials include prerequisites, actionable steps, realistic examples, result checks, and relevant safety or privacy notes.

Run `npm run audit:editorial -- --strict` before release. It checks length, source lists, SEO field presence and length, title/H1 agreement, and heading punctuation. The daily generation workflow runs the same strict audit before building or committing generated content. A 400-word count is a floor for the editorial brief, not a ranking factor or a reason to publish unnecessary text. Restore a draft only when it has a specific, verifiable event and substantive reporting.

## After launch

Connect the production domain to Google Search Console, submit `/sitemap.xml`, and inspect representative News, Glossary, Tutorials, and Tools URLs. Check indexing coverage, search queries, Core Web Vitals, and structured-data results. Correct issues from those reports; do not infer first-page placement from metadata alone. Search rankings depend on relevance and the competing pages for a query, and cannot be guaranteed.

References: [Google SEO starter guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide), [helpful content guidance](https://developers.google.com/search/docs/fundamentals/creating-helpful-content), [article structured data](https://developers.google.com/search/docs/appearance/structured-data/article), [meta tags Google uses](https://developers.google.com/search/docs/crawling-indexing/special-tags).
