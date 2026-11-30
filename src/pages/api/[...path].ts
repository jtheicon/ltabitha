import type { APIRoute } from "astro";
import { NotFoundError } from "../../server/lib/errors";

export const prerender = false;

/** Any unknown /api/* path returns a JSON 404 in the standard error format. */
export const ALL: APIRoute = ({ url }) => {
  throw new NotFoundError(`No API endpoint at ${url.pathname}.`);
};
