import { getAllEditorialContent, type ContentItem } from "@/lib/content";
import { PAGE_SIZE } from "@/lib/pagination";
export { tagLabel } from "@/lib/tag-label";

export function getTagIndex() {
  const tags = new Map<string, ContentItem[]>();
  for (const item of getAllEditorialContent()) {
    for (const tag of new Set(item.tags)) {
      const items = tags.get(tag) || [];
      items.push(item);
      tags.set(tag, items);
    }
  }
  for (const items of tags.values()) items.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt) || a.title.localeCompare(b.title));
  return tags;
}

export function tagPagePath(tag: string, page = 1) {
  return page === 1 ? `/tag/${tag}` : `/tag/${tag}/page/${page}`;
}

export function tagPageParams() {
  return [...getTagIndex()].flatMap(([tag, items]) =>
    Array.from({ length: Math.max(0, Math.ceil(items.length / PAGE_SIZE) - 1) }, (_, index) => ({
      tag,
      pageNumber: String(index + 2),
    })),
  );
}
