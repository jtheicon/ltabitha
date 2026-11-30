import type { RentalRulesDTO } from "../../../shared/types/catalog";
import { logger } from "../../lib/logger";
import { php } from "../../lib/money";
import { settingDefinitions, type SettingKey, type SettingValues } from "./settings.keys";
import { settingsRepository } from "./settings.repository";

/**
 * Settings are read often and change rarely, so they're cached in memory for
 * a short time. Missing or invalid values fall back to the coded default and
 * log a warning instead of breaking the site.
 */
const CACHE_TTL_MS = 30_000;
let cache: { values: SettingValues; expiresAt: number } | undefined;

function resolve(rows: { key: string; value: unknown }[]): SettingValues {
  const stored = new Map(rows.map((row) => [row.key, row.value]));
  const values = {} as Record<SettingKey, unknown>;
  for (const key of Object.keys(settingDefinitions) as SettingKey[]) {
    const definition = settingDefinitions[key];
    const parsed = definition.schema.safeParse(stored.get(key));
    if (!parsed.success && stored.has(key)) {
      logger.warn({ key }, "invalid setting value in database; using default");
    }
    values[key] = parsed.success ? parsed.data : definition.default;
  }
  return values as SettingValues;
}

export const settingsService = {
  async getAll(): Promise<SettingValues> {
    if (cache && cache.expiresAt > Date.now()) return cache.values;
    const values = resolve(await settingsRepository.findAll());
    cache = { values, expiresAt: Date.now() + CACHE_TTL_MS };
    return values;
  },

  async getRentalRules(): Promise<RentalRulesDTO> {
    const values = await this.getAll();
    return {
      rentalDays: values.rental_days,
      maxRentalDays: values.max_rental_days,
      extensionFeePerDay: php(values.extension_fee_per_day_centavos),
      defaultDeposit: php(values.default_deposit_centavos),
      serviceAreas: [...values.service_areas],
    };
  },

  /** Call after settings are changed (e.g. from the future admin dashboard). */
  invalidate(): void {
    cache = undefined;
  },
};
