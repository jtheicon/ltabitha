/** Public catalogue shapes returned by the API. */

export type DressSize = "small" | "medium" | "large";
export type ImageKind = "main" | "detail" | "back" | "lookbook";

export type Money = {
  /** Whole centavos: ₱2,800.00 = 280000. */
  amountCentavos: number;
  currency: "PHP";
};

export type MeasurementRange = { min: number; max: number };

export type OccasionDTO = {
  slug: string;
  name: string;
};

export type DressImageDTO = {
  url: string;
  alt: string;
  kind: ImageKind;
  focalPoint: string | null;
};

/** A size a design is stocked in, with the range its garments fit (inches). */
export type DressSizeOptionDTO = {
  code: DressSize;
  label: string;
  measurements: {
    unit: "in";
    bust: MeasurementRange;
    waist: MeasurementRange;
    length: MeasurementRange;
  };
  /** Physical garments in service in this size. */
  unitsInService: number;
};

export type DressSummaryDTO = {
  slug: string;
  code: string;
  name: string;
  color: string;
  rentalFee: Money;
  sizes: DressSizeOptionDTO[];
  occasions: OccasionDTO[];
  image: DressImageDTO | null;
};

export type DressDetailDTO = DressSummaryDTO & {
  description: string;
  stylistNote: string | null;
  deposit: Money;
  images: DressImageDTO[];
};

export type RentalRulesDTO = {
  rentalDays: number;
  maxRentalDays: number;
  extensionFeePerDay: Money;
  defaultDeposit: Money;
  serviceAreas: string[];
};
