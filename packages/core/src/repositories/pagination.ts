export interface Cursor {
  publishedAt: string;
  id: string;
}

export function encodeCursor(cursor: Cursor): string {
  return Buffer.from(`${cursor.publishedAt}|${cursor.id}`, "utf8").toString("base64url");
}

export function decodeCursor(value?: string | null): Cursor | null {
  if (!value) return null;
  try {
    const [publishedAt, id] = Buffer.from(value, "base64url").toString("utf8").split("|");
    if (!publishedAt || !id) return null;
    return { publishedAt, id };
  } catch {
    return null;
  }
}
