import type { APIRoute } from "astro";
import { methodNotAllowed } from "../../../../server/http/route";
import { dressesController } from "../../../../server/modules/dresses/dresses.controller";

export const prerender = false;

/** GET /api/v1/dresses/elliana */
export const GET: APIRoute = (context) => dressesController.get(context);
export const ALL = methodNotAllowed(["GET"]);
