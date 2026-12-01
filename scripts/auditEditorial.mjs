import { readdirSync, readFileSync } from "node:fs";
import matter from "gray-matter";

const sections = ["news", "tutorial"];
let failures = 0;

for (const section of sections) {
  const rows = readdirSync(`content/${section}`)
    .filter((name) => name.endsWith(".md"))
    .map((name) => {
      const { data, content } = matter(readFileSync(`content/${section}/${name}`, "utf8"));
      const words = content.replace(/^#{1,6}\s+.*$/gm, "").trim().split(/\s+/).filter(Boolean).length;
      const title = String(data.title || "").trim();
      const firstH1 = content.match(/^#\s+(.+)$/m)?.[1]?.trim();
      const seoTitle = String(data.seo_title || "").trim();
      const seoDescription = String(data.seo_description || "").trim();
      return {
        name,
        status: data.status || "published",
        words,
        sources: Array.isArray(data.sources) ? data.sources.length : 0,
        seo: Boolean(seoTitle && seoDescription),
        seoLength: seoTitle.length <= 60 && seoDescription.length <= 160,
        heading: Boolean(firstH1 && firstH1 === title),
        headingPeriod: title.endsWith(".") || [...content.matchAll(/^#{1,6}\s+(.+)$/gm)].some((match) => match[1].trim().endsWith(".")),
      };
    });
  const published = rows.filter((row) => row.status === "published");
  const short = published.filter((row) => row.words < 400);
  const unsourced = published.filter((row) => row.sources < 1);
  const missingSeo = published.filter((row) => !row.seo);
  const oversizedSeo = published.filter((row) => row.seo && !row.seoLength);
  const mismatchedHeading = published.filter((row) => !row.heading);
  const periodHeadings = published.filter((row) => row.headingPeriod);
  failures += short.length + unsourced.length + missingSeo.length + oversizedSeo.length + mismatchedHeading.length + periodHeadings.length;
  console.log(`${section}: ${published.length} published; ${short.length} under 400 words; ${unsourced.length} without sources; ${missingSeo.length} missing SEO fields; ${oversizedSeo.length} oversized SEO fields; ${mismatchedHeading.length} title/H1 mismatches; ${periodHeadings.length} headings ending in periods`);
  for (const row of short.sort((a, b) => a.words - b.words)) console.log(`${String(row.words).padStart(3)} words  ${section}/${row.name}`);
  for (const row of oversizedSeo) console.log(`SEO length  ${section}/${row.name}`);
  for (const row of mismatchedHeading) console.log(`Title/H1 mismatch  ${section}/${row.name}`);
  for (const row of periodHeadings) console.log(`Heading period  ${section}/${row.name}`);
}

if (process.argv.includes("--strict") && failures) process.exitCode = 1;
