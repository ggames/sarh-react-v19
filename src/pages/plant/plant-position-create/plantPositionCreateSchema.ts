import { z } from "zod";
import { CharacterPlant } from "../../../constants/CharacterPlant";
import { PlantStatus } from "../../../constants/PlantStatus";
import {
  hasValidPlantStatusDates,
  plantPositionFields,
} from "../../../domain/plant/plantPosition";

export const plantPositionCreateSchema = z
  .object({
    agent: z.object({
      id: z.number().min(1, "Debe seleccionar un agente"),
      firstname: z.string(),
      lastname: z.string(),
      address: z.string().optional(),
      email: z.string().optional(),
      documenttype: z.enum(["DNI", "PASAPORTE", "CE", "CI", "LE"]),
      document: z.string(),
    }),
    position: z.object({
      id: z.number().min(1, "Debe seleccionar un cargo"),
      namePosition: z.string(),
      nameUnit: z.string(),
      pointsAvailable: z.number(),
      positionStatus: z.enum([
        "ACTIVO",
        "VACANTE_DEFINITIVA",
        "VACANTE_TRANSITORIA",
        "SUPRIMIDO",
      ]),
    }),
    organizationalSubUnit: z.coerce.number().min(1, "Seleccione una materia"),
    reasonForMovement: z.string().min(10, "El motivo es poco claro"),
    ...plantPositionFields,
  })
  .refine(hasValidPlantStatusDates, {
    path: ["licenseDate"],
    message: "Las fechas no son coherentes con el estado seleccionado",
  });

export type PlantPositionCreateForm = z.infer<
  typeof plantPositionCreateSchema
>;

export const plantPositionCreateDefaults: PlantPositionCreateForm = {
  agent: {
    id: 0,
    firstname: "",
    lastname: "",
    address: "",
    email: "",
    documenttype: "DNI",
    document: "",
  },
  position: {
    id: 0,
    namePosition: "",
    nameUnit: "",
    pointsAvailable: 0,
    positionStatus: "ACTIVO",
  },
  organizationalSubUnit: 0,
  reasonForMovement: "",
  characterPlant: CharacterPlant.ORDINARIO,
  currentStatus: PlantStatus.ACTIVO,
  dateFrom: new Date().toISOString().split("T")[0],
  dateTo: "",
  licenseDate: "",
  suspensionDate: "",
};
