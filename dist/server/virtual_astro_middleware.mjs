import { dt as defineMiddleware, t as sequence } from "./chunks/sequence_Rpus_otv.mjs";
import { a as toAppError, t as MethodNotAllowedError } from "./chunks/errors_C7hi7ZM_.mjs";
import { r as logger, t as fail } from "./chunks/response_B7AYJxDz.mjs";
// src/middleware.ts
/**
* API middleware: applies only to /api/* requests; pages pass straight through.
*
* - Assigns a request ID (reuses a safe incoming X-Request-Id) and a child logger.
* - Centralised error handling: anything thrown by a route, controller, service
*   or repository is converted into the standard error response here.
* - Logs one structured line per request with status and duration.
*/
var SAFE_REQUEST_ID = /^[A-Za-z0-9._-]{8,128}$/;
var onRequest$1 = defineMiddleware(async (context, next) => {
	if (!context.url.pathname.startsWith("/api/")) return next();
	const incoming = context.request.headers.get("x-request-id");
	const requestId = incoming && SAFE_REQUEST_ID.test(incoming) ? incoming : crypto.randomUUID();
	const log = logger.child({ requestId });
	context.locals.requestId = requestId;
	context.locals.log = log;
	const startedAt = performance.now();
	let response;
	try {
		response = await next();
	} catch (thrown) {
		const error = toAppError(thrown);
		if (error.status >= 500) log.error({
			err: thrown,
			code: error.code
		}, "request failed");
		else log.debug({
			code: error.code,
			message: error.message
		}, "request rejected");
		const headers = error instanceof MethodNotAllowedError ? { allow: error.allowed.join(", ") } : {};
		response = fail(requestId, error, headers);
	}
	const headers = new Headers(response.headers);
	headers.set("x-request-id", requestId);
	headers.set("x-content-type-options", "nosniff");
	headers.set("referrer-policy", "no-referrer");
	const finalResponse = new Response(response.body, {
		status: response.status,
		statusText: response.statusText,
		headers
	});
	const durationMs = Math.round((performance.now() - startedAt) * 10) / 10;
	log[finalResponse.status >= 500 ? "error" : finalResponse.status >= 400 ? "warn" : "info"]({
		method: context.request.method,
		path: context.url.pathname,
		status: finalResponse.status,
		durationMs
	}, "request completed");
	return finalResponse;
});
// \0virtual:astro:middleware
var onRequest = sequence(onRequest$1);
export { onRequest };
