import Link from "next/link";
import { ContentCard } from "@/components/ContentCard";
import { JsonLd } from "@/components/JsonLd";
import { getTagIndex, tagLabel, tagPagePath } from "@/lib/taxonomy";
import { PAGE_SIZE } from "@/lib/pagination";
import { breadcrumbs } from "@/lib/structured-data";

export function TagArchive({ tag, page = 1 }: { tag: string; page?: number }) {
  const allItems = getTagIndex().get(tag) || [];
  const totalPages = Math.max(1, Math.ceil(allItems.length / PAGE_SIZE));
  const items = allItems.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const label = tagLabel(tag);
  const path = tagPagePath(tag, page);
  return (
    <main id="main-content" className="container page-shell">
      <JsonLd data={breadcrumbs([{ name: "Home", path: "/" }, { name: `Tag: ${label}`, path: tagPagePath(tag) }, ...(page > 1 ? [{ name: `Page ${page}`, path }] : [])])} />
      <header className="archive-header">
        <p className="eyebrow">Explore by tag</p>
        <h1>{label}</h1>
        <p>{allItems.length} {allItems.length === 1 ? "entry" : "entries"} across News, Glossary, Tutorials, and Tools.</p>
      </header>
      <div className="card-grid archive-grid">{items.map((item) => <ContentCard item={item} headingLevel={2} key={`${item.type}-${item.slug}`} />)}</div>
      {totalPages > 1 && (
        <nav className="pagination" aria-label={`${label} pages`}>
          {page > 1 && <Link href={tagPagePath(tag, page - 1)} rel="prev">← Previous</Link>}
          <div className="pagination-pages">
            {Array.from({ length: totalPages }, (_, index) => index + 1).map((number) => <Link key={number} href={tagPagePath(tag, number)} aria-current={number === page ? "page" : undefined}>{number}</Link>)}
          </div>
          {page < totalPages && <Link href={tagPagePath(tag, page + 1)} rel="next">Next →</Link>}
        </nav>
      )}
    </main>
  );
}
