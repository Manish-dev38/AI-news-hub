import { bookmarksService } from "@ainewshub/core";
import { authenticate } from "../../../../src/auth/bearer";
import { handle, ok } from "../../../../src/http";

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }): Promise<Response> {
  return handle(async () => {
    const user = authenticate(request);
    const { id } = await params;
    return ok(await bookmarksService.remove(user.id, id));
  });
}
