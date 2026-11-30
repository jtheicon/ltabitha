/**
 * Local PostgreSQL for development, using the native binaries shipped in the
 * `embedded-postgres` dev dependency. No Docker or system install required.
 */
import EmbeddedPostgres from "embedded-postgres";
import { existsSync, mkdirSync } from "node:fs";
import net from "node:net";
import path from "node:path";

export const LOCAL_DB = {
  host: "127.0.0.1",
  port: Number(process.env.LOCAL_DB_PORT ?? 54329),
  user: "postgres",
  password: "postgres",
  database: "love_tabitha",
  dataDir: path.resolve(".data/postgres"),
};

export const LOCAL_DATABASE_URL = `postgres://${LOCAL_DB.user}:${LOCAL_DB.password}@${LOCAL_DB.host}:${LOCAL_DB.port}/${LOCAL_DB.database}`;

/** True if something is already listening on the local database port. */
export function isPortInUse(port = LOCAL_DB.port, host = LOCAL_DB.host) {
  return new Promise((resolve) => {
    const socket = net.connect({ port, host });
    socket.once("connect", () => {
      socket.destroy();
      resolve(true);
    });
    socket.once("error", () => resolve(false));
  });
}

/**
 * Start the local database. If one is already running on the port (e.g. from
 * another terminal), reuse it and return a no-op `stop`.
 */
export async function startLocalPostgres({ quiet = false } = {}) {
  if (await isPortInUse()) {
    return { reused: true, created: false, stop: async () => {} };
  }

  mkdirSync(path.dirname(LOCAL_DB.dataDir), { recursive: true });
  const pg = new EmbeddedPostgres({
    databaseDir: LOCAL_DB.dataDir,
    user: LOCAL_DB.user,
    password: LOCAL_DB.password,
    port: LOCAL_DB.port,
    persistent: true,
    onLog: () => {},
    onError: (message) => {
      if (!quiet) console.error(String(message).trim());
    },
  });

  const created = !existsSync(path.join(LOCAL_DB.dataDir, "PG_VERSION"));
  if (created) await pg.initialise();
  await pg.start();
  if (created) await pg.createDatabase(LOCAL_DB.database);

  let stopped = false;
  return {
    reused: false,
    created,
    stop: async () => {
      if (stopped) return;
      stopped = true;
      try {
        await pg.stop();
      } catch {
        // Already stopped (e.g. Ctrl+C reached the database process first).
      }
    },
  };
}
