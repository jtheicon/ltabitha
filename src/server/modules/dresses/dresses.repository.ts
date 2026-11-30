import { and, asc, count, desc, eq, exists, inArray, max, min, type SQL } from "drizzle-orm";
import { getDb } from "../../db/client";
import { designImages, designOccasions, dressDesigns, dressUnits, occasions, sizes } from "../../db/schema";
import type { ListDressesQuery } from "./dresses.schemas";

/** Database access for the dress catalogue (designs). No HTTP or business rules here. */

export type DesignRow = typeof dressDesigns.$inferSelect;
export type DesignImageRow = typeof designImages.$inferSelect;
export type DesignOccasionRow = { designId: string; slug: string; name: string };
export type DesignSizeRow = {
  designId: string;
  code: string;
  label: string;
  bustMin: number;
  bustMax: number;
  waistMin: number;
  waistMax: number;
  lengthMin: number;
  lengthMax: number;
  unitsInService: number;
};

const orderings: Record<ListDressesQuery["sort"], SQL[]> = {
  featured: [asc(dressDesigns.sortOrder), asc(dressDesigns.name)],
  price_asc: [asc(dressDesigns.rentalFeeCentavos), asc(dressDesigns.name)],
  price_desc: [desc(dressDesigns.rentalFeeCentavos), asc(dressDesigns.name)],
  name: [asc(dressDesigns.name)],
};

function listFilter(query: Pick<ListDressesQuery, "size" | "occasion">): SQL | undefined {
  const db = getDb();
  return and(
    eq(dressDesigns.status, "active"),
    query.size
      ? exists(
          db
            .select({ one: dressUnits.id })
            .from(dressUnits)
            .innerJoin(sizes, eq(sizes.id, dressUnits.sizeId))
            .where(
              and(
                eq(dressUnits.designId, dressDesigns.id),
                eq(dressUnits.status, "in_service"),
                eq(sizes.code, query.size),
              ),
            ),
        )
      : undefined,
    query.occasion
      ? exists(
          db
            .select({ one: designOccasions.designId })
            .from(designOccasions)
            .innerJoin(occasions, eq(occasions.id, designOccasions.occasionId))
            .where(and(eq(designOccasions.designId, dressDesigns.id), eq(occasions.slug, query.occasion))),
        )
      : undefined,
  );
}

export const dressesRepository = {
  async findPage(query: ListDressesQuery): Promise<{ rows: DesignRow[]; total: number }> {
    const db = getDb();
    const where = listFilter(query);
    const [rows, [{ total }]] = await Promise.all([
      db
        .select()
        .from(dressDesigns)
        .where(where)
        .orderBy(...orderings[query.sort])
        .limit(query.pageSize)
        .offset((query.page - 1) * query.pageSize),
      db.select({ total: count() }).from(dressDesigns).where(where),
    ]);
    return { rows, total };
  },

  async findActiveBySlug(slug: string): Promise<DesignRow | undefined> {
    const [row] = await getDb()
      .select()
      .from(dressDesigns)
      .where(and(eq(dressDesigns.slug, slug), eq(dressDesigns.status, "active")))
      .limit(1);
    return row;
  },

  async findImages(designIds: string[]): Promise<DesignImageRow[]> {
    if (designIds.length === 0) return [];
    return getDb()
      .select()
      .from(designImages)
      .where(inArray(designImages.designId, designIds))
      .orderBy(asc(designImages.position));
  },

  async findOccasions(designIds: string[]): Promise<DesignOccasionRow[]> {
    if (designIds.length === 0) return [];
    return getDb()
      .select({ designId: designOccasions.designId, slug: occasions.slug, name: occasions.name })
      .from(designOccasions)
      .innerJoin(occasions, eq(occasions.id, designOccasions.occasionId))
      .where(inArray(designOccasions.designId, designIds))
      .orderBy(asc(occasions.sortOrder));
  },

  /** Sizes each design is stocked in, with the combined fit range of its in-service units. */
  async findSizeOptions(designIds: string[]): Promise<DesignSizeRow[]> {
    if (designIds.length === 0) return [];
    const rows = await getDb()
      .select({
        designId: dressUnits.designId,
        code: sizes.code,
        label: sizes.label,
        bustMin: min(dressUnits.bustMinIn),
        bustMax: max(dressUnits.bustMaxIn),
        waistMin: min(dressUnits.waistMinIn),
        waistMax: max(dressUnits.waistMaxIn),
        lengthMin: min(dressUnits.lengthIn),
        lengthMax: max(dressUnits.lengthIn),
        unitsInService: count(),
      })
      .from(dressUnits)
      .innerJoin(sizes, eq(sizes.id, dressUnits.sizeId))
      .where(and(inArray(dressUnits.designId, designIds), eq(dressUnits.status, "in_service")))
      .groupBy(dressUnits.designId, sizes.id, sizes.code, sizes.label, sizes.sortOrder)
      .orderBy(asc(sizes.sortOrder));
    // Aggregates over numeric columns come back as strings; normalise to numbers.
    return rows.map((row) => ({
      ...row,
      bustMin: Number(row.bustMin),
      bustMax: Number(row.bustMax),
      waistMin: Number(row.waistMin),
      waistMax: Number(row.waistMax),
      lengthMin: Number(row.lengthMin),
      lengthMax: Number(row.lengthMax),
    }));
  },
};
