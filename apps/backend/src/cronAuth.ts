import { timingSafeEqual } from "node:crypto";
import { AppError } from "@ainewshub/core";

export function requireCron(request: Request): void {
  const secret = process.env.CRON_SECRET;
  if (!secret) throw new AppError("CRON_NOT_CONFIGURED", "CRON_SECRET is not configured", 500);
  const header = request.headers.get("authorization");
  const token = header?.startsWith("Bearer ") ? header.slice(7).trim() : "";
  const a = Buffer.from(token);
  const b = Buffer.from(secret);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    throw new AppError("UNAUTHORIZED", "Invalid cron secret", 401);
  }
}
