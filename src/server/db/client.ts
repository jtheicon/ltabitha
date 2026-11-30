import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { env, getDatabaseConfig } from "../config/env";
import { logger } from "../lib/logger";
import * as schema from "./schema";

export type Database = PostgresJsDatabase<typeof schema>;

type Connection = { db: Database; sql: postgres.Sql };

/**
 * Lazily-created connection pool. In development the pool is cached on
 * globalThis so hot reloads don't open a new pool on every file change.
 */
const globalCache = globalThis as typeof globalThis & { __loveTabithaDb?: Connection };

function connect(): Connection {
  const config = getDatabaseConfig();
  const sql = postgres(config.url, {
    max: config.poolMax,
    ssl: config.ssl === "require" ? "require" : false,
    idle_timeout: 20,
    connect_timeout: 10,
    prepare: config.prepare,
    connection: { application_name: env.appName },
    onnotice: () => {},
  });
  const db = drizzle(sql, {
    schema,
    casing: "snake_case",
    logger: env.logLevel === "trace"
      ? { logQuery: (query, params) => logger.trace({ query, params: params.length }, "sql") }
      : false,
  });
  return { db, sql };
}

function connection(): Connection {
  if (env.isProduction) {
    return (moduleConnection ??= connect());
  }
  return (globalCache.__loveTabithaDb ??= connect());
}

let moduleConnection: Connection | undefined;

/** The Drizzle database instance. Use only from repositories. */
export function getDb(): Database {
  return connection().db;
}

/** Cheap connectivity check used by the health endpoint. */
export async function pingDatabase(timeoutMs = 2000): Promise<number> {
  const startedAt = performance.now();
  const { sql } = connection();
  await Promise.race([
    sql`select 1`,
    new Promise((_, reject) => setTimeout(() => reject(new Error("Database ping timed out")), timeoutMs)),
  ]);
  return Math.round(performance.now() - startedAt);
}

/** Close the pool (used by CLI scripts so the process can exit). */
export async function closeDatabase(): Promise<void> {
  const current = moduleConnection ?? globalCache.__loveTabithaDb;
  moduleConnection = undefined;
  globalCache.__loveTabithaDb = undefined;
  await current?.sql.end({ timeout: 5 });
}
