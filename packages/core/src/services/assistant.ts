import type { LLMProvider } from "./llm";
import type { Article } from "@ainewshub/shared";

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface ChatResult {
  answer: string;
  citations: { articleId: string; url: string }[];
}

export interface ChatDeps {
  listArticles: () => Promise<Article[]>;
  llm: LLMProvider | null;
}

const URL_PATTERN = /https?:\/\/[^\s)]+/gi;

export async function chat(messages: ChatMessage[], _userId: string, deps: ChatDeps): Promise<ChatResult> {
  const articles = await deps.listArticles();
  if (!articles.length) {
    return { answer: "No news data is available to answer from yet.", citations: [] };
  }

  const citations = articles.map((article) => ({ articleId: article.id, url: article.originalUrl }));
  const allowed = new Set(citations.map((citation) => citation.url));
  const context = articles.map((a) => `- ${a.title} (${a.originalUrl}) ${a.excerpt ?? ""}`).join("\n");

  let answer: string;
  if (deps.llm?.available) {
    const question = [...messages].reverse().find((message) => message.role === "user")?.content ?? "";
    const result = await deps.llm.generateText(`Question: ${question}\n\nNews records:\n${context}\n\nAnswer using only these records.`, {
      system: "Cite only URLs present in the supplied records. Never invent a headline or URL.",
    });
    answer = result.text || context;
  } else {
    answer = `Here is what I found in the latest records:\n${context}`;
  }

  answer = answer.replace(URL_PATTERN, (url) => (allowed.has(url) ? url : "[link removed]"));
  const used = new Set(answer.match(URL_PATTERN) ?? []);
  return { answer, citations: citations.filter((citation) => used.has(citation.url)) };
}
