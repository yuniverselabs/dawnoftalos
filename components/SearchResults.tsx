"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ContentCard } from "@/components/ContentCard";
import type { SearchEntry } from "@/lib/search-index";
import { PAGE_SIZE } from "@/lib/constants";

const typeFilters = [
  { value: "all", label: "All" },
  { value: "news", label: "News" },
  { value: "glossary", label: "Glossary" },
  { value: "tools", label: "Tools" },
  { value: "tutorial", label: "Tutorials" },
] as const;

function score(entry: SearchEntry, words: string[]) {
  const title = entry.title.toLowerCase();
  const tags = entry.tags.join(" ").toLowerCase();
  const excerpt = entry.excerpt.toLowerCase();
  const text = entry.text.toLowerCase();
  if (!words.every((word) => title.includes(word) || tags.includes(word) || excerpt.includes(word) || text.includes(word))) return 0;
  return words.reduce((total, word) => total + (title.includes(word) ? 6 : 0) + (tags.includes(word) ? 4 : 0) + (excerpt.includes(word) ? 2 : 0) + (text.includes(word) ? 1 : 0), 0);
}

export function SearchResults({ entries }: { entries: SearchEntry[] }) {
  const searchParams = useSearchParams();
  const query = (searchParams.get("q") || "").trim().slice(0, 160);
  const requestedType = searchParams.get("type") || "all";
  const activeType = typeFilters.some(({ value }) => value === requestedType) ? requestedType : "all";
  const words = query.length >= 2 ? [...new Set(query.toLowerCase().split(/\s+/).filter(Boolean))] : [];
  const ranked = query.length === 0
    ? entries.map((entry) => ({ entry, score: 0 })).sort((a, b) => b.entry.publishedAt.localeCompare(a.entry.publishedAt))
    : words.length ? entries.map((entry) => ({ entry, score: score(entry, words) })).filter(({ score }) => score > 0).sort((a, b) => b.score - a.score || b.entry.publishedAt.localeCompare(a.entry.publishedAt)) : [];
  const matches = activeType === "all" ? ranked : ranked.filter(({ entry }) => entry.type === activeType);
  const requestedPage = Number(searchParams.get("page"));
  const totalPages = Math.max(1, Math.ceil(matches.length / PAGE_SIZE));
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? Math.min(requestedPage, totalPages) : 1;
  const visible = matches.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const filterPath = (type: string) => `/search${query ? `?q=${encodeURIComponent(query)}${type !== "all" ? `&type=${type}` : ""}` : type !== "all" ? `?type=${type}` : ""}`;
  const pagePath = (number: number) => `${filterPath(activeType)}${number > 1 ? `${filterPath(activeType).includes("?") ? "&" : "?"}page=${number}` : ""}`;

  return (
    <>
      <form className="search-page-form" action="/search" method="get" role="search">
        <label htmlFor="site-search-page">Search {activeType === "all" ? "all posts" : typeFilters.find(({ value }) => value === activeType)?.label}</label>
        {activeType !== "all" && <input type="hidden" name="type" value={activeType} />}
        <div><input id="site-search-page" key={query} type="search" name="q" defaultValue={query} placeholder="Search news, terms, tutorials, and tools" minLength={2} required /><button type="submit">Search</button></div>
      </form>
      <nav className="archive-filter search-type-filter" aria-label="Filter search results by post type">
        {typeFilters.map(({ value, label }) => <Link key={value} href={filterPath(value)} aria-current={activeType === value ? "true" : undefined}>{label} <span>({value === "all" ? ranked.length : ranked.filter(({ entry }) => entry.type === value).length})</span></Link>)}
      </nav>
      {query.length === 1 && <p className="filter-summary">Enter at least two characters to search.</p>}
      {query.length !== 1 && <p className="filter-summary" role="status">{matches.length} {matches.length === 1 ? "post" : "posts"}{activeType !== "all" ? ` in ${typeFilters.find(({ value }) => value === activeType)?.label}` : ""}{query ? ` for “${query}”` : ""}.</p>}
      {visible.length > 0 && <div className="card-grid archive-grid search-results-grid">{visible.map(({ entry }) => <ContentCard key={`${entry.type}-${entry.slug}`} item={entry} headingLevel={2} />)}</div>}
      {query.length >= 2 && matches.length === 0 && <p className="empty-state">No matching posts. Try a broader term or a product name.</p>}
      {query.length === 0 && matches.length === 0 && <p className="empty-state">No posts in this section yet.</p>}
      {totalPages > 1 && <nav className="pagination" aria-label="Search results pages">
        {page > 1 && <Link href={pagePath(page - 1)} rel="prev">← Previous</Link>}
        <div className="pagination-pages">{Array.from({ length: totalPages }, (_, index) => index + 1).map((number) => <Link key={number} href={pagePath(number)} aria-current={number === page ? "page" : undefined} aria-label={`Search results page ${number}`}>{number}</Link>)}</div>
        {page < totalPages && <Link href={pagePath(page + 1)} rel="next">Next →</Link>}
      </nav>}
    </>
  );
}
