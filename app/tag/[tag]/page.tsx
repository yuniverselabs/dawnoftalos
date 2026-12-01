import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TagArchive } from "@/components/TagArchive";
import { getTagIndex, tagLabel, tagPagePath } from "@/lib/taxonomy";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ tag: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return [...getTagIndex().keys()].map((tag) => ({ tag }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { tag } = await params;
  if (!getTagIndex().has(tag)) return {};
  const label = tagLabel(tag);
  return pageMetadata({ title: `${label} Articles`, description: `News, glossary entries, tutorials, and tools tagged ${label}.`, path: tagPagePath(tag) });
}

export default async function TagPage({ params }: Props) {
  const { tag } = await params;
  if (!getTagIndex().has(tag)) notFound();
  return <TagArchive tag={tag} />;
}
