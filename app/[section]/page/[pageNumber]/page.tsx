import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CollectionArchive } from "@/components/CollectionArchive";
import { collectionNames, collections, type Collection } from "@/config/site";
import { collectionPagePath, pageCount, paginatedCollectionParams } from "@/lib/pagination";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ section: string; pageNumber: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return paginatedCollectionParams();
}

function validPage(section: string, pageNumber: string): { type: Collection; page: number } | null {
  if (!collectionNames.includes(section as Collection) || !/^[2-9]\d*$/.test(pageNumber)) return null;
  const type = section as Collection;
  const page = Number(pageNumber);
  return Number.isSafeInteger(page) && page <= pageCount(type) ? { type, page } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { section, pageNumber } = await params;
  const result = validPage(section, pageNumber);
  if (!result) return {};
  const details = collections[result.type];
  return pageMetadata({ title: details.label, description: details.description, path: collectionPagePath(result.type, result.page) });
}

export default async function CollectionPage({ params }: Props) {
  const { section, pageNumber } = await params;
  const result = validPage(section, pageNumber);
  if (!result) notFound();
  return <CollectionArchive section={result.type} page={result.page} />;
}
