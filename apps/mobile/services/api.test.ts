import { afterEach, describe, expect, it } from "vitest";
import { buildUrl } from "./api";

afterEach(() => {
  delete process.env.EXPO_PUBLIC_API_BASE_URL;
});

describe("mobile API client", () => {
  it("builds URLs against the configured base without a trailing slash", () => {
    process.env.EXPO_PUBLIC_API_BASE_URL = "https://api.example.com/";
    expect(buildUrl("/api/news")).toBe("https://api.example.com/api/news");
  });

  it("omits undefined query parameters", () => {
    process.env.EXPO_PUBLIC_API_BASE_URL = "https://api.example.com";
    const url = new URL(buildUrl("/api/news", { limit: 20, cursor: undefined }));
    expect(url.searchParams.get("limit")).toBe("20");
    expect(url.searchParams.has("cursor")).toBe(false);
  });
});
