import type { APIRoute } from "astro";
import { MethodNotAllowedError } from "../lib/errors";

/**
 * Use as `export const ALL = methodNotAllowed(["GET"])` in an API route so
 * unsupported HTTP methods return a 405 in the standard error format.
 */
export function methodNotAllowed(allowed: string[]): APIRoute {
  return () => {
    throw new MethodNotAllowedError(allowed);
  };
}
