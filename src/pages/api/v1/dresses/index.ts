import type { APIRoute } from "astro";
import { methodNotAllowed } from "../../../../server/http/route";
import { dressesController } from "../../../../server/modules/dresses/dresses.controller";

export const prerender = false;

/** GET /api/v1/dresses?size=small&occasion=debut&sort=price_asc&page=1&pageSize=24 */
export const GET: APIRoute = (context) => dressesController.list(context);
export const ALL = methodNotAllowed(["GET"]);
