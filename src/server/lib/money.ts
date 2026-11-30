import type { Money } from "../../shared/types/catalog";

/** Wrap a centavo amount as a PHP money value for API responses. */
export const php = (amountCentavos: number): Money => ({ amountCentavos, currency: "PHP" });
