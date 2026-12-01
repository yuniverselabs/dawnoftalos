import Link from "next/link";
import { tagLabel } from "@/lib/tag-label";

export function TagPills({ tags, compact = false }: { tags: string[]; compact?: boolean }) {
  if (!tags.length) return null;
  return (
    <div className={`tag-list ${compact ? "tag-list--compact" : ""}`} role="group" aria-label="Topics and tags">
      {(compact ? tags.slice(0, 3) : tags).map((tag) => (
        <Link className="tag-pill" href={`/tag/${tag}`} key={tag} rel="tag">{tagLabel(tag)}</Link>
      ))}
    </div>
  );
}
