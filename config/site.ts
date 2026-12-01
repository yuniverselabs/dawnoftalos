export const SITE_NAME = "Dawn of Talos";
export const SITE_DESCRIPTION =
  "Understand what changed in AI, why it matters, and what to do next with daily news, practical tools, tutorials, and plain-English explainers.";
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || "info@dawnoftalos.com";
export const LEGAL_EFFECTIVE_DATE = "November 17, 2026";
export const SOCIAL_IMAGE = "/opengraph-image";
export const SITE_INDEXING_ENABLED = process.env.SITE_INDEXING_ENABLED === "true" && process.env.VERCEL_ENV !== "preview";
export const SITE_KEYWORDS = [
  "artificial intelligence news",
  "AI news explained",
  "AI tools",
  "AI tutorials",
  "AI glossary",
  "generative AI",
  "machine learning",
  "AI workflow guides",
];

const deploymentHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (deploymentHost ? `https://${deploymentHost}` : "http://localhost:7777")
).replace(/\/$/, "");

export const collections = {
  news: {
    label: "News",
    singular: "News",
    description: "The AI stories worth understanding, explained without the noise.",
  },
  glossary: {
    label: "Glossary",
    singular: "Glossary term",
    description: "Plain-language definitions for the ideas shaping artificial intelligence.",
  },
  tools: {
    label: "Tools",
    singular: "Tool guide",
    description: "Useful AI products and workflows, evaluated for real work.",
  },
  tutorial: {
    label: "Tutorials",
    singular: "Tutorial",
    description: "Practical, step-by-step ways to put AI to work.",
  },
} as const;

export type Collection = keyof typeof collections;
export const collectionNames = Object.keys(collections) as Collection[];

export function absoluteUrl(pathname = "/") {
  return `${SITE_URL}${pathname.startsWith("/") ? pathname : `/${pathname}`}`;
}
