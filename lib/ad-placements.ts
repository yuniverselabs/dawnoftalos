export const adPlacements = {
  homeAfterNews: { id: "home-after-news", format: "horizontal", surface: "Homepage" },
  homeBeforeNewsletter: { id: "home-before-newsletter", format: "horizontal", surface: "Homepage" },
  collectionAfterGrid: { id: "collection-after-grid", format: "horizontal", surface: "Collection" },
  articleAfterBody: { id: "article-after-body", format: "in-article", surface: "Article" },
  supplementalAfterBody: { id: "supplemental-after-body", format: "in-article", surface: "Supplemental page" },
} as const;

export type AdPlacement = keyof typeof adPlacements;
