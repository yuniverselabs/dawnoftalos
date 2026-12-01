import { topics, type Topic } from "@/lib/topic-config";

const acronymLabels: Record<string, string> = {
  ai: "AI", llm: "LLM", rag: "RAG", agi: "AGI", eu: "EU", us: "US",
  chatgpt: "ChatGPT", openai: "OpenAI", cybersecurity: "Cybersecurity",
};

export function tagLabel(slug: string) {
  if (slug in topics) return topics[slug as Topic];
  return slug.split("-").map((part) => acronymLabels[part] || part.charAt(0).toUpperCase() + part.slice(1)).join(" ");
}
