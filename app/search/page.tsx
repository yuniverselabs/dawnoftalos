import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchResults } from "@/components/SearchResults";
import { getSearchIndex } from "@/lib/search-index";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({ title: "Search", description: "Search every AI news post, glossary definition, tutorial, and tool guide on Dawn of Talos.", path: "/search", index: false });

export default function SearchPage() {
  return <main id="main-content" className="container page-shell">
    <header className="archive-header"><p className="eyebrow">Find an answer</p><h1>Search</h1><p>Search across News, Glossary, Tutorials, and Tools.</p></header>
    <Suspense fallback={<p className="filter-summary">Loading search…</p>}><SearchResults entries={getSearchIndex()} /></Suspense>
  </main>;
}
