import dotenv from "dotenv";
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import OpenAI from "openai";
import { chooseNewsImage, isNewsImagePath, newsImagePath, type NewsImageName } from "../lib/news-image";
import { generatedTypes, isDue, type GeneratedType } from "./generationSchedule";

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });

type ArchiveEntry = { title: string; excerpt: string; body: string; publishedAt: string; status: string; image?: string };
const today = new Date().toISOString().slice(0, 10);
const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const selected = args.indexOf("--type");
const typeArg = selected >= 0 ? args[selected + 1] : undefined;
if (selected >= 0 && !generatedTypes.includes(typeArg as GeneratedType)) throw new Error("Use --type news, glossary, tools, or tutorial.");
const types = typeArg ? [typeArg as GeneratedType] : generatedTypes;
const contentRoot = path.resolve(process.cwd(), "content");
const topics = ["topic-family", "topic-safety", "topic-coding", "topic-creative", "topic-media", "topic-learning", "topic-research", "topic-automation", "topic-writing", "topic-productivity"];
const model = process.env.OPENAI_CONTENT_MODEL || "gpt-5-mini";

function role(name: "project-manager" | "copywriter" | "qa" | "seo") {
  return fs.readFileSync(path.resolve(process.cwd(), "agency", "roles", `${name}.md`), "utf8");
}

function dateValue(value: unknown) {
  return value instanceof Date ? value.toISOString().slice(0, 10) : String(value || "").slice(0, 10);
}

function archiveFor(type: GeneratedType): ArchiveEntry[] {
  const dir = path.join(contentRoot, type);
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((file) => file.endsWith(".md")).map((file) => {
    const parsed = matter(fs.readFileSync(path.join(dir, file), "utf8"));
    return {
      title: String(parsed.data.title || ""), excerpt: String(parsed.data.excerpt || parsed.data.summary || ""),
      body: parsed.content.trim().slice(0, 1400), publishedAt: dateValue(parsed.data.published_at || parsed.data.date),
      status: String(parsed.data.status || "published"), image: parsed.data.image ? String(parsed.data.image) : undefined,
    };
  }).sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

function slugify(value: string) {
  return value.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 90);
}

function cleanMarkdown(value: string) {
  return value.trim().replace(/^```(?:markdown|md)?\s*/i, "").replace(/\s*```$/, "").trim();
}

function sequences(value: string, size = 10) {
  const words = value.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(Boolean);
  return new Set(words.slice(0, Math.max(0, words.length - size + 1)).map((_, index) => words.slice(index, index + size).join(" ")));
}

const guidance: Record<GeneratedType, string> = {
  news: "Research a consequential, verifiable AI development from the last 24–48 hours. Cover one specific event, not a roundup. Balance coverage over time across OpenAI, Anthropic, Google, other developers, public institutions, and international developments. Consider laws, research, cybersecurity and hacks, family impacts, useful applications, and ethics when relevant. Explain what changed and what readers should do or watch. Aim for 500–800 words. Include at least two direct primary HTTPS sources. A topic-matched editorial illustration will be assigned after the article is written.",
  glossary: "Choose one important AI term missing from the archive, useful to beginners or intermediate readers. Put the term first in the title. Define it immediately, show a concrete example, explain where it matters and what it does not mean. Aim for 250–450 words. Include at least one direct authoritative HTTPS source.",
  tools: "Choose a current AI tool or a substantially new use of a tool not already covered with this angle. Explain what it does, who it helps, a concrete workflow, limits, privacy and cost caveats without guessing current prices. Name the product in tool_name. Aim for 400–650 words. Include at least one official product or documentation HTTPS source. Add at least one appropriate topic-* tag.",
  tutorial: "Choose a beginner or intermediate task missing from the archive. Write an actionable, numbered walkthrough with prerequisites, a working example, a check of the result, and a privacy or safety note where relevant. Use current product features only when verified. Aim for 450–700 words. Include at least one authoritative HTTPS source. Add at least one appropriate topic-* tag.",
};

function prompt(type: GeneratedType, archive: ArchiveEntry[]) {
  const titleIndex = archive.map((entry) => `${entry.title} (${entry.publishedAt})`).join("; ");
  const recent = archive.slice(0, 12).map((entry) => `TITLE: ${entry.title}\nEXCERPT: ${entry.excerpt}\nOPENING: ${entry.body.slice(0, 600)}`).join("\n\n");
  const category = { news: "AI News", glossary: "Glossary", tools: "Tools", tutorial: "Tutorial" }[type];
  return `You are an editor for Dawn of Talos. Today's UTC date is ${today}. Research before writing. ${guidance[type]}

EDITORIAL RULES
- Clear American English for informed non-specialists. Define technical terms on first use.
- Separate verified facts, attributed claims, and analysis. Verify time-sensitive details against direct primary pages.
- Give this a distinct, specific headline, opening, and conclusion. No hype, fear, generic roundup, filler, invented quote, or unsourced statistic.
- Use original wording; do not copy source structure or more than 20 words from a source.
- Never mention being an AI, browsing, instructions, or a knowledge cutoff.
- Cite direct source pages in the sources field; use relevant Markdown links in the body when useful.
- Every entry needs descriptive tags. Tools and tutorials need one of ${topics.join(", ")}.
- The post date must be ${today}. The default status must be published so the file can later be changed to draft by an editor.

If no substantive, sourced, distinct post is possible, return exactly NO_POST. Otherwise return only Markdown without a code fence:
---
title: "Specific useful headline"
slug: "lowercase-hyphenated-slug"
type: ${type}
status: published
published_at: ${today}
excerpt: "Concrete summary under 180 characters"
categories: [${category}]
tags: [descriptive-tag, another-tag${type === "tools" || type === "tutorial" ? ", topic-research" : ""}]
${type === "tools" ? 'tool_name: "Product name"\n' : ""}seo_title: "Accurate search title under 60 characters"
seo_description: "Accurate summary under 160 characters"
sources:
  - "https://direct-authoritative-source.example/page"
---

# Same title as front matter

Article body.

ALL ARCHIVED TITLES (avoid repeated topics and angles): ${titleIndex}

RECENT ARCHIVE EXCERPTS AND OPENINGS:
${recent}`;
}

function validate(markdown: string, type: GeneratedType, archive: ArchiveEntry[]) {
  const { data, content } = matter(markdown);
  const title = String(data.title || "").trim();
  const excerpt = String(data.excerpt || "").trim();
  const slug = slugify(String(data.slug || title));
  const sources = Array.isArray(data.sources) ? data.sources.map(String) : [];
  const tags = Array.isArray(data.tags) ? data.tags.map(String) : [];
  const seoTitle = String(data.seo_title || "").trim();
  const seoDescription = String(data.seo_description || "").trim();
  const firstH1 = content.match(/^#\s+(.+)$/m)?.[1]?.trim();
  const minimum = { news: 900, glossary: 500, tools: 800, tutorial: 900 }[type];
  if (!title || !slug || !excerpt || excerpt.length > 180 || dateValue(data.published_at) !== today || data.type !== type || data.status !== "published") throw new Error(`${type}: invalid required front matter.`);
  if (!seoTitle || !seoDescription || seoTitle.length > 60 || seoDescription.length > 160 || !tags.length || !Array.isArray(data.categories)) throw new Error(`${type}: missing or oversized SEO fields, categories, or tags.`);
  if (firstH1 !== title) throw new Error(`${type}: the first H1 must exactly match the front matter title.`);
  if (title.endsWith(".") || [...content.matchAll(/^#{1,6}\s+(.+)$/gm)].some((match) => match[1].trim().endsWith("."))) throw new Error(`${type}: headings must not end with periods.`);
  const proseWords = content.replace(/^#{1,6}\s+.*$/gm, "").trim().split(/\s+/).filter(Boolean).length;
  if (content.trim().length < minimum || ((type === "news" || type === "tutorial") && proseWords < 400)) throw new Error(`${type}: generated post is too short (news and tutorials require at least 400 prose words).`);
  if (sources.length < (type === "news" ? 2 : 1) || sources.some((source) => !/^https:\/\/[^\s/]+\/.+/.test(source))) throw new Error(`${type}: direct HTTPS sources are required.`);
  if ((type === "tools" || type === "tutorial") && !tags.some((tag) => topics.includes(tag))) throw new Error(`${type}: a topic-* tag is required.`);
  if (type === "tools" && !data.tool_name) throw new Error("tools: tool_name is required.");
  if (type === "news" && !isNewsImagePath(data.image)) throw new Error("news: a topic-matched local image is required.");
  if (type === "glossary" && !/^[A-Za-z0-9]/.test(title)) throw new Error("glossary: title must begin with the term.");
  const banned = ["knowledge cutoff", "i don't have access", "i don’t have access", "if you'd like", "if you’d like"];
  if (banned.some((phrase) => markdown.toLowerCase().includes(phrase))) throw new Error(`${type}: AI filler or disclaimer detected.`);
  if (archive.some((entry) => entry.title.toLowerCase() === title.toLowerCase())) throw new Error(`${type}: duplicate title.`);
  const generated = sequences(content);
  if (archive.some((entry) => [...generated].filter((part) => sequences(entry.body).has(part)).length > 3)) throw new Error(`${type}: too similar to an archived post.`);
  return slug;
}

async function run() {
  const due = types.map((type) => ({ type, archive: archiveFor(type) })).filter(({ type, archive }) => {
    const needed = isDue(type, today, archive.filter((entry) => entry.status === "published").map((entry) => entry.publishedAt));
    console.log(`${type}: ${needed ? "due" : "already covered or not scheduled yet"}`);
    return needed;
  });
  if (dryRun || !due.length) return;
  if (!process.env.OPENAI_API_KEY) throw new Error("OPENAI_API_KEY is required when a post is due.");
  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const ask = async (input: string) => cleanMarkdown((await openai.responses.create({ model, tools: [{ type: "web_search" }], input })).output_text);
  for (const { type, archive } of due) {
    const brief = await ask(`${role("project-manager")}\nToday: ${today}. Section: ${type}. ${guidance[type]}\nArchive titles: ${archive.map((entry) => `${entry.title} (${entry.publishedAt})`).join("; ")}\nReturn a concise sourced brief with a distinct angle, or exactly NO_POST.`);
    if (brief === "NO_POST") { console.log(`${type}: PM found no substantive original post; skipping.`); continue; }
    console.log(`${type}: PM brief prepared.`);
    const assignNewsImage = (draft: string) => {
      if (type !== "news") return draft;
      const parsed = matter(draft);
      if (!parsed.data.title) return draft;
      const recent = archive.filter((entry) => entry.status === "published").slice(0, 2).map((entry) => path.basename(entry.image || "", ".jpg") as NewsImageName);
      const usage: Partial<Record<NewsImageName, number>> = {};
      for (const entry of archive) {
        if (!entry.image?.startsWith("/assets/images/news/")) continue;
        const name = path.basename(entry.image, ".jpg") as NewsImageName;
        usage[name] = (usage[name] || 0) + 1;
      }
      const image = newsImagePath(chooseNewsImage(String(parsed.data.title || ""), Array.isArray(parsed.data.tags) ? parsed.data.tags.map(String) : [], recent, usage));
      return /^image:/m.test(draft) ? draft.replace(/^image:.*$/m, `image: ${image}`) : draft.replace(/^---\s*\n/, `---\nimage: ${image}\n`);
    };
    let markdown = await ask(`${role("copywriter")}\nPROJECT MANAGER BRIEF:\n${brief}\n\n${prompt(type, archive)}`);
    if (markdown === "NO_POST") { console.log(`${type}: copywriter found no supported story; skipping.`); continue; }
    markdown = assignNewsImage(markdown);
    const qa = (draft: string) => ask(`${role("qa")}\nToday: ${today}. Section: ${type}. PM brief:\n${brief}\n\nARTICLE:\n${draft}\n\nCheck source pages with web search. Return exactly PASS or REVISE: with concise actionable changes. Do not rewrite the article.`);
    let review = await qa(markdown);
    if (review !== "PASS") {
      console.log(`${type}: QA requested revisions.`);
      markdown = await ask(`${role("copywriter")}\nRevise this full article in Markdown. Address every QA issue without inventing facts. Return NO_POST if evidence is inadequate.\nPM brief:\n${brief}\nQA feedback:\n${review}\nDraft:\n${markdown}`);
      if (markdown === "NO_POST") { console.log(`${type}: revision could not be supported; skipping.`); continue; }
      markdown = assignNewsImage(markdown);
      review = await qa(markdown);
    }
    if (review !== "PASS") { console.log(`${type}: QA did not approve; skipping.`); continue; }
    markdown = await ask(`${role("seo")}\nPM brief:\n${brief}\n\nReturn the complete revised Markdown article, keeping all verified claims and sources intact.\n\n${markdown}`);
    if (markdown === "NO_POST") { console.log(`${type}: SEO editor withheld the post; skipping.`); continue; }
    markdown = assignNewsImage(markdown);
    if (await qa(markdown) !== "PASS") { console.log(`${type}: final QA did not approve; skipping.`); continue; }
    const slug = validate(markdown, type, archive);
    const dir = path.join(contentRoot, type);
    const output = path.join(dir, `${today}-${slug}.md`);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(output, `${markdown}\n`, { flag: "wx" });
    console.log(`Created ${output}`);
  }
}

run().catch((error) => { console.error(error instanceof Error ? error.message : error); process.exitCode = 1; });
