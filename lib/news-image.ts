const imageRoot = "/assets/images/news/";

export const newsImageNames = [
  "models", "model-architecture", "search", "search-variation", "documents",
  "policy", "ethics", "security", "security-variation", "family", "science",
  "climate", "creative", "creative-variation", "work", "audio", "compute",
  "coding", "consumer", "consumer-variation", "provenance", "robotics",
] as const;

export type NewsImageName = typeof newsImageNames[number];

const choices: Record<string, NewsImageName[]> = {
  robotics: ["robotics"],
  climate: ["climate"],
  family: ["family"],
  security: ["security", "security-variation"],
  provenance: ["provenance"],
  policy: ["policy"],
  ethics: ["ethics", "policy"],
  creative: ["creative", "creative-variation"],
  audio: ["audio"],
  coding: ["coding"],
  compute: ["compute", "model-architecture"],
  science: ["science"],
  documents: ["documents", "search"],
  search: ["search", "search-variation"],
  work: ["work"],
  consumer: ["consumer", "consumer-variation"],
  models: ["models", "model-architecture"],
};

export function newsImageTopic(title: string, tags: string[] = []): string {
  const text = `${title} ${tags.join(" ")}`.toLowerCase();
  const normalizedTags = new Set(tags.map((tag) => tag.toLowerCase()));
  if (normalizedTags.has("enterprise") && /\b(search|rag|retrieval)\b/.test(text)) return "search";
  if (normalizedTags.has("enterprise")) return "work";
  if (["models", "open-weights", "llama"].some((tag) => normalizedTags.has(tag))) return "models";
  if (normalizedTags.has("integrations")) return "consumer";
  if (/\b(course|curriculum)\b/.test(text)) return "documents";
  if (/model family|family of ai models|small.*open models|deep think|faster agents|reaches paying developers/.test(text)) return "models";
  if (/personal context/.test(text)) return "consumer";
  if (/low.code.*automation|agentic workflows/.test(text)) return "work";
  if (/robot dog|robotics/.test(text)) return "robotics";
  if (/wildfire|firesat|flood|weather|forecast/.test(text)) return "climate";
  if (/\b(child|children|teen|parents?|families|family|wellbeing)\b|sensitive chat/.test(text)) return "family";
  if (/cyber|\bsecurity\b|malicious code|attackers|fourth incident|red.team/.test(text)) return "security";
  if (/ai act|european negotiator|rules|law|policy|election|disclose|governance/.test(text)) return "policy";
  if (/synthid|watermark|provenance|deepfake|ai.created media/.test(text)) return "provenance";
  if (/feel anything|conscious|ethic|safety|alignment|control\?/.test(text)) return "ethics";
  if (/video|image generation|image editing|image models|photo|dall|veo|flow gives|nano banana|creative/.test(text)) return "creative";
  if (/translate|translation|voice|audio|speech|spoken|transcrib/.test(text)) return "audio";
  if (/\b(code|coding|developers?|terminal|cli|programming)\b|function calling/.test(text)) return "coding";
  if (/ironwood|inference|cost of running|laptops|hardware|infrastructure/.test(text)) return "compute";
  if (/alphafold|health ai|molecular|quantum|scientific|science/.test(text)) return "science";
  if (/notebook|linked report|source check|research table|document|literature|study|skills course|learning course/.test(text)) return "documents";
  if (/\bsearch\b|lens|\brag\b|retrieval|vector database|knowledge discovery/.test(text)) return "search";
  if (/\b(enterprise|workplace|work|jobs|teams|productivity|workflow|automation|agents?|gmail|meeting)\b/.test(text)) return "work";
  if (/\b(iphone|android|pixel|mobile|maps|chrome|shopping|apps?|browser|assistants?)\b/.test(text)) return "consumer";
  return "models";
}

export function chooseNewsImage(title: string, tags: string[] = [], recent: NewsImageName[] = [], usage: Partial<Record<NewsImageName, number>> = {}): NewsImageName {
  const options = choices[newsImageTopic(title, tags)];
  return [...options].sort((a, b) => Number(recent.includes(a)) * 100 - Number(recent.includes(b)) * 100 || (usage[a] || 0) - (usage[b] || 0))[0];
}

export function newsImagePath(name: NewsImageName): string {
  return `${imageRoot}${name}.jpg`;
}

export function isNewsImagePath(value: unknown): boolean {
  return typeof value === "string" && newsImageNames.some((name) => value === newsImagePath(name));
}

export function imageFitsNewsStory(title: string, tags: string[], image: string): boolean {
  return choices[newsImageTopic(title, tags)].some((name) => image === newsImagePath(name));
}
