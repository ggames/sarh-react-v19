import { createAsyncThunk } from "@reduxjs/toolkit";
import axiosWithAuth from "../../api/api.axios";
import { PlantFilter } from "../../models/plantFilter";
import { AxiosError } from "axios";
import { PlantOfPositionDto } from "../../models/plant-position";
import { PlantStatus } from "../../constants/PlantStatus";
import { CharacterPlant } from "../../constants/CharacterPlant";
import { abortConfig } from "@/utils/requestAbort";

const statusByOrdinal: Record<string, PlantStatus> = {
  "0": PlantStatus.ACTIVO,
  "1": PlantStatus.LICENCIA_TRANSITORIA,
  "2": PlantStatus.OCUPADO_TRANSITORIAMENTE,
  "3": PlantStatus.FINALIZADO,
  "4": PlantStatus.SUSPENDIDO,
};

const statusByName: Record<string, PlantStatus> = {
  ACTIVO: PlantStatus.ACTIVO,
  LICENCIA_TRANSITORIA: PlantStatus.LICENCIA_TRANSITORIA,
  OCUPADO_TRANSITORIAMENTE: PlantStatus.OCUPADO_TRANSITORIAMENTE,
  FINALIZADO: PlantStatus.FINALIZADO,
  SUSPENDIDO: PlantStatus.SUSPENDIDO,
  RENUNCIA: PlantStatus.RENUNCIA,
};

const characterPlantMap: Record<string, CharacterPlant> = {
  "0": CharacterPlant.ORDINARIO,
  "1": CharacterPlant.INTERINO,
  "2": CharacterPlant.CONTRATADO,
};

const resolveStatus = (dto: PlantOfPositionDto): PlantStatus => {
  const byOrdinal = statusByOrdinal[dto.currentStatusID];
  if (byOrdinal) return byOrdinal;

  const normalizedName = dto.statusName?.trim().toUpperCase() ?? dto.currentStatusID?.trim().toUpperCase();
  return statusByName[normalizedName] ?? (dto.currentStatusID as PlantStatus);
};

const mapPlantDtoToModel = (dto: PlantOfPositionDto): PlantOfPositionDto => ({
  ...dto,
  currentStatusID: resolveStatus(dto),
  characterplantID: characterPlantMap[dto.characterplantID] ?? (dto.characterplantID as CharacterPlant),
});

export const searchPlantReport = createAsyncThunk<
  PlantOfPositionDto[],
  PlantFilter,
  { rejectValue: string }
>("plantReport/searchPlantReport", async (filter, { rejectWithValue, signal }) => {
  try {
    const { data } = await axiosWithAuth.get<PlantOfPositionDto[]>("/plant/search/", {
      params: filter,
      ...abortConfig(signal),
    });
    return data.map(mapPlantDtoToModel);
  } catch (err) {
    const error = err as AxiosError<{ message?: string }>;
    return rejectWithValue(
      error.response?.data?.message || "Error al buscar el reporte de planta"
    );
  }
});
