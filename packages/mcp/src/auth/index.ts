import { timingSafeEqual } from "node:crypto";
import { AppError } from "@ainewshub/core";
import type { User } from "@ainewshub/shared";

export const MCP_USER_ID = "00000000-0000-4000-8000-000000000001";

export function verifyBearer(request: Request): User {
  const secret = process.env.MCP_AUTH_SECRET;
  if (!secret) throw new AppError("AUTH_NOT_CONFIGURED", "MCP_AUTH_SECRET is not configured", 500);
  const header = request.headers.get("authorization");
  if (!header?.startsWith("Bearer ")) throw new AppError("UNAUTHORIZED", "Authentication required", 401);
  const token = Buffer.from(header.slice(7).trim());
  const expected = Buffer.from(secret);
  if (token.length !== expected.length || !timingSafeEqual(token, expected)) {
    throw new AppError("UNAUTHORIZED", "Invalid bearer token", 401);
  }
  return {
    id: MCP_USER_ID,
    email: "owner@ai-news-hub.local",
    displayName: "AI News Hub Owner",
    createdAt: "2026-01-01T00:00:00.000Z",
  };
}
