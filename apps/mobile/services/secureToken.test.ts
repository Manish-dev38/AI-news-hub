import { describe, expect, it, vi } from "vitest";

vi.mock("expo-secure-store", () => ({
  getItemAsync: vi.fn(),
  setItemAsync: vi.fn(),
  deleteItemAsync: vi.fn(),
}));

import { authHeaders } from "./secureToken";

describe("mobile auth headers", () => {
  it("omits the header when no token is stored", () => {
    expect(authHeaders(null)).toEqual({});
  });

  it("sends a bearer token when one is stored", () => {
    expect(authHeaders("secret")).toEqual({ Authorization: "Bearer secret" });
  });
});
