import { z } from "zod";
import { listNews } from "@ainewshub/core";
import { PaginationSchema } from "@ainewshub/shared";
import { handle, ok } from "../../../src/http";

const NewsQuerySchema = PaginationSchema.extend({
  sourceId: z.string().uuid().optional(),
  category: z.string().optional(),
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
});

export async function GET(request: Request): Promise<Response> {
  return handle(async () => {
    const params = Object.fromEntries(new URL(request.url).searchParams);
    const query = NewsQuerySchema.parse(params);
    return ok(
      await listNews({
        cursor: query.cursor,
        limit: query.limit,
        sourceId: query.sourceId,
        categoryId: query.category,
        from: query.from,
        to: query.to,
      }),
    );
  });
}
