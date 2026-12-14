import { afterEach, describe, expect, it } from "vitest";
import { getLLMProvider, NullProvider } from "./llm";

afterEach(() => {
  delete process.env.LLM_API_KEY;
  delete process.env.LLM_MODEL;
  delete process.env.LLM_MODEL_REASONING;
});

describe("LLM provider selection", () => {
  it("returns a null provider when no API key is configured", () => {
    expect(getLLMProvider("claim")).toBeInstanceOf(NullProvider);
  });

  it("returns a null provider result instead of throwing", async () => {
    const result = await new NullProvider().generateText("hello");
    expect(result.text).toBe("");
    expect(result.available).toBe(false);
  });

  it("selects the model configured for the requested role", () => {
    process.env.LLM_API_KEY = "test-key";
    process.env.LLM_MODEL = "fallback-model";
    process.env.LLM_MODEL_REASONING = "reasoning-model";
    const provider = getLLMProvider("reasoning");
    expect(provider.model).toBe("reasoning-model");
  });

  it("falls back to the general model for an unconfigured role", () => {
    process.env.LLM_API_KEY = "test-key";
    process.env.LLM_MODEL = "fallback-model";
    expect(getLLMProvider("digest").model).toBe("fallback-model");
  });
});
