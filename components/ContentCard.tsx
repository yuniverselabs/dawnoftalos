import Image from "next/image";
import Link from "next/link";
import { collections } from "@/config/site";
import type { ContentItem } from "@/lib/content";
import { formatDate } from "@/lib/format";
import { TagPills } from "@/components/TagPills";

const fallbackNewsImage = "/assets/images/news/models.jpg";

export type CardItem = Pick<ContentItem, "slug" | "type" | "title" | "excerpt" | "publishedAt" | "tags" | "image">;

export function ContentCard({ item, compact = false, headingLevel = 3 }: { item: CardItem; compact?: boolean; headingLevel?: 2 | 3 }) {
  if (item.type === "page") return null;
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <article className={`content-card ${compact ? "content-card--compact" : ""} ${item.type !== "news" ? "content-card--text" : ""}`}>
      {!compact && item.type === "news" && (
        <Link className="card-image" href={`/${item.type}/${item.slug}`} tabIndex={-1} aria-hidden="true">
          <Image src={item.image || fallbackNewsImage} alt="" fill sizes="(max-width: 760px) 100vw, 33vw" />
        </Link>
      )}
      <div className="card-body">
        <div className="card-meta">
          <span>{collections[item.type].singular}</span>
          {item.publishedAt && <time dateTime={item.publishedAt}>{formatDate(item.publishedAt)}</time>}
        </div>
        <Heading><Link href={`/${item.type}/${item.slug}`}>{item.title}</Link></Heading>
        {item.excerpt && <p>{item.excerpt}</p>}
        <TagPills tags={item.tags} compact />
      </div>
    </article>
  );
}
