import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TagArchive } from "@/components/TagArchive";
import { getTagIndex, tagLabel, tagPageParams, tagPagePath } from "@/lib/taxonomy";
import { PAGE_SIZE } from "@/lib/pagination";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ tag: string; pageNumber: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return tagPageParams();
}

function validPage(tag: string, pageNumber: string) {
  const items = getTagIndex().get(tag);
  const page = Number(pageNumber);
  return items && /^[2-9]\d*$/.test(pageNumber) && Number.isSafeInteger(page) && page <= Math.ceil(items.length / PAGE_SIZE) ? page : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { tag, pageNumber } = await params;
  const page = validPage(tag, pageNumber);
  if (!page) return {};
  const label = tagLabel(tag);
  return pageMetadata({ title: `${label} Articles`, description: `More entries tagged ${label}.`, path: tagPagePath(tag, page) });
}

export default async function TagPaginationPage({ params }: Props) {
  const { tag, pageNumber } = await params;
  const page = validPage(tag, pageNumber);
  if (!page) notFound();
  return <TagArchive tag={tag} page={page} />;
}
