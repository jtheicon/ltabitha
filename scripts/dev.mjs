/**
 * One command for local development:
 *
 *   npm run dev
 *
 * 1. Creates .env from .env.example if it's missing.
 * 2. Starts the local database (or reuses one that's already running).
 * 3. Applies any new migrations.
 * 4. Loads sample data the first time (when there are no dresses yet).
 * 5. Starts the Astro dev server (site + API).
 *
 * Ctrl+C stops everything. Data is kept in .data/postgres between runs.
 * If DATABASE_URL points somewhere other than the local database, steps 2–4
 * are skipped and only the dev server starts.
 */
import { spawn } from "node:child_process";
import { copyFileSync, existsSync } from "node:fs";
import path from "node:path";
import postgres from "postgres";
import { LOCAL_DATABASE_URL, LOCAL_DB, startLocalPostgres } from "./lib/local-postgres.mjs";

const bin = (name) => path.resolve("node_modules/.bin", process.platform === "win32" ? `${name}.cmd` : name);
const step = (message) => console.log(`\x1b[35m›\x1b[0m ${message}`);

function run(command, args, env = process.env) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: "inherit", env });
    child.once("exit", (code) => (code === 0 ? resolve() : reject(new Error(`${path.basename(command)} exited with ${code}`))));
    child.once("error", reject);
  });
}

async function hasDresses(url) {
  const sql = postgres(url, { max: 1, onnotice: () => {} });
  try {
    const [{ count }] = await sql`select count(*)::int as count from dress_designs`;
    return count > 0;
  } finally {
    await sql.end({ timeout: 2 });
  }
}

if (!existsSync(".env")) {
  copyFileSync(".env.example", ".env");
  step("Created .env from .env.example");
}
process.loadEnvFile(".env");

const databaseUrl = process.env.DATABASE_URL ?? LOCAL_DATABASE_URL;
const usesLocalDatabase = databaseUrl.includes(`${LOCAL_DB.host}:${LOCAL_DB.port}`) || databaseUrl.includes(`localhost:${LOCAL_DB.port}`);

let database = { stop: async () => {} };

async function shutdown(code = 0) {
  await database.stop();
  // Let the process exit naturally once the database has stopped.
  process.exitCode = code;
}

try {
  if (usesLocalDatabase) {
    step("Starting local database…");
    database = await startLocalPostgres();
    if (database.reused) step("Local database already running — using it");
    else if (database.created) step("Created a new local database in .data/postgres");

    step("Applying migrations…");
    await run(bin("tsx"), ["src/server/db/migrate.ts"], { ...process.env, LOG_LEVEL: "warn" });

    if (!(await hasDresses(databaseUrl))) {
      step("Loading sample data (first run)…");
      await run(bin("tsx"), ["src/server/db/seed.ts"], { ...process.env, LOG_LEVEL: "warn" });
    }
  } else {
    step("DATABASE_URL is not the local database — skipping local setup");
  }
} catch (error) {
  console.error(`\n\x1b[31m✖ Setup failed:\x1b[0m ${error.message}`);
  await shutdown(1);
  process.exit(1);
}

step("Starting the site and API…\n");
const astro = spawn(bin("astro"), ["dev", ...process.argv.slice(2)], { stdio: "inherit" });

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => {
    astro.kill(signal);
  });
}

astro.once("exit", async (code) => {
  if (usesLocalDatabase && !database.reused) step("Stopping local database…");
  await shutdown(code ?? 0);
});
