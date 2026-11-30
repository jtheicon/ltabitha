import { n as ok } from "./response_B7AYJxDz.mjs";
import { z } from "zod";
import { i as ValidationError, n as NotFoundError } from "./errors_C7hi7ZM_.mjs";
import { n as php, t as settingsService } from "./settings.service_BYdxWeUz.mjs";
import { and, asc, count, desc, eq, exists, inArray, max, min } from "drizzle-orm";
import { a as designOccasions, c as occasions, i as designImages, l as sizes, o as dressDesigns, s as dressUnits, t as getDb } from "./client_Iba8XBuk.mjs";
// src/server/http/validate.ts
function toIssues(source, error) {
	return error.issues.map((issue) => ({
		path: [source, ...issue.path.map(String)].join("."),
		message: issue.message
	}));
}
function parse(source, schema, input) {
	const result = schema.safeParse(input);
	if (!result.success) throw new ValidationError(toIssues(source, result.error));
	return result.data;
}
/** Validate URL query parameters. Repeated keys become arrays. */
function parseQuery(context, schema) {
	const query = {};
	for (const key of new Set(context.url.searchParams.keys())) {
		const values = context.url.searchParams.getAll(key);
		query[key] = values.length > 1 ? values : values[0];
	}
	return parse("query", schema, query);
}
/** Validate dynamic route segments, e.g. `[slug]`. */
function parseParams(context, schema) {
	return parse("params", schema, context.params);
}
/** Shared building blocks for request schemas. */
var common = {
	slug: z.string().trim().toLowerCase().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Must be a lowercase slug, e.g. \"elliana\"").max(80),
	pagination: {
		page: z.coerce.number().int().min(1).default(1),
		pageSize: z.coerce.number().int().min(1).max(100).default(24)
	}
};
// src/server/modules/dresses/dresses.schemas.ts
var listDressesQuery = z.object({
	size: z.enum([
		"small",
		"medium",
		"large"
	]).optional(),
	occasion: common.slug.optional(),
	sort: z.enum([
		"featured",
		"price_asc",
		"price_desc",
		"name"
	]).default("featured"),
	...common.pagination
});
var dressParams = z.object({ slug: common.slug });
// src/server/modules/dresses/dresses.mapper.ts
/** Converts database rows into the public API shapes. */
var toImage = (row) => ({
	url: row.url,
	alt: row.alt,
	kind: row.kind,
	focalPoint: row.focalPoint
});
var toSizeOption = (row) => ({
	code: row.code,
	label: row.label,
	measurements: {
		unit: "in",
		bust: {
			min: row.bustMin,
			max: row.bustMax
		},
		waist: {
			min: row.waistMin,
			max: row.waistMax
		},
		length: {
			min: row.lengthMin,
			max: row.lengthMax
		}
	},
	unitsInService: row.unitsInService
});
function toDressSummary(row, related) {
	const main = related.images.find((image) => image.kind === "main") ?? related.images[0];
	return {
		slug: row.slug,
		code: row.code,
		name: row.name,
		color: row.color,
		rentalFee: php(row.rentalFeeCentavos),
		sizes: related.sizes.map(toSizeOption),
		occasions: related.occasions.map(({ slug, name }) => ({
			slug,
			name
		})),
		image: main ? toImage(main) : null
	};
}
function toDressDetail(row, related, defaultDepositCentavos) {
	return {
		...toDressSummary(row, related),
		description: row.description,
		stylistNote: row.stylistNote,
		deposit: php(row.depositCentavos ?? defaultDepositCentavos),
		images: related.images.map(toImage)
	};
}
// src/server/modules/dresses/dresses.repository.ts
var orderings = {
	featured: [asc(dressDesigns.sortOrder), asc(dressDesigns.name)],
	price_asc: [asc(dressDesigns.rentalFeeCentavos), asc(dressDesigns.name)],
	price_desc: [desc(dressDesigns.rentalFeeCentavos), asc(dressDesigns.name)],
	name: [asc(dressDesigns.name)]
};
function listFilter(query) {
	const db = getDb();
	return and(eq(dressDesigns.status, "active"), query.size ? exists(db.select({ one: dressUnits.id }).from(dressUnits).innerJoin(sizes, eq(sizes.id, dressUnits.sizeId)).where(and(eq(dressUnits.designId, dressDesigns.id), eq(dressUnits.status, "in_service"), eq(sizes.code, query.size)))) : void 0, query.occasion ? exists(db.select({ one: designOccasions.designId }).from(designOccasions).innerJoin(occasions, eq(occasions.id, designOccasions.occasionId)).where(and(eq(designOccasions.designId, dressDesigns.id), eq(occasions.slug, query.occasion)))) : void 0);
}
var dressesRepository = {
	async findPage(query) {
		const db = getDb();
		const where = listFilter(query);
		const [rows, [{ total }]] = await Promise.all([db.select().from(dressDesigns).where(where).orderBy(...orderings[query.sort]).limit(query.pageSize).offset((query.page - 1) * query.pageSize), db.select({ total: count() }).from(dressDesigns).where(where)]);
		return {
			rows,
			total
		};
	},
	async findActiveBySlug(slug) {
		const [row] = await getDb().select().from(dressDesigns).where(and(eq(dressDesigns.slug, slug), eq(dressDesigns.status, "active"))).limit(1);
		return row;
	},
	async findImages(designIds) {
		if (designIds.length === 0) return [];
		return getDb().select().from(designImages).where(inArray(designImages.designId, designIds)).orderBy(asc(designImages.position));
	},
	async findOccasions(designIds) {
		if (designIds.length === 0) return [];
		return getDb().select({
			designId: designOccasions.designId,
			slug: occasions.slug,
			name: occasions.name
		}).from(designOccasions).innerJoin(occasions, eq(occasions.id, designOccasions.occasionId)).where(inArray(designOccasions.designId, designIds)).orderBy(asc(occasions.sortOrder));
	},
	/** Sizes each design is stocked in, with the combined fit range of its in-service units. */
	async findSizeOptions(designIds) {
		if (designIds.length === 0) return [];
		return (await getDb().select({
			designId: dressUnits.designId,
			code: sizes.code,
			label: sizes.label,
			bustMin: min(dressUnits.bustMinIn),
			bustMax: max(dressUnits.bustMaxIn),
			waistMin: min(dressUnits.waistMinIn),
			waistMax: max(dressUnits.waistMaxIn),
			lengthMin: min(dressUnits.lengthIn),
			lengthMax: max(dressUnits.lengthIn),
			unitsInService: count()
		}).from(dressUnits).innerJoin(sizes, eq(sizes.id, dressUnits.sizeId)).where(and(inArray(dressUnits.designId, designIds), eq(dressUnits.status, "in_service"))).groupBy(dressUnits.designId, sizes.id, sizes.code, sizes.label, sizes.sortOrder).orderBy(asc(sizes.sortOrder))).map((row) => ({
			...row,
			bustMin: Number(row.bustMin),
			bustMax: Number(row.bustMax),
			waistMin: Number(row.waistMin),
			waistMax: Number(row.waistMax),
			lengthMin: Number(row.lengthMin),
			lengthMax: Number(row.lengthMax)
		}));
	}
};
// src/server/modules/dresses/dresses.service.ts
function groupByDesign(rows) {
	const groups = /* @__PURE__ */ new Map();
	for (const row of rows) {
		const list = groups.get(row.designId);
		if (list) list.push(row);
		else groups.set(row.designId, [row]);
	}
	return groups;
}
async function loadRelations(designIds) {
	const [images, occasions, sizes] = await Promise.all([
		dressesRepository.findImages(designIds),
		dressesRepository.findOccasions(designIds),
		dressesRepository.findSizeOptions(designIds)
	]);
	const byImages = groupByDesign(images);
	const byOccasions = groupByDesign(occasions);
	const bySizes = groupByDesign(sizes);
	return (designId) => ({
		images: byImages.get(designId) ?? [],
		occasions: byOccasions.get(designId) ?? [],
		sizes: bySizes.get(designId) ?? []
	});
}
var dressesService = {
	async list(query) {
		const { rows, total } = await dressesRepository.findPage(query);
		const relationsFor = await loadRelations(rows.map((row) => row.id));
		return {
			items: rows.map((row) => toDressSummary(row, relationsFor(row.id))),
			pagination: {
				page: query.page,
				pageSize: query.pageSize,
				total,
				totalPages: Math.max(1, Math.ceil(total / query.pageSize))
			}
		};
	},
	async getBySlug(slug) {
		const row = await dressesRepository.findActiveBySlug(slug);
		if (!row) throw new NotFoundError(`No dress found with the slug "${slug}".`);
		const [relationsFor, rules] = await Promise.all([loadRelations([row.id]), settingsService.getAll()]);
		return toDressDetail(row, relationsFor(row.id), rules.default_deposit_centavos);
	}
};
// src/server/modules/dresses/dresses.controller.ts
/** HTTP layer: validate input, call the service, shape the response. */
var PUBLIC_CATALOGUE_CACHE = "public, max-age=60, stale-while-revalidate=300";
var dressesController = {
	async list(context) {
		const query = parseQuery(context, listDressesQuery);
		const { items, pagination } = await dressesService.list(query);
		return ok(context, items, {
			meta: { pagination },
			cacheControl: PUBLIC_CATALOGUE_CACHE
		});
	},
	async get(context) {
		const { slug } = parseParams(context, dressParams);
		const dress = await dressesService.getBySlug(slug);
		return ok(context, dress, { cacheControl: PUBLIC_CATALOGUE_CACHE });
	}
};
export { dressesController as t };
