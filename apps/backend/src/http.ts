import { ZodError } from "zod";
import type { ApiResponse } from "@ainewshub/shared";
import { AppError } from "@ainewshub/core";

export function ok<T>(data: T, status = 200): Response {
  return Response.json({ ok: true, data } satisfies ApiResponse<T>, { status });
}

export function fail(error: AppError | Error): Response {
  const appError =
    error instanceof AppError
      ? error
      : error instanceof ZodError
        ? new AppError("INVALID_REQUEST", error.issues.map((i) => i.message).join(", "), 400)
        : new AppError("INTERNAL", error.message, 500);
  return Response.json(
    { ok: false, error: { code: appError.code, message: appError.message } } satisfies ApiResponse<never>,
    { status: appError.status },
  );
}

export async function handle(fn: () => Promise<Response>): Promise<Response> {
  try {
    return await fn();
  } catch (error) {
    return fail(error as Error);
  }
}
