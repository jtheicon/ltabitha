import type { APIContext } from "astro";
import { env } from "../../config/env";
import { pingDatabase } from "../../db/client";
import { ok } from "../../http/response";
import { ServiceUnavailableError } from "../../lib/errors";

const startedAt = Date.now();

export const healthController = {
  /** Liveness: the process is up. Never touches the database. */
  live(context: APIContext): Response {
    return ok(context, { status: "ok", uptimeSeconds: Math.round((Date.now() - startedAt) / 1000) });
  },

  /** Readiness: the process can serve traffic (database reachable). */
  async ready(context: APIContext): Promise<Response> {
    try {
      const latencyMs = await pingDatabase();
      return ok(context, {
        status: "ok",
        environment: env.nodeEnv,
        checks: { database: { status: "ok", latencyMs } },
      });
    } catch (error) {
      context.locals.log.error({ err: error }, "readiness check failed");
      throw new ServiceUnavailableError("Database is not reachable.", error);
    }
  },
};
