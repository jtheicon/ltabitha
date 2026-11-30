import type { OccasionDTO } from "../../../shared/types/catalog";
import { occasionsRepository } from "./occasions.repository";

export const occasionsService = {
  list(): Promise<OccasionDTO[]> {
    return occasionsRepository.findAll();
  },
};
