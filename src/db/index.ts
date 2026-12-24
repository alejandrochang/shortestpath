import "server-only";
import { attachDatabasePool } from "@vercel/functions";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

let database: NodePgDatabase<typeof schema> | undefined;

/** Connects on first use, so the site still builds without a database. */
export function db() {
  if (!database) {
    if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");
    const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 5, connectionTimeoutMillis: 8000 });
    attachDatabasePool(pool);
    database = drizzle(pool, { schema, casing: "snake_case" });
  }
  return database;
}
