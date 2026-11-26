import * as z from "zod";
import { CharacterPlant } from "../../constants/CharacterPlant";
import { PlantStatus } from "../../constants/PlantStatus";

export const plantPositionFields = {
  characterPlant: z.nativeEnum(CharacterPlant),
  currentStatus: z.nativeEnum(PlantStatus),
  dateFrom: z.string().date("Fecha invalida"),
  dateTo: z.string().optional(),
};

export const hasValidDateRange = (value: {
  dateFrom: string;
  dateTo?: string;
}): boolean => !value.dateTo || value.dateTo >= value.dateFrom;

export const plantPositionSchema = z
  .object(plantPositionFields)
  .refine(hasValidDateRange, {
    path: ["dateTo"],
    message: "La fecha de fin no puede ser anterior al inicio",
  });

export const computeAvailablePoints = (
  pointsAvailable: number,
  amountPoint: number
): number => Math.floor((pointsAvailable * amountPoint) / 100);
