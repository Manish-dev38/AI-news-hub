import { timingSafeEqual } from "node:crypto";
import { AppError, unauthorized } from "@ainewshub/core";
import type { User } from "@ainewshub/shared";

export const SINGLE_USER_ID = "00000000-0000-4000-8000-000000000001";

export const SINGLE_USER: User = {
  id: SINGLE_USER_ID,
  email: "owner@ai-news-hub.local",
  displayName: "AI News Hub Owner",
  createdAt: "2026-01-01T00:00:00.000Z",
};

function tokensMatch(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

export function authenticate(request: Request): User {
  const secret = process.env.MCP_AUTH_SECRET;
  if (!secret) {
    throw new AppError("AUTH_NOT_CONFIGURED", "MCP_AUTH_SECRET is not configured", 500);
  }
  const header = request.headers.get("authorization");
  if (!header?.startsWith("Bearer ")) throw unauthorized();
  const token = header.slice(7).trim();
  if (!tokensMatch(token, secret)) throw unauthorized();
  return SINGLE_USER;
}
