export class AppError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly status: number = 500,
  ) {
    super(message);
    this.name = "AppError";
  }
}

export const notFound = (what: string) => new AppError("NOT_FOUND", `${what} not found`, 404);
export const unauthorized = () => new AppError("UNAUTHORIZED", "Authentication required", 401);
export const badRequest = (message: string) => new AppError("BAD_REQUEST", message, 400);
