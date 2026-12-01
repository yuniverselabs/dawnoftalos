import { getAllEditorialContent } from "@/lib/content";

export type SearchEntry = {
  type: "news" | "glossary" | "tools" | "tutorial";
  slug: string;
  title: string;
  excerpt: string;
  publishedAt: string;
  tags: string[];
  image?: string;
  text: string;
};

export function getSearchIndex(): SearchEntry[] {
  return getAllEditorialContent().map((item) => ({
    type: item.type as SearchEntry["type"],
    slug: item.slug,
    title: item.title,
    excerpt: item.excerpt,
    publishedAt: item.publishedAt,
    tags: item.tags,
    image: item.image,
    text: item.content.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/[#*_`>]/g, " ").replace(/\s+/g, " ").slice(0, 5000),
  }));
}
