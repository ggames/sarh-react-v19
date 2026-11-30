import * as z from "zod";
import { CharacterPlant } from "../../constants/CharacterPlant";
import { PlantStatus } from "../../constants/PlantStatus";
import type { PlantPositionRequest } from "../../models/plant-position";

export const plantPositionFields = {
  characterPlant: z.nativeEnum(CharacterPlant),
  currentStatus: z.nativeEnum(PlantStatus),
  dateFrom: z.string().date("Fecha invalida"),
  dateTo: z.string().optional(),
  licenseDate: z.string().optional(),
  suspensionDate: z.string().optional(),
};

export const hasValidDateRange = (value: {
  dateFrom: string;
  dateTo?: string;
}): boolean => !value.dateTo || value.dateTo >= value.dateFrom;

const isWithinRange = (
  date: string | undefined,
  dateFrom: string,
  dateTo?: string
): boolean => !date || (date >= dateFrom && (!dateTo || date <= dateTo));

export const hasValidPlantStatusDates = (value: {
  currentStatus?: PlantStatus;
  dateFrom: string;
  dateTo?: string;
  licenseDate?: string;
  suspensionDate?: string;
}): boolean => {
  if (!hasValidDateRange(value)) return false;

  const requiresCese =
    value.currentStatus === PlantStatus.FINALIZADO ||
    value.currentStatus === PlantStatus.RENUNCIA;
  const requiresLicense =
    value.currentStatus === PlantStatus.LICENCIA_TRANSITORIA;
  const requiresSuspension = value.currentStatus === PlantStatus.SUSPENDIDO;

  if (requiresCese && !value.dateTo) return false;
  if (requiresLicense && !value.licenseDate) return false;
  if (requiresSuspension && !value.suspensionDate) return false;
  if (!isWithinRange(value.licenseDate, value.dateFrom, value.dateTo)) return false;
  if (!isWithinRange(value.suspensionDate, value.dateFrom, value.dateTo)) return false;

  return true;
};

export const plantPositionSchema = z
  .object(plantPositionFields)
  .refine(hasValidDateRange, {
    path: ["dateTo"],
    message: "La fecha de fin no puede ser anterior al inicio",
  })
  .refine(hasValidPlantStatusDates, {
    path: ["licenseDate", "suspensionDate"],
    message: "Las fechas no son coherentes con el estado seleccionado",
  });

export const computeAvailablePoints = (
  pointsAvailable: number,
  amountPoint: number
): number => Math.floor((pointsAvailable * amountPoint) / 100);

type PlantPositionFormPayload = {
  position: { id: number };
  agent: { id: number };
  organizationalSubUnit: number;
  characterPlant: CharacterPlant;
  currentStatus: PlantStatus;
  dateFrom: string;
  dateTo?: string;
  licenseDate?: string;
  suspensionDate?: string;
  reasonForMovement: string;
};

const characterPlantApi: Record<CharacterPlant, string> = {
  [CharacterPlant.ORDINARIO]: "ORDINARIO",
  [CharacterPlant.INTERINO]: "INTERINO",
  [CharacterPlant.CONTRATADO]: "CONTRATADO",
};

const plantStatusApi: Record<PlantStatus, string> = {
  [PlantStatus.ACTIVO]: "ACTIVO",
  [PlantStatus.LICENCIA_TRANSITORIA]: "LICENCIA_TRANSITORIA",
  [PlantStatus.OCUPADO_TRANSITORIAMENTE]: "OCUPADO_TRANSITORIAMENTE",
  [PlantStatus.FINALIZADO]: "FINALIZADO",
  [PlantStatus.RENUNCIA]: "FINALIZADO",
  [PlantStatus.SUSPENDIDO]: "SUSPENDIDO",
};

const plantStatusForm: Record<string, PlantStatus> = {
  ACTIVO: PlantStatus.ACTIVO,
  LICENCIA_TRANSITORIA: PlantStatus.LICENCIA_TRANSITORIA,
  OCUPADO_TRANSITORIAMENTE: PlantStatus.OCUPADO_TRANSITORIAMENTE,
  FINALIZADO: PlantStatus.FINALIZADO,
  SUSPENDIDO: PlantStatus.SUSPENDIDO,
};

export const toCharacterPlantApi = (value?: string): string => {
  const key = Object.keys(characterPlantApi).find(
    (item) => item === value || characterPlantApi[item as CharacterPlant] === value
  );
  return key ? characterPlantApi[key as CharacterPlant] : "ORDINARIO";
};

export const toPlantStatusApi = (value?: string): string => {
  const key = Object.keys(plantStatusApi).find(
    (item) => item === value || plantStatusApi[item as PlantStatus] === value
  );
  return key ? plantStatusApi[key as PlantStatus] : "ACTIVO";
};

export const toPlantStatusForm = (value?: string): PlantStatus => {
  if (!value) return PlantStatus.ACTIVO;
  const key = Object.keys(plantStatusForm).find(
    (item) => item === value || plantStatusForm[item] === value
  );
  return key ? plantStatusForm[key] : PlantStatus.ACTIVO;
};

export const toPlantPositionRequest = (
  data: PlantPositionFormPayload
): PlantPositionRequest => ({
  id: 0,
  positionId: data.position.id,
  agentId: data.agent.id,
  organizationalSubUnit: data.organizationalSubUnit,
  characterplantID: characterPlantApi[data.characterPlant],
  currentStatusID: plantStatusApi[data.currentStatus],
  dateFrom: data.dateFrom,
  dateTo: data.dateTo?.trim() || undefined,
  licenseDate: data.licenseDate?.trim() || undefined,
  suspensionDate: data.suspensionDate?.trim() || undefined,
  reasonForMovement: data.reasonForMovement,
});
