import type { APIContext } from "astro";
import { ok } from "../../http/response";
import { parseParams, parseQuery } from "../../http/validate";
import { dressParams, listDressesQuery } from "./dresses.schemas";
import { dressesService } from "./dresses.service";

/** HTTP layer: validate input, call the service, shape the response. */

const PUBLIC_CATALOGUE_CACHE = "public, max-age=60, stale-while-revalidate=300";

export const dressesController = {
  async list(context: APIContext): Promise<Response> {
    const query = parseQuery(context, listDressesQuery);
    const { items, pagination } = await dressesService.list(query);
    return ok(context, items, { meta: { pagination }, cacheControl: PUBLIC_CATALOGUE_CACHE });
  },

  async get(context: APIContext): Promise<Response> {
    const { slug } = parseParams(context, dressParams);
    const dress = await dressesService.getBySlug(slug);
    return ok(context, dress, { cacheControl: PUBLIC_CATALOGUE_CACHE });
  },
};
