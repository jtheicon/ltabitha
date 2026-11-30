import type { APIContext } from "astro";
import type { ApiFailure, ApiSuccess, ResponseMeta } from "../../shared/api";
import type { AppError } from "../lib/errors";

const BASE_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "x-content-type-options": "nosniff",
} as const;

function requestIdOf(context: Pick<APIContext, "locals">): string {
  return context.locals.requestId ?? "unknown";
}

type SuccessOptions = {
  status?: number;
  meta?: Omit<ResponseMeta, "requestId">;
  /** Defaults to no-store; public catalogue reads can opt into short caching. */
  cacheControl?: string;
  headers?: Record<string, string>;
};

/** Build a successful API response: `{ success: true, data, meta }`. */
export function ok<T>(context: Pick<APIContext, "locals">, data: T, options: SuccessOptions = {}): Response {
  const body: ApiSuccess<T> = {
    success: true,
    data,
    meta: { requestId: requestIdOf(context), ...options.meta },
  };
  return new Response(JSON.stringify(body), {
    status: options.status ?? 200,
    headers: {
      ...BASE_HEADERS,
      "cache-control": options.cacheControl ?? "no-store",
      ...options.headers,
    },
  });
}

/** `201 Created` shortcut for future write endpoints. */
export function created<T>(context: Pick<APIContext, "locals">, data: T, location?: string): Response {
  return ok(context, data, { status: 201, headers: location ? { location } : undefined });
}

/** Build an error API response: `{ success: false, error, meta }`. */
export function fail(requestId: string, error: AppError, extraHeaders?: Record<string, string>): Response {
  const body: ApiFailure = {
    success: false,
    error: {
      code: error.code,
      message: error.message,
      ...(error.details?.length ? { details: error.details } : {}),
    },
    meta: { requestId },
  };
  return new Response(JSON.stringify(body), {
    status: error.status,
    headers: { ...BASE_HEADERS, "cache-control": "no-store", ...extraHeaders },
  });
}
