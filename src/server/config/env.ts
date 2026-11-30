import { existsSync } from "node:fs";
import { z } from "zod";

/**
 * Environment configuration.
 *
 * - Values come from the real process environment first, then from a local
 *   `.env` file if one exists (existing variables are never overridden).
 * - Validation is split so that importing the logger never requires database
 *   secrets: `env` (runtime basics) is validated eagerly, while
 *   `getDatabaseConfig()` is validated on first database use. This keeps
 *   `astro build` working in CI without a DATABASE_URL.
 */

if (existsSync(".env")) {
  process.loadEnvFile(".env");
}

const runtimeSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  LOG_LEVEL: z
    .enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"])
    .optional(),
  APP_NAME: z.string().min(1).default("love-tabitha-api"),
});

const databaseSchema = z.object({
  DATABASE_URL: z
    .string({ error: "DATABASE_URL is required" })
    .url("DATABASE_URL must be a valid connection URL")
    .refine(
      (value) => value.startsWith("postgres://") || value.startsWith("postgresql://"),
      "DATABASE_URL must be a postgres:// or postgresql:// URL",
    ),
  DATABASE_POOL_MAX: z.coerce.number().int().min(1).max(100).optional(),
  DATABASE_SSL: z.enum(["disable", "require"]).optional(),
  DATABASE_PREPARE: z.enum(["true", "false"]).optional(),
});

function formatIssues(error: z.ZodError) {
  return error.issues.map((issue) => `  - ${issue.path.join(".") || "(root)"}: ${issue.message}`).join("\n");
}

function parseOrThrow<T extends z.ZodType>(schema: T, label: string): z.infer<T> {
  const result = schema.safeParse(process.env);
  if (!result.success) {
    throw new Error(`Invalid ${label} configuration:\n${formatIssues(result.error)}`);
  }
  return result.data;
}

const runtime = parseOrThrow(runtimeSchema, "runtime");
const isProduction = runtime.NODE_ENV === "production";

export const env = {
  nodeEnv: runtime.NODE_ENV,
  isProduction,
  isDevelopment: runtime.NODE_ENV === "development",
  isTest: runtime.NODE_ENV === "test",
  appName: runtime.APP_NAME,
  logLevel: runtime.LOG_LEVEL ?? (isProduction ? "info" : "debug"),
} as const;

export type DatabaseConfig = {
  url: string;
  poolMax: number;
  ssl: "disable" | "require";
  /** Named prepared statements. Disable for transaction-mode poolers (Supabase port 6543, PgBouncer). */
  prepare: boolean;
};

let databaseConfig: DatabaseConfig | undefined;

export function getDatabaseConfig(): DatabaseConfig {
  if (databaseConfig) return databaseConfig;
  const parsed = parseOrThrow(databaseSchema, "database");
  databaseConfig = {
    url: parsed.DATABASE_URL,
    poolMax: parsed.DATABASE_POOL_MAX ?? (isProduction ? 10 : 5),
    // Hosted Postgres (Supabase, Neon, RDS) expects TLS; the local dev server does not support it.
    ssl: parsed.DATABASE_SSL ?? (isProduction ? "require" : "disable"),
    prepare: parsed.DATABASE_PREPARE !== "false",
  };
  return databaseConfig;
}
