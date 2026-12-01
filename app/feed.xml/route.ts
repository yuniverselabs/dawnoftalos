import { getCollection } from "@/lib/content";
import { absoluteUrl, SITE_DESCRIPTION, SITE_NAME } from "@/config/site";

export const dynamic = "force-static";

function escapeXml(value: string) {
  return value.replace(/[<>&'\"]/g, (char) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", "\"": "&quot;" })[char]!);
}

export function GET() {
  const items = getCollection("news").slice(0, 30).map((item) => `
    <item>
      <title>${escapeXml(item.title)}</title>
      <link>${absoluteUrl(`/news/${item.slug}`)}</link>
      <guid>${absoluteUrl(`/news/${item.slug}`)}</guid>
      <pubDate>${new Date(`${item.publishedAt}T12:00:00Z`).toUTCString()}</pubDate>
      <description>${escapeXml(item.excerpt)}</description>
    </item>`).join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${SITE_NAME}</title><link>${absoluteUrl("/")}</link><description>${SITE_DESCRIPTION}</description>${items}</channel></rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
