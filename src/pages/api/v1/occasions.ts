import type { APIRoute } from "astro";
import { methodNotAllowed } from "../../../server/http/route";
import { occasionsController } from "../../../server/modules/occasions/occasions.controller";

export const prerender = false;

export const GET: APIRoute = (context) => occasionsController.list(context);
export const ALL = methodNotAllowed(["GET"]);
