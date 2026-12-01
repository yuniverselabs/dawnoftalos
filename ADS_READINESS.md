# Future Google Ads readiness

The site contains dormant ad reservations only. They are rendered with `hidden`, `aria-hidden="true"`, and `data-ad-state="dormant"`, so they occupy no space, display no label, load no Google code, set no cookie, and make no network request.

Reserved placements:

- Homepage after the latest-news section.
- Homepage before the newsletter.
- Collection pages after the content grid.
- Editorial articles after the body and before sources.
- Non-legal supplemental pages after the body.

Placement definitions live in `lib/ad-placements.ts`; markup is centralized in `components/AdReservation.tsx`. Legal, privacy, accessibility, newsletter-confirmation, and private operations pages intentionally have no advertising placement.

Before activation:

1. Complete Google AdSense approval and create responsive units for the documented formats.
2. Add a consent-management platform appropriate to visitor regions before loading advertising or measurement code.
3. Keep rejection as easy as acceptance and make consent revocable.
4. Update the Privacy Policy and Terms with the actual Google products, purposes, cookies, retention, and applicable opt-out links.
5. Add `ads.txt` using the exact publisher identifier supplied by Google.
6. Load the Google script only after the applicable consent state permits it.
7. Replace dormant markers through one centralized component; do not paste scripts into articles or Markdown.
8. Test Core Web Vitals, responsive sizing, keyboard flow, content separation, and cumulative layout shift.
9. Clearly label live units as advertisements and keep them visually distinct from editorial cards.

Do not add placeholder publisher IDs or activate Auto ads until consent, policy, and layout review are complete.
