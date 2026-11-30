import { asc } from "drizzle-orm";
import { getDb } from "../../db/client";
import { occasions } from "../../db/schema";

export const occasionsRepository = {
  findAll(): Promise<{ slug: string; name: string }[]> {
    return getDb()
      .select({ slug: occasions.slug, name: occasions.name })
      .from(occasions)
      .orderBy(asc(occasions.sortOrder), asc(occasions.name));
  },
};
