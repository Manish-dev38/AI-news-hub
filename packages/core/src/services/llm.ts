import type { z } from "zod";
import type { LlmRole } from "@ainewshub/shared";
import { OpenAICompatibleProvider } from "../providers/openai-compatible";

export interface TextResult {
  text: string;
  available: boolean;
  provider: string;
  model: string;
}

export interface StructuredResult<T> {
  data: T | null;
  available: boolean;
  provider: string;
  model: string;
  error?: string;
}

export interface LLMProvider {
  readonly name: string;
  readonly model: string;
  readonly available: boolean;
  generateText(prompt: string, opts?: { system?: string }): Promise<TextResult>;
  generateStructured<T>(schema: z.ZodType<T>, prompt: string, opts?: { system?: string }): Promise<StructuredResult<T>>;
  summarize(text: string): Promise<TextResult>;
  extractClaims(text: string): Promise<StructuredResult<unknown[]>>;
  analyzeEvidence(claim: string, evidence: string): Promise<TextResult>;
}

export class NullProvider implements LLMProvider {
  readonly name = "null";
  readonly model = "none";
  readonly available = false;

  async generateText(_prompt?: string, _opts?: { system?: string }): Promise<TextResult> {
    return { text: "", available: false, provider: this.name, model: this.model };
  }

  async generateStructured<T>(_schema?: z.ZodType<T>, _prompt?: string, _opts?: { system?: string }): Promise<StructuredResult<T>> {
    return { data: null, available: false, provider: this.name, model: this.model, error: "LLM unavailable" };
  }

  async summarize(_text?: string): Promise<TextResult> {
    return this.generateText();
  }

  async extractClaims(_text?: string): Promise<StructuredResult<unknown[]>> {
    return this.generateStructured<unknown[]>();
  }

  async analyzeEvidence(_claim?: string, _evidence?: string): Promise<TextResult> {
    return this.generateText();
  }
}

const ROLE_ENV: Record<LlmRole, string> = {
  cheap: "LLM_MODEL_CHEAP",
  claim: "LLM_MODEL_CLAIM",
  evidence: "LLM_MODEL_EVIDENCE",
  reasoning: "LLM_MODEL_REASONING",
  digest: "LLM_MODEL_DIGEST",
};

export function getLLMProvider(role: LlmRole): LLMProvider {
  const apiKey = process.env.LLM_API_KEY;
  if (!apiKey) return new NullProvider();
  const model = process.env[ROLE_ENV[role]] || process.env.LLM_MODEL || "gpt-4o-mini";
  const fallbacks = [process.env.LLM_MODEL_FALLBACK_1, process.env.LLM_MODEL_FALLBACK_2].filter(
    (value): value is string => Boolean(value),
  );
  return new OpenAICompatibleProvider(apiKey, model, process.env.LLM_BASE_URL, role, fallbacks);
}
