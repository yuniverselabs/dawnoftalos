import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { absoluteUrl, collectionNames, collections, type Collection, SITE_NAME } from "@/config/site";
import { formatDate, getAllEditorialContent, getItem, renderMarkdown } from "@/lib/content";
import { JsonLd } from "@/components/JsonLd";
import { AdReservation } from "@/components/AdReservation";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbs } from "@/lib/structured-data";
import { TagPills } from "@/components/TagPills";

type Props = { params: Promise<{ section: string; slug: string }> };

function isCollection(value: string): value is Collection {
  return collectionNames.includes(value as Collection);
}

export function generateStaticParams() {
  return getAllEditorialContent().map((item) => ({ section: item.type, slug: item.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { section, slug } = await params;
  if (!isCollection(section)) return {};
  const item = getItem(section, slug);
  if (!item) return {};
  const title = (item.seoTitle || item.title).replace(/\s*\|\s*Dawn of Talos$/i, "");
  const description = item.seoDescription || item.excerpt;
  return pageMetadata({ title, description, path: `/${section}/${slug}`, type: "article", publishedTime: item.publishedAt, image: section === "news" ? item.image : undefined });
}

export default async function ArticlePage({ params }: Props) {
  const { section, slug } = await params;
  if (!isCollection(section)) notFound();
  const item = getItem(section, slug);
  if (!item) notFound();
  const html = await renderMarkdown(item);
  const url = absoluteUrl(`/${section}/${slug}`);
  const schema = {
    "@context": "https://schema.org",
    "@type": section === "news" ? "NewsArticle" : "Article",
    headline: item.title,
    description: item.excerpt,
    datePublished: item.publishedAt,
    author: { "@type": "Organization", name: SITE_NAME, url: absoluteUrl("/about") },
    inLanguage: "en-US",
    isAccessibleForFree: true,
    articleSection: collections[section].label,
    mainEntityOfPage: url,
    ...(section === "news" && item.image ? { image: absoluteUrl(item.image) } : {}),
    publisher: { "@type": "Organization", name: SITE_NAME, url: absoluteUrl("/") },
  };
  return (
    <main id="main-content" className="container article-shell">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <JsonLd data={breadcrumbs([{ name: "Home", path: "/" }, { name: collections[section].label, path: `/${section}` }, { name: item.title, path: `/${section}/${slug}` }])} />
      <article className="prose">
        <Link className="back-link" href={`/${section}`}>← Back to {collections[section].label}</Link>
        <header>
          <p className="eyebrow">{collections[section].singular}</p>
          <h1>{item.title}</h1>
          {item.publishedAt && <time dateTime={item.publishedAt}>{formatDate(item.publishedAt)}</time>}
          {item.excerpt && <p className="article-deck">{item.excerpt}</p>}
          <TagPills tags={item.tags} />
        </header>
        {section === "news" && item.image && <div className="article-hero"><Image src={item.image} alt="" fill sizes="(max-width: 800px) 100vw, 800px" priority /></div>}
        <div dangerouslySetInnerHTML={{ __html: html }} />
        <AdReservation placement="articleAfterBody" />
        {item.sources.length > 0 && <aside className="sources"><h2>Sources</h2><ul>{item.sources.map((source) => <li key={source}><a href={source}>{source.replace(/^https?:\/\//, "")}</a></li>)}</ul></aside>}
      </article>
    </main>
  );
}
