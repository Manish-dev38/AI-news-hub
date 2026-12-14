import { bookmarksService } from "@ainewshub/core";
import { authenticate } from "../../../src/auth/bearer";
import { handle, ok } from "../../../src/http";

export async function GET(request: Request): Promise<Response> {
  return handle(async () => {
    const user = authenticate(request);
    const keyword = new URL(request.url).searchParams.get("q") ?? undefined;
    return ok(await bookmarksService.list(user.id, keyword));
  });
}

export async function POST(request: Request): Promise<Response> {
  return handle(async () => {
    const user = authenticate(request);
    const body = (await request.json()) as { articleId?: string; collection?: string };
    if (!body.articleId) throw new Error("articleId is required");
    return ok(await bookmarksService.add(user.id, body.articleId, body.collection), 201);
  });
}
