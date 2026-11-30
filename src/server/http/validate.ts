import type { APIContext } from "astro";
import { z } from "zod";
import { BadRequestError, ValidationError } from "../lib/errors";

/**
 * Request validation helpers. Controllers call these; a failure throws a
 * ValidationError, which the API middleware turns into a 422 response with a
 * list of `{ path, message }` issues.
 */

type Source = "query" | "params" | "body";

function toIssues(source: Source, error: z.ZodError) {
  return error.issues.map((issue) => ({
    path: [source, ...issue.path.map(String)].join("."),
    message: issue.message,
  }));
}

function parse<T extends z.ZodType>(source: Source, schema: T, input: unknown): z.infer<T> {
  const result = schema.safeParse(input);
  if (!result.success) throw new ValidationError(toIssues(source, result.error));
  return result.data;
}

/** Validate URL query parameters. Repeated keys become arrays. */
export function parseQuery<T extends z.ZodType>(context: Pick<APIContext, "url">, schema: T): z.infer<T> {
  const query: Record<string, string | string[]> = {};
  for (const key of new Set(context.url.searchParams.keys())) {
    const values = context.url.searchParams.getAll(key);
    query[key] = values.length > 1 ? values : values[0];
  }
  return parse("query", schema, query);
}

/** Validate dynamic route segments, e.g. `[slug]`. */
export function parseParams<T extends z.ZodType>(context: Pick<APIContext, "params">, schema: T): z.infer<T> {
  return parse("params", schema, context.params);
}

const MAX_JSON_BYTES = 100_000;

/** Validate a JSON request body (for upcoming write endpoints). */
export async function parseBody<T extends z.ZodType>(
  context: Pick<APIContext, "request">,
  schema: T,
): Promise<z.infer<T>> {
  const { request } = context;
  if (!request.headers.get("content-type")?.includes("application/json")) {
    throw new BadRequestError("Expected a JSON request body (Content-Type: application/json).");
  }
  const declaredLength = Number(request.headers.get("content-length") ?? 0);
  if (declaredLength > MAX_JSON_BYTES) {
    throw new BadRequestError("The request body is too large.");
  }
  const text = await request.text();
  if (text.length > MAX_JSON_BYTES) {
    throw new BadRequestError("The request body is too large.");
  }
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch (error) {
    throw new BadRequestError("The request body is not valid JSON.", error);
  }
  return parse("body", schema, json);
}

/** Shared building blocks for request schemas. */
export const common = {
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Must be a lowercase slug, e.g. \"elliana\"")
    .max(80),
  pagination: {
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(100).default(24),
  },
};
