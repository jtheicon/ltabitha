import { i as env, n as ok } from "./response_B7AYJxDz.mjs";
import { n as pingDatabase } from "./client_Iba8XBuk.mjs";
import { r as ServiceUnavailableError } from "./errors_C7hi7ZM_.mjs";
// src/server/modules/health/health.controller.ts
var startedAt = Date.now();
var healthController = {
	/** Liveness: the process is up. Never touches the database. */
	live(context) {
		return ok(context, {
			status: "ok",
			uptimeSeconds: Math.round((Date.now() - startedAt) / 1e3)
		});
	},
	/** Readiness: the process can serve traffic (database reachable). */
	async ready(context) {
		try {
			const latencyMs = await pingDatabase();
			return ok(context, {
				status: "ok",
				environment: env.nodeEnv,
				checks: { database: {
					status: "ok",
					latencyMs
				} }
			});
		} catch (error) {
			context.locals.log.error({ err: error }, "readiness check failed");
			throw new ServiceUnavailableError("Database is not reachable.", error);
		}
	}
};
export { healthController as t };
