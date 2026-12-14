import { getArticle, notFound } from "@ainewshub/core";
import { handle, ok } from "../../../../src/http";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }): Promise<Response> {
  return handle(async () => {
    const { id } = await params;
    const article = await getArticle(id);
    if (!article) throw notFound("Article");
    return ok(article);
  });
}
