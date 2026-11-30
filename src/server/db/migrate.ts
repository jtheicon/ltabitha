/**
 * Apply pending migrations from ./drizzle/migrations.
 * Run with `npm run db:migrate` (locally and as a release step in production).
 */
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { logger } from "../lib/logger";
import { closeDatabase, getDb } from "./client";

async function main() {
  logger.info("applying database migrations");
  await migrate(getDb(), { migrationsFolder: "./drizzle/migrations" });
  logger.info("migrations complete");
}

main()
  .catch((error) => {
    logger.fatal({ err: error }, "migration failed");
    process.exitCode = 1;
  })
  .finally(closeDatabase);
