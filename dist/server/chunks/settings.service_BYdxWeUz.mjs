import { r as logger } from "./response_B7AYJxDz.mjs";
import { z } from "zod";
import { r as settings, t as getDb } from "./client_Iba8XBuk.mjs";
// src/server/lib/money.ts
/** Wrap a centavo amount as a PHP money value for API responses. */
var php = (amountCentavos) => ({
	amountCentavos,
	currency: "PHP"
});
// src/server/modules/settings/settings.keys.ts
/**
* Every business setting, with its validation schema and default.
* Defaults mirror the values currently hard-coded in the frontend.
*/
var settingDefinitions = {
	rental_days: {
		schema: z.number().int().min(1).max(14),
		default: 3,
		description: "Standard rental window in days (pickup to return, inclusive)."
	},
	max_rental_days: {
		schema: z.number().int().min(1).max(60),
		default: 7,
		description: "Longest rental accepted online; longer requests go through Facebook."
	},
	extension_fee_per_day_centavos: {
		schema: z.number().int().min(0),
		default: 15e3,
		description: "Fee per day beyond the standard rental window (₱150)."
	},
	default_deposit_centavos: {
		schema: z.number().int().min(0),
		default: 1e5,
		description: "Refundable security deposit when a dress has none of its own (₱1,000)."
	},
	turnaround_buffer_days: {
		schema: z.number().int().min(0).max(14),
		default: 1,
		description: "Days blocked after each return for inspection and cleaning. Confirm with the atelier."
	},
	service_areas: {
		schema: z.array(z.string().min(1)).min(1),
		default: [
			"Metro Manila",
			"Cavite",
			"Laguna",
			"Rizal",
			"Bulacan"
		],
		description: "Areas accepted for Lalamove delivery."
	}
};
// src/server/modules/settings/settings.repository.ts
var settingsRepository = { async findAll() {
	return getDb().select({
		key: settings.key,
		value: settings.value
	}).from(settings);
} };
// src/server/modules/settings/settings.service.ts
/**
* Settings are read often and change rarely, so they're cached in memory for
* a short time. Missing or invalid values fall back to the coded default and
* log a warning instead of breaking the site.
*/
var CACHE_TTL_MS = 3e4;
var cache;
function resolve(rows) {
	const stored = new Map(rows.map((row) => [row.key, row.value]));
	const values = {};
	for (const key of Object.keys(settingDefinitions)) {
		const definition = settingDefinitions[key];
		const parsed = definition.schema.safeParse(stored.get(key));
		if (!parsed.success && stored.has(key)) logger.warn({ key }, "invalid setting value in database; using default");
		values[key] = parsed.success ? parsed.data : definition.default;
	}
	return values;
}
var settingsService = {
	async getAll() {
		if (cache && cache.expiresAt > Date.now()) return cache.values;
		const values = resolve(await settingsRepository.findAll());
		cache = {
			values,
			expiresAt: Date.now() + CACHE_TTL_MS
		};
		return values;
	},
	async getRentalRules() {
		const values = await this.getAll();
		return {
			rentalDays: values.rental_days,
			maxRentalDays: values.max_rental_days,
			extensionFeePerDay: php(values.extension_fee_per_day_centavos),
			defaultDeposit: php(values.default_deposit_centavos),
			serviceAreas: [...values.service_areas]
		};
	},
	/** Call after settings are changed (e.g. from the future admin dashboard). */
	invalidate() {
		cache = void 0;
	}
};
export { php as n, settingsService as t };
