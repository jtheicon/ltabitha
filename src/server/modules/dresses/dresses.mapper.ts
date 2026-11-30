import type {
  DressDetailDTO,
  DressImageDTO,
  DressSize,
  DressSizeOptionDTO,
  DressSummaryDTO,
  OccasionDTO,
} from "../../../shared/types/catalog";
import { php } from "../../lib/money";
import type { DesignImageRow, DesignOccasionRow, DesignRow, DesignSizeRow } from "./dresses.repository";

/** Converts database rows into the public API shapes. */

const toImage = (row: DesignImageRow): DressImageDTO => ({
  url: row.url,
  alt: row.alt,
  kind: row.kind,
  focalPoint: row.focalPoint,
});

const toSizeOption = (row: DesignSizeRow): DressSizeOptionDTO => ({
  code: row.code as DressSize,
  label: row.label,
  measurements: {
    unit: "in",
    bust: { min: row.bustMin, max: row.bustMax },
    waist: { min: row.waistMin, max: row.waistMax },
    length: { min: row.lengthMin, max: row.lengthMax },
  },
  unitsInService: row.unitsInService,
});

export type DesignRelations = {
  images: DesignImageRow[];
  occasions: DesignOccasionRow[];
  sizes: DesignSizeRow[];
};

export function toDressSummary(row: DesignRow, related: DesignRelations): DressSummaryDTO {
  const main = related.images.find((image) => image.kind === "main") ?? related.images[0];
  return {
    slug: row.slug,
    code: row.code,
    name: row.name,
    color: row.color,
    rentalFee: php(row.rentalFeeCentavos),
    sizes: related.sizes.map(toSizeOption),
    occasions: related.occasions.map(({ slug, name }): OccasionDTO => ({ slug, name })),
    image: main ? toImage(main) : null,
  };
}

export function toDressDetail(
  row: DesignRow,
  related: DesignRelations,
  defaultDepositCentavos: number,
): DressDetailDTO {
  return {
    ...toDressSummary(row, related),
    description: row.description,
    stylistNote: row.stylistNote,
    deposit: php(row.depositCentavos ?? defaultDepositCentavos),
    images: related.images.map(toImage),
  };
}
