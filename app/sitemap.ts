import type { MetadataRoute } from "next";
import { absoluteUrl, collectionNames } from "@/config/site";
import { getAllEditorialContent, getPages } from "@/lib/content";
import { collectionPagePath, paginatedCollectionParams } from "@/lib/pagination";
import { getTagIndex, tagPageParams, tagPagePath } from "@/lib/taxonomy";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: absoluteUrl("/"), changeFrequency: "daily", priority: 1 },
    ...collectionNames.map((type) => ({ url: absoluteUrl(`/${type}`), changeFrequency: "daily" as const, priority: 0.8 })),
    ...paginatedCollectionParams().map(({ section, pageNumber }) => ({ url: absoluteUrl(collectionPagePath(section, Number(pageNumber))), changeFrequency: "weekly" as const, priority: 0.5 })),
    ...[...getTagIndex().keys()].map((tag) => ({ url: absoluteUrl(tagPagePath(tag)), changeFrequency: "weekly" as const, priority: 0.4 })),
    ...tagPageParams().map(({ tag, pageNumber }) => ({ url: absoluteUrl(tagPagePath(tag, Number(pageNumber))), changeFrequency: "weekly" as const, priority: 0.3 })),
    ...getAllEditorialContent().map((item) => ({ url: absoluteUrl(`/${item.type}/${item.slug}`), lastModified: item.publishedAt || undefined, changeFrequency: "weekly" as const, priority: 0.7 })),
    ...getPages().map((page) => ({ url: absoluteUrl(`/${page.slug}`), changeFrequency: "monthly" as const, priority: 0.5 })),
  ];
}
