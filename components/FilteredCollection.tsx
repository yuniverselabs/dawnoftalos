"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ContentCard } from "@/components/ContentCard";
import type { ContentItem } from "@/lib/content";
import { PAGE_SIZE } from "@/lib/constants";
import { topics, type Topic } from "@/lib/topic-config";

type Section = "glossary" | "tools" | "tutorial";
const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const collator = new Intl.Collator("en-US", { sensitivity: "base" });

export function FilteredCollection({ section, allItems, initialPage }: { section: Section; allItems: ContentItem[]; initialPage: number }) {
  const searchParams = useSearchParams();
  const isGlossary = section === "glossary";
  const letterParam = searchParams.get("letter")?.toUpperCase() || "";
  const letter = isGlossary && /^[A-Z]$/.test(letterParam) ? letterParam : "";
  const topicParam = searchParams.get("topic") || "";
  const topic = !isGlossary && topicParam in topics ? topicParam as Topic : "";
  const filtered = isGlossary
    ? [...allItems].sort((a, b) => collator.compare(a.title, b.title)).filter((item) => !letter || item.title.toUpperCase().startsWith(letter))
    : allItems.filter((item) => !topic || item.tags.includes(topic));
  const pageParam = Number(searchParams.get("page"));
  const requestedPage = letter || topic ? pageParam : initialPage;
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? Math.min(requestedPage, totalPages) : 1;
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const filterPath = (value: string, number = 1) => {
    if (!value) return number === 1 ? `/${section}` : `/${section}/page/${number}`;
    const key = isGlossary ? "letter" : "topic";
    return `/${section}?${key}=${encodeURIComponent(value)}${number > 1 ? `&page=${number}` : ""}`;
  };
  const selected = letter || topic;
  const letterCounts = new Set(allItems.map((item) => item.title.charAt(0).toUpperCase()));
  const topicCounts = Object.fromEntries(Object.keys(topics).map((value) => [value, allItems.filter((item) => item.tags.includes(value)).length]));

  return (
    <>
      <nav className={`archive-filter ${isGlossary ? "archive-filter--letters" : ""}`} aria-label={isGlossary ? "Filter glossary by letter" : `Filter ${section === "tools" ? "tools" : "tutorials"} by topic`}>
        <Link href={filterPath("")} aria-current={!selected ? "true" : undefined}>All <span>{allItems.length}</span></Link>
        {isGlossary ? letters.map((value) => letterCounts.has(value)
          ? <Link key={value} href={filterPath(value)} aria-current={letter === value ? "true" : undefined}>{value}</Link>
          : <span className="archive-filter-disabled" key={value} aria-disabled="true">{value}</span>)
        : (Object.entries(topics) as [Topic, string][]).map(([value, label]) => topicCounts[value]
          ? <Link key={value} href={filterPath(value)} aria-current={topic === value ? "true" : undefined}>{label} <span>{topicCounts[value]}</span></Link>
          : null)}
      </nav>
      <p className="filter-summary" role="status">Showing {filtered.length} {filtered.length === 1 ? "entry" : "entries"}{selected ? ` for ${isGlossary ? `letter ${letter}` : topics[topic as Topic]}` : ""}.</p>
      {visible.length ? <div className={`${isGlossary ? "card-grid" : "masonry-grid"} archive-grid`}>{visible.map((item) => <ContentCard item={item} headingLevel={2} key={item.slug} />)}</div> : <p className="empty-state">No entries match this filter.</p>}
      {totalPages > 1 && (
        <nav className="pagination" aria-label={`${section} pages`}>
          {page > 1 && <Link href={filterPath(selected, page - 1)} rel="prev">← Previous</Link>}
          <div className="pagination-pages">
            {Array.from({ length: totalPages }, (_, index) => index + 1).map((number) => <Link key={number} href={filterPath(selected, number)} aria-current={page === number ? "page" : undefined}>{number}</Link>)}
          </div>
          {page < totalPages && <Link href={filterPath(selected, page + 1)} rel="next">Next →</Link>}
        </nav>
      )}
    </>
  );
}
