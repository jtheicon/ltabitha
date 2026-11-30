import { z } from "zod";

/**
 * Every business setting, with its validation schema and default.
 * Defaults mirror the values currently hard-coded in the frontend.
 */
export const settingDefinitions = {
  rental_days: {
    schema: z.number().int().min(1).max(14),
    default: 3,
    description: "Standard rental window in days (pickup to return, inclusive).",
  },
  max_rental_days: {
    schema: z.number().int().min(1).max(60),
    default: 7,
    description: "Longest rental accepted online; longer requests go through Facebook.",
  },
  extension_fee_per_day_centavos: {
    schema: z.number().int().min(0),
    default: 15_000,
    description: "Fee per day beyond the standard rental window (₱150).",
  },
  default_deposit_centavos: {
    schema: z.number().int().min(0),
    default: 100_000,
    description: "Refundable security deposit when a dress has none of its own (₱1,000).",
  },
  turnaround_buffer_days: {
    schema: z.number().int().min(0).max(14),
    default: 1,
    description: "Days blocked after each return for inspection and cleaning. Confirm with the atelier.",
  },
  service_areas: {
    schema: z.array(z.string().min(1)).min(1),
    default: ["Metro Manila", "Cavite", "Laguna", "Rizal", "Bulacan"],
    description: "Areas accepted for Lalamove delivery.",
  },
} as const;

export type SettingKey = keyof typeof settingDefinitions;
export type SettingValues = { [K in SettingKey]: z.infer<(typeof settingDefinitions)[K]["schema"]> };
