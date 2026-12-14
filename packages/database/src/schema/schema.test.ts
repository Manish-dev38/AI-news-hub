import { getTableConfig } from "drizzle-orm/pg-core";
import { describe, expect, it } from "vitest";
import { articles, articleVerifications, claims, sources } from "./index";

describe("database schema", () => {
  it("preserves original URLs and indexes publication dates", () => {
    const config = getTableConfig(articles);
    expect(config.columns.map((c) => c.name)).toContain("original_url");
    expect(config.indexes.some((i) => i.config.name?.includes("published"))).toBe(true);
  });

  it("links claims to articles with a cascading foreign key", () => {
    const config = getTableConfig(claims);
    const fk = config.foreignKeys.find((f) => f.reference().foreignTable === articles);
    expect(fk).toBeDefined();
    expect(fk?.onDelete).toBe("cascade");
  });

  it("gives core tables UUID primary keys", () => {
    for (const table of [sources, articles, claims, articleVerifications]) {
      const config = getTableConfig(table);
      expect(config.columns.some((c) => c.name === "id" && c.getSQLType() === "uuid")).toBe(true);
    }
  });
});
