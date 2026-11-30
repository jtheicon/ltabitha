import { getDb } from "../../db/client";
import { settings } from "../../db/schema";

export const settingsRepository = {
  async findAll(): Promise<{ key: string; value: unknown }[]> {
    return getDb().select({ key: settings.key, value: settings.value }).from(settings);
  },
};
