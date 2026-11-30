import type { APIContext } from "astro";
import { ok } from "../../http/response";
import { settingsService } from "./settings.service";

export const settingsController = {
  async rentalRules(context: APIContext): Promise<Response> {
    const rules = await settingsService.getRentalRules();
    return ok(context, rules, { cacheControl: "public, max-age=60" });
  },
};
