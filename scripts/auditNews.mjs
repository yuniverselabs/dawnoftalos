import { readdirSync, readFileSync } from 'node:fs';
import matter from 'gray-matter';

const rows = readdirSync('content/news').filter((name) => name.endsWith('.md')).map((name) => {
  const { data, content } = matter(readFileSync(`content/news/${name}`, 'utf8'));
  return { name, status: data.status || 'published', words: content.replace(/^#{1,6}\s+.*$/gm, '').trim().split(/\s+/).filter(Boolean).length, sources: Array.isArray(data.sources) ? data.sources.length : 0, seo: Boolean(data.seo_title && data.seo_description) };
});
const published = rows.filter((row) => row.status === 'published');
const short = published.filter((row) => row.words < 400);
console.log(`${published.length} published News posts; ${short.length} under 400 words; ${published.filter((row) => row.sources < 1).length} missing sources; ${published.filter((row) => !row.seo).length} missing SEO fields.`);
for (const row of short.sort((a, b) => a.words - b.words)) console.log(`${String(row.words).padStart(3)} words  ${row.name}`);
if (process.argv.includes('--strict') && short.length) process.exitCode = 1;
