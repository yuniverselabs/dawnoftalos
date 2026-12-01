# Accessibility review — November 30, 2026

Target: WCAG 2.2 Level A and AA across the shared page templates. This is a code and design review, not a formal conformance certification.

## Reviewed and improved

- Header navigation and expanding search: keyboard access, Escape behavior, focus indication, and mobile reflow.
- Search, archive, tag, and article templates: labeled filters, visible active state, heading order, descriptive source links, semantic tag groups, and pagination labels.
- Newsletter and Observatory forms: explicit labels, status messaging, table headers, and skip-link destinations.
- Colors and hover states: darkened aqua text and button backgrounds for contrast, fixed pale links on white, corrected white text on the primary gradient, and removed lift motion from buttons.
- Existing meaningful images have text alternatives; decorative card images use empty alt text. Reduced-motion CSS remains in place.

`npm run lint`, `npm run typecheck`, and `npm run build` passed after the changes. The build generated all 526 pages. A production-server smoke test returned HTTP 200 for the homepage, About, all four content archives, representative News and Tutorial articles, Search, robots, sitemap, and feed; every tested HTML page rendered one H1. A full automated browser accessibility scan has not run.

## Required before claiming full A/AA conformance

Test representative pages in a real browser at desktop and mobile widths, at 200% and 400% zoom, with keyboard only and a screen reader. Include the homepage, News article, News archive, Glossary, Tutorials, Tools, Search with each filter and pagination, newsletter validation and success, the expanded mobile menu and search, and the Observatory login and dashboard when configured. Run a browser accessibility scanner such as axe and fix its findings, then verify any remaining barriers manually. Automated tools alone cannot establish conformance.

References: [WCAG 2.2](https://www.w3.org/TR/WCAG22/), [W3C accessibility evaluation overview](https://www.w3.org/WAI/test-evaluate/).
