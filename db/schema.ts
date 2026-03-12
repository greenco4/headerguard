import { pgTable, uuid, text, smallint, jsonb, timestamp, index } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export const scans = pgTable(
  "scans",
  {
    id: uuid("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    url: text("url").notNull(),
    score: smallint("score").notNull(),
    grade: text("grade").notNull(),
    headers: jsonb("headers").notNull(),
    results: jsonb("results").notNull(),
    ipHash: text("ip_hash").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  },
  (table) => [
    index("idx_scans_ip_hash").on(table.ipHash),
    index("idx_scans_created_at").on(table.createdAt),
    index("idx_scans_url").on(table.url),
  ]
);
