import type { Article, EntityExtraction } from "@ainewshub/shared";

const COMPANIES = ["OpenAI", "Google DeepMind", "DeepMind", "Anthropic", "Mistral AI", "NVIDIA", "Hugging Face", "Meta", "Google", "Microsoft", "Ollama", "xAI"];
const MODEL_PATTERN = /\b(GPT-?\d[\w.-]*|Gemini\s?\d[\w.-]*|Claude\s?[\w.-]+|Llama\s?\d[\w.-]*|Mistral\s?[\w.-]*|Grok\s?\d?[\w.-]*|Qwen[\w.-]*)\b/gi;

export function extractEntities(article: Article): Omit<EntityExtraction, "id" | "createdAt">[] {
  const text = `${article.title} ${article.excerpt ?? ""}`;
  const found: Omit<EntityExtraction, "id" | "createdAt">[] = [];
  for (const name of COMPANIES) {
    if (new RegExp(`\\b${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(text)) {
      found.push({ articleId: article.id, name, kind: "company", confidence: 1 });
    }
  }
  for (const match of text.matchAll(MODEL_PATTERN)) {
    found.push({ articleId: article.id, name: match[0], kind: "model", confidence: 0.9 });
  }
  return found;
}
