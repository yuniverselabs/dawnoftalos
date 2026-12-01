import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { remark } from "remark";
import html from "remark-html";
import type { Root } from "mdast";
import { collectionNames, type Collection } from "@/config/site";

export type ContentItem = {
  slug: string;
  type: Collection | "page";
  title: string;
  excerpt: string;
  publishedAt: string;
  status: string;
  seoTitle?: string;
  seoDescription?: string;
  categories: string[];
  tags: string[];
  sources: string[];
  image?: string;
  toolName?: string;
  content: string;
};

const contentRoot = path.join(process.cwd(), "content");

function strings(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String);
  if (typeof value === "string") return value.split(",").map((item) => item.trim()).filter(Boolean);
  return [];
}

function dateString(value: unknown): string {
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value.toISOString().slice(0, 10);
  return value ? String(value).slice(0, 10) : "";
}

function readFile(filePath: string, fallbackType: ContentItem["type"]): ContentItem {
  const source = fs.readFileSync(filePath, "utf8");
  const { data, content } = matter(source);
  return {
    slug: String(data.slug || path.basename(filePath, ".md")),
    type: (data.type || fallbackType) as ContentItem["type"],
    title: String(data.title || "Untitled"),
    excerpt: String(data.excerpt || data.summary || ""),
    publishedAt: dateString(data.published_at || data.date),
    status: String(data.status || "published"),
    seoTitle: data.seo_title ? String(data.seo_title) : undefined,
    seoDescription: data.seo_description ? String(data.seo_description) : undefined,
    categories: strings(data.categories),
    tags: strings(data.tags),
    sources: strings(data.sources),
    image: data.image ? String(data.image) : undefined,
    toolName: data.tool_name ? String(data.tool_name) : undefined,
    content,
  };
}

export function getCollection(type: Collection): ContentItem[] {
  const dir = path.join(contentRoot, type);
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir)
    .filter((file) => file.endsWith(".md"))
    .map((file) => readFile(path.join(dir, file), type))
    .filter((item) => item.status === "published")
    .sort((a, b) => type === "glossary"
      ? a.title.localeCompare(b.title, "en-US", { sensitivity: "base" })
      : b.publishedAt.localeCompare(a.publishedAt) || a.title.localeCompare(b.title));
}

export function getItem(type: Collection, slug: string) {
  return getCollection(type).find((item) => item.slug === slug) ?? null;
}

export function getAllEditorialContent() {
  return collectionNames.flatMap(getCollection);
}

export function getPage(slug: string) {
  const filePath = path.join(contentRoot, "pages", `${slug}.md`);
  return fs.existsSync(filePath) ? readFile(filePath, "page") : null;
}

export function getPages() {
  const dir = path.join(contentRoot, "pages");
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((file) => file.endsWith(".md"))
    .map((file) => readFile(path.join(dir, file), "page"));
}

export async function renderMarkdown(item: ContentItem) {
  const escapedTitle = item.title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const withoutDuplicateTitle = item.content.replace(new RegExp(`^#\\s+${escapedTitle}\\s*\\n+`, "i"), "");
  const targets = editorialLinkTargets(item);
  return String(await remark().use(() => (tree: Root) => linkEditorialMentions(tree, targets)).use(html).process(withoutDuplicateTitle));
}

type LinkTarget = { phrase: string; url: string; kind: "glossary" | "tools" };
type MarkdownNode = { type: string; value?: string; url?: string; children?: MarkdownNode[] };

function editorialLinkTargets(item: ContentItem): LinkTarget[] {
  if (!["news", "tools", "tutorial"].includes(item.type)) return [];
  const glossary = getCollection("glossary");
  const targets: LinkTarget[] = glossary
    .filter((term) => term.slug !== item.slug && term.title.length >= 9)
    .map((term) => ({ phrase: term.title, url: `/glossary/${term.slug}/`, kind: "glossary" }));
  const aliases: Record<string, string[]> = {
    "artificial-intelligence": ["AI"],
    "artificial-general-intelligence": ["AGI"],
    "large-language-model": ["large language model", "LLM", "LLMs"],
    "what-is-a-retrieval-augmented-generation-system": ["retrieval-augmented generation", "retrieval augmented generation", "RAG"],
    "model-context-protocol": ["MCP"],
    "ai-agent": ["AI agents", "AI agent"],
    "autonomous-agent": ["autonomous agents"],
    "generative-ai": ["generative AI"],
    "content-provenance": ["provenance"],
    "ai-watermark": ["watermark", "watermarks"],
    "human-in-the-loop": ["human review", "human approval"],
    "prompt": ["prompt", "prompts"],
    "ai-model": ["AI model", "AI models"],
    "inference": ["inference"],
    "latency": ["latency"],
    "optical-character-recognition": ["OCR"],
    "hallucination": ["hallucinations"],
    "deepfake": ["deepfakes"],
    "embedding": ["embeddings"],
    "neural-network": ["neural networks"],
    "context-window": ["context windows"],
    "fine-tuning": ["fine tuning"],
  };
  for (const term of glossary) {
    if (term.slug === item.slug) continue;
    for (const phrase of aliases[term.slug] || []) targets.push({ phrase, url: `/glossary/${term.slug}/`, kind: "glossary" });
  }
  const byTool = new Map<string, ContentItem>();
  for (const guide of [...getCollection("tools")].reverse()) {
    if (guide.toolName && !byTool.has(guide.toolName)) byTool.set(guide.toolName, guide);
  }
  for (const [name, guide] of byTool) {
    if (item.type === "tools" && item.slug === guide.slug) continue;
    targets.push({ phrase: name, url: `/tools/${guide.slug}/`, kind: "tools" });
  }
  return targets.sort((a, b) => b.phrase.length - a.phrase.length);
}

function linkEditorialMentions(tree: Root, targets: LinkTarget[]) {
  if (!targets.length) return;
  const escaped = targets.map(({ phrase }) => phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const matcher = new RegExp(`(?<![\\w])(?:${escaped.join("|")})(?![\\w])`, "gi");
  const lookup = new Map(targets.map((target) => [target.phrase.toLowerCase(), target]));
  const used = new Set<string>();
  const counts = { glossary: 0, tools: 0 };
  const limits = { glossary: 4, tools: 2 };

  function visit(node: MarkdownNode) {
    if (!node.children || ["heading", "link", "linkReference", "image", "code", "inlineCode", "html"].includes(node.type)) return;
    const next: MarkdownNode[] = [];
    for (const child of node.children) {
      if (child.type !== "text" || !child.value) {
        visit(child);
        next.push(child);
        continue;
      }
      const value = child.value;
      let cursor = 0;
      matcher.lastIndex = 0;
      for (const match of value.matchAll(matcher)) {
        const target = lookup.get(match[0].toLowerCase());
        if (!target || used.has(target.url) || counts[target.kind] >= limits[target.kind]) continue;
        const at = match.index;
        if (at > cursor) next.push({ type: "text", value: value.slice(cursor, at) });
        next.push({ type: "link", url: target.url, children: [{ type: "text", value: match[0] }] });
        cursor = at + match[0].length;
        used.add(target.url);
        counts[target.kind] += 1;
      }
      if (cursor < value.length) next.push({ type: "text", value: value.slice(cursor) });
    }
    node.children = next;
  }
  visit(tree as unknown as MarkdownNode);
}

export function formatDate(date: string) {
  if (!date) return "";
  return new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));
}
