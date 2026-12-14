import { describe, expect, it } from "vitest";
import { classifyDuplicate, groupRelated, normalizeUrl } from "./index";

const article = (overrides: Partial<Parameters<typeof classifyDuplicate>[0]> = {}) => ({
  canonicalUrl: "https://openai.com/index/one/",
  normalizedUrl: "openai.com/index/one",
  fingerprint: "fp-one",
  title: "OpenAI releases a new model",
  sourceId: "source-a",
  ...overrides,
});

describe("deduplication", () => {
  it("normalizes tracking parameters and trailing slashes", () => {
    expect(normalizeUrl("https://www.OpenAI.com/index/one/?utm_source=x#top")).toBe("openai.com/index/one");
  });

  it("treats an identical canonical URL as a duplicate", () => {
    expect(classifyDuplicate(article(), article())).toBe("duplicate");
  });

  it("treats an identical fingerprint as a duplicate", () => {
    expect(
      classifyDuplicate(article({ canonicalUrl: "https://other.com/a", normalizedUrl: "other.com/a" }), article()),
    ).toBe("duplicate");
  });

  it("keeps distinct publisher records for the same event as related", () => {
    const other = article({
      canonicalUrl: "https://the-decoder.com/openai-new-model/",
      normalizedUrl: "the-decoder.com/openai-new-model",
      fingerprint: "fp-two",
      sourceId: "source-b",
      title: "OpenAI launches new model",
    });
    expect(classifyDuplicate(other, article())).toBe("related");
  });

  it("returns new for unrelated articles", () => {
    expect(
      classifyDuplicate(
        article({
          title: "Robot vacuum launched",
          fingerprint: "x",
          canonicalUrl: "https://other.com/robot/",
          normalizedUrl: "other.com/robot",
        }),
        article(),
      ),
    ).toBe("new");
  });

  it("groups related coverage without merging publisher records", () => {
    const groups = groupRelated([
      article(),
      article({ canonicalUrl: "https://the-decoder.com/openai-new-model/", normalizedUrl: "the-decoder.com/openai-new-model", fingerprint: "two", sourceId: "b", title: "OpenAI launches new model" }),
    ]);
    expect(groups).toHaveLength(1);
    expect(groups[0].sourceIds).toHaveLength(2);
  });
});
