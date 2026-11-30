import type { APIContext } from "astro";
import { ok } from "../../http/response";
import { occasionsService } from "./occasions.service";

export const occasionsController = {
  async list(context: APIContext): Promise<Response> {
    return ok(context, await occasionsService.list(), { cacheControl: "public, max-age=300" });
  },
};
