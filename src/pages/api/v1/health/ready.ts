import type { APIRoute } from "astro";
import { methodNotAllowed } from "../../../../server/http/route";
import { healthController } from "../../../../server/modules/health/health.controller";

export const prerender = false;

export const GET: APIRoute = (context) => healthController.ready(context);
export const ALL = methodNotAllowed(["GET"]);
