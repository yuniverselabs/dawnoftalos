import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { CollectionArchive } from "@/components/CollectionArchive";
import { AdReservation } from "@/components/AdReservation";
import { collectionNames, collections, type Collection } from "@/config/site";
import { getPage, getPages, renderMarkdown } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbs } from "@/lib/structured-data";

type Props = { params: Promise<{ section: string }> };

function isCollection(value: string): value is Collection {
  return collectionNames.includes(value as Collection);
}

export function generateStaticParams() {
  return [...collectionNames.map((section) => ({ section })), ...getPages().map((page) => ({ section: page.slug }))];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { section } = await params;
  if (isCollection(section)) {
    const collection = collections[section];
    return pageMetadata({ title: collection.label, description: collection.description, path: `/${section}` });
  }
  const page = getPage(section);
  if (!page) return {};
  const title = (page.seoTitle || page.title).replace(/\s*\|\s*Dawn of Talos$/i, "");
  return pageMetadata({ title, description: page.seoDescription || page.excerpt, path: `/${page.slug}` });
}

export default async function SectionPage({ params }: Props) {
  const { section } = await params;
  if (isCollection(section)) {
    return <CollectionArchive section={section} />;
  }

  const page = getPage(section);
  if (!page) notFound();
  const html = await renderMarkdown(page);
  return <main id="main-content" className="container article-shell"><JsonLd data={breadcrumbs([{ name: "Home", path: "/" }, { name: page.title, path: `/${page.slug}` }])} /><article className={`prose ${["privacy", "terms", "accessibility", "editorial-policy"].includes(page.slug) ? "legal-page" : ""}`}><header><p className="eyebrow">Dawn of Talos</p><h1>{page.title}</h1>{page.excerpt && <p className="article-deck">{page.excerpt}</p>}</header>{page.slug === "about" && page.image && <figure className="about-illustration"><Image src={page.image} alt="Talos, the bronze guardian of Crete, standing above the sea at dawn" width={1672} height={941} sizes="(max-width: 800px) 100vw, 800px" priority /><figcaption>An original illustration of Talos at dawn.</figcaption></figure>}<div dangerouslySetInnerHTML={{ __html: html }} />{!["privacy", "terms", "accessibility"].includes(page.slug) && <AdReservation placement="supplementalAfterBody" />}</article></main>;
}
