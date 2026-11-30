import { z } from "zod";
import { common } from "../../http/validate";

export const listDressesQuery = z.object({
  size: z.enum(["small", "medium", "large"]).optional(),
  occasion: common.slug.optional(),
  sort: z.enum(["featured", "price_asc", "price_desc", "name"]).default("featured"),
  ...common.pagination,
});

export const dressParams = z.object({
  slug: common.slug,
});

export type ListDressesQuery = z.infer<typeof listDressesQuery>;
