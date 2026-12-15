import { afterEach, describe, expect, it, vi } from "vitest";
import { getLLMProvider, NullProvider } from "./llm";
import { OpenAICompatibleProvider } from "../providers/openai-compatible";

afterEach(() => {
  delete process.env.LLM_API_KEY;
  delete process.env.LLM_MODEL;
  delete process.env.LLM_MODEL_REASONING;
  delete process.env.LLM_MODEL_FALLBACK_1;
  delete process.env.LLM_MODEL_FALLBACK_2;
  vi.unstubAllGlobals();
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

  it("reads the two configured fallback models", () => {
    process.env.LLM_API_KEY = "test-key";
    process.env.LLM_MODEL = "primary";
    process.env.LLM_MODEL_FALLBACK_1 = "backup-one";
    process.env.LLM_MODEL_FALLBACK_2 = "backup-two";
    const provider = getLLMProvider("claim") as OpenAICompatibleProvider;
    expect(provider.fallbackModels).toEqual(["backup-one", "backup-two"]);
  });

  it("uses a fallback model when the primary request fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(new Response("unavailable", { status: 503 }))
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({ choices: [{ message: { content: "from fallback" } }], usage: {} }),
            { status: 200 },
          ),
        ),
    );
    const provider = new OpenAICompatibleProvider("key", "primary", "https://example.com/v1", "claim", ["backup-one"]);
    const result = await provider.generateText("hello");
    expect(result.text).toBe("from fallback");
    expect(result.model).toBe("backup-one");
  });
});
