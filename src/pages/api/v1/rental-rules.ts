import type { APIRoute } from "astro";
import { methodNotAllowed } from "../../../server/http/route";
import { settingsController } from "../../../server/modules/settings/settings.controller";

export const prerender = false;

/** Public business rules: rental length, extension fee, deposit, service areas. */
export const GET: APIRoute = (context) => settingsController.rentalRules(context);
export const ALL = methodNotAllowed(["GET"]);
