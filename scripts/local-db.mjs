/**
 * Run only the local database (without the site), e.g. to use `npm run db:studio`
 * on its own. Most of the time `npm run dev` is all you need.
 *
 *   npm run db:local
 */
import { LOCAL_DATABASE_URL, startLocalPostgres } from "./lib/local-postgres.mjs";

const database = await startLocalPostgres();
if (database.reused) {
  console.log("The local database is already running (probably from `npm run dev`).");
  process.exit(0);
}

console.log(`Local database running: ${LOCAL_DATABASE_URL}`);
console.log("Press Ctrl+C to stop.");

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, async () => {
    await database.stop();
    process.exit(0);
  });
}
