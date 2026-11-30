import { existsSync } from "node:fs";
import pino from "pino";
import { z } from "zod";
// src/server/config/env.ts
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
if (existsSync(".env")) process.loadEnvFile(".env");
var runtimeSchema = z.object({
	NODE_ENV: z.enum([
		"development",
		"test",
		"production"
	]).default("development"),
	LOG_LEVEL: z.enum([
		"fatal",
		"error",
		"warn",
		"info",
		"debug",
		"trace",
		"silent"
	]).optional(),
	APP_NAME: z.string().min(1).default("love-tabitha-api")
});
var databaseSchema = z.object({
	DATABASE_URL: z.string({ error: "DATABASE_URL is required" }).url("DATABASE_URL must be a valid connection URL").refine((value) => value.startsWith("postgres://") || value.startsWith("postgresql://"), "DATABASE_URL must be a postgres:// or postgresql:// URL"),
	DATABASE_POOL_MAX: z.coerce.number().int().min(1).max(100).optional(),
	DATABASE_SSL: z.enum(["disable", "require"]).optional(),
	DATABASE_PREPARE: z.enum(["true", "false"]).optional()
});
function formatIssues(error) {
	return error.issues.map((issue) => `  - ${issue.path.join(".") || "(root)"}: ${issue.message}`).join("\n");
}
function parseOrThrow(schema, label) {
	const result = schema.safeParse(process.env);
	if (!result.success) throw new Error(`Invalid ${label} configuration:\n${formatIssues(result.error)}`);
	return result.data;
}
var runtime = parseOrThrow(runtimeSchema, "runtime");
var isProduction = runtime.NODE_ENV === "production";
var env = {
	nodeEnv: runtime.NODE_ENV,
	isProduction,
	isDevelopment: runtime.NODE_ENV === "development",
	isTest: runtime.NODE_ENV === "test",
	appName: runtime.APP_NAME,
	logLevel: runtime.LOG_LEVEL ?? (isProduction ? "info" : "debug")
};
var databaseConfig;
function getDatabaseConfig() {
	if (databaseConfig) return databaseConfig;
	const parsed = parseOrThrow(databaseSchema, "database");
	databaseConfig = {
		url: parsed.DATABASE_URL,
		poolMax: parsed.DATABASE_POOL_MAX ?? (isProduction ? 10 : 5),
		ssl: parsed.DATABASE_SSL ?? (isProduction ? "require" : "disable"),
		prepare: parsed.DATABASE_PREPARE !== "false"
	};
	return databaseConfig;
}
// src/server/lib/logger.ts
/**
* Structured application logger.
*
* - Production: one JSON object per line (ready for any log collector).
* - Development: human-readable output via pino-pretty.
* - Personal data and credentials are redacted wherever they appear in a log
*   payload, since booking requests carry names, phone numbers and addresses.
*/
var logger = pino({
	name: env.appName,
	level: env.logLevel,
	base: {
		service: env.appName,
		env: env.nodeEnv
	},
	timestamp: pino.stdTimeFunctions.isoTime,
	formatters: { level: (label) => ({ level: label }) },
	redact: {
		paths: [
			"req.headers.authorization",
			"req.headers.cookie",
			"*.password",
			"*.token",
			"*.email",
			"*.mobile",
			"*.deliveryAddress"
		],
		censor: "[redacted]"
	},
	transport: env.isDevelopment ? {
		target: "pino-pretty",
		options: {
			colorize: true,
			translateTime: "SYS:HH:MM:ss",
			ignore: "pid,hostname,service,env"
		}
	} : void 0
});
// src/server/http/response.ts
var BASE_HEADERS = {
	"content-type": "application/json; charset=utf-8",
	"x-content-type-options": "nosniff"
};
function requestIdOf(context) {
	return context.locals.requestId ?? "unknown";
}
/** Build a successful API response: `{ success: true, data, meta }`. */
function ok(context, data, options = {}) {
	const body = {
		success: true,
		data,
		meta: {
			requestId: requestIdOf(context),
			...options.meta
		}
	};
	return new Response(JSON.stringify(body), {
		status: options.status ?? 200,
		headers: {
			...BASE_HEADERS,
			"cache-control": options.cacheControl ?? "no-store",
			...options.headers
		}
	});
}
/** Build an error API response: `{ success: false, error, meta }`. */
function fail(requestId, error, extraHeaders) {
	const body = {
		success: false,
		error: {
			code: error.code,
			message: error.message,
			...error.details?.length ? { details: error.details } : {}
		},
		meta: { requestId }
	};
	return new Response(JSON.stringify(body), {
		status: error.status,
		headers: {
			...BASE_HEADERS,
			"cache-control": "no-store",
			...extraHeaders
		}
	});
}
export { getDatabaseConfig as a, env as i, ok as n, logger as r, fail as t };
