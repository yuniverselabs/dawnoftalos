import Link from "next/link";
import { Suspense } from "react";
import { ContentCard } from "@/components/ContentCard";
import { FilteredCollection } from "@/components/FilteredCollection";
import { AdReservation } from "@/components/AdReservation";
import { JsonLd } from "@/components/JsonLd";
import { collections, type Collection } from "@/config/site";
import { getCollection } from "@/lib/content";
import { collectionPagePath, PAGE_SIZE } from "@/lib/pagination";
import { breadcrumbs, collectionStructuredData } from "@/lib/structured-data";

export function CollectionArchive({ section, page = 1 }: { section: Collection; page?: number }) {
  const details = collections[section];
  const allItems = getCollection(section);
  const totalPages = Math.max(1, Math.ceil(allItems.length / PAGE_SIZE));
  const items = allItems.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const path = collectionPagePath(section, page);
  const listing = (
    <>
      {items.length ? <div className={`${section === "tools" || section === "tutorial" ? "masonry-grid" : "card-grid"} archive-grid`}>{items.map((item) => <ContentCard item={item} headingLevel={2} key={item.slug} />)}</div> : <p className="empty-state">No published entries yet.</p>}
      {totalPages > 1 && (
        <nav className="pagination" aria-label={`${details.label} pages`}>
          {page > 1 && <Link href={collectionPagePath(section, page - 1)} rel="prev">← Previous</Link>}
          <div className="pagination-pages">
            {Array.from({ length: totalPages }, (_, index) => index + 1).map((number) => (
              <Link key={number} href={collectionPagePath(section, number)} aria-current={number === page ? "page" : undefined} aria-label={`${details.label} page ${number}`}>{number}</Link>
            ))}
          </div>
          {page < totalPages && <Link href={collectionPagePath(section, page + 1)} rel="next">Next →</Link>}
        </nav>
      )}
    </>
  );

  return (
    <main id="main-content" className="container page-shell">
      <JsonLd data={collectionStructuredData(details.label, details.description, path, items, `/${section}`)} />
      <JsonLd data={breadcrumbs([{ name: "Home", path: "/" }, { name: details.label, path: `/${section}` }, ...(page > 1 ? [{ name: `Page ${page}`, path }] : [])])} />
      <header className="archive-header">
        <p className="eyebrow">Dawn of Talos library</p>
        <h1>{details.label}</h1>
        <p>{details.description}</p>
      </header>
      {section === "news" ? listing : <Suspense fallback={listing}><FilteredCollection section={section} allItems={allItems} initialPage={page} /></Suspense>}
      <AdReservation placement="collectionAfterGrid" />
    </main>
  );
}
