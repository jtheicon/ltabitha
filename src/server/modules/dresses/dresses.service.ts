import type { Pagination } from "../../../shared/api";
import type { DressDetailDTO, DressSummaryDTO } from "../../../shared/types/catalog";
import { NotFoundError } from "../../lib/errors";
import { settingsService } from "../settings/settings.service";
import { toDressDetail, toDressSummary, type DesignRelations } from "./dresses.mapper";
import { dressesRepository } from "./dresses.repository";
import type { ListDressesQuery } from "./dresses.schemas";

function groupByDesign<T extends { designId: string }>(rows: T[]): Map<string, T[]> {
  const groups = new Map<string, T[]>();
  for (const row of rows) {
    const list = groups.get(row.designId);
    if (list) list.push(row);
    else groups.set(row.designId, [row]);
  }
  return groups;
}

async function loadRelations(designIds: string[]): Promise<(designId: string) => DesignRelations> {
  const [images, occasions, sizes] = await Promise.all([
    dressesRepository.findImages(designIds),
    dressesRepository.findOccasions(designIds),
    dressesRepository.findSizeOptions(designIds),
  ]);
  const byImages = groupByDesign(images);
  const byOccasions = groupByDesign(occasions);
  const bySizes = groupByDesign(sizes);
  return (designId) => ({
    images: byImages.get(designId) ?? [],
    occasions: byOccasions.get(designId) ?? [],
    sizes: bySizes.get(designId) ?? [],
  });
}

export const dressesService = {
  async list(query: ListDressesQuery): Promise<{ items: DressSummaryDTO[]; pagination: Pagination }> {
    const { rows, total } = await dressesRepository.findPage(query);
    const relationsFor = await loadRelations(rows.map((row) => row.id));
    return {
      items: rows.map((row) => toDressSummary(row, relationsFor(row.id))),
      pagination: {
        page: query.page,
        pageSize: query.pageSize,
        total,
        totalPages: Math.max(1, Math.ceil(total / query.pageSize)),
      },
    };
  },

  async getBySlug(slug: string): Promise<DressDetailDTO> {
    const row = await dressesRepository.findActiveBySlug(slug);
    if (!row) throw new NotFoundError(`No dress found with the slug "${slug}".`);
    const [relationsFor, rules] = await Promise.all([loadRelations([row.id]), settingsService.getAll()]);
    return toDressDetail(row, relationsFor(row.id), rules.default_deposit_centavos);
  },
};
