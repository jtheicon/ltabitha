/**
 * Delete the local database so the next `npm run dev` starts fresh with sample data.
 *
 *   npm run db:reset
 */
import { existsSync, rmSync } from "node:fs";
import { LOCAL_DB, isPortInUse } from "./lib/local-postgres.mjs";

if (await isPortInUse()) {
  console.error("The local database is running. Stop `npm run dev` (Ctrl+C) first, then run this again.");
  process.exit(1);
}

if (existsSync(LOCAL_DB.dataDir)) {
  rmSync(LOCAL_DB.dataDir, { recursive: true, force: true });
  console.log("Local database deleted. Run `npm run dev` to start fresh with sample data.");
} else {
  console.log("Nothing to reset. Run `npm run dev` to create the local database.");
}
