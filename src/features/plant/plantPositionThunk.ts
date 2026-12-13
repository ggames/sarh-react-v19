import { createAsyncThunk } from "@reduxjs/toolkit";
import { stringifyError } from "@/utils/errorMessage";
import axiosWithAuth from "../../api/api.axios";

import {
  PlantOfPositionDto,
  PlantPositionRequest,
  PlantPositionWithId,
} from "../../models/plant-position";
import { AxiosError } from "axios";
import { toast } from "react-toastify";
import { abortArgs, isRequestAborted } from "@/utils/requestAbort";
import { hasPendingOperation } from "@/features/operations/operationSelectors";

export const fetchPlantPositions = createAsyncThunk<
  PlantOfPositionDto[],
  void,
  { rejectValue: string }
 >("plant/fetchAll", async (_, { rejectWithValue, signal }) => {
  try {
    const { data } = await axiosWithAuth.get<PlantOfPositionDto[]>(
      "/plant/all",
      ...abortArgs(signal)
    );

    return data;
  } catch (error) {
    return rejectWithValue(stringifyError(error));
  }
}, { condition: (_, { getState }) => !hasPendingOperation(getState, "plant/fetchAll") });

export const fetchPlantsOfPositionById = createAsyncThunk<
  PlantPositionWithId,
  { plantId: number },
  { rejectValue: string }
 >("plant/fetchById", async ({ plantId }, { rejectWithValue, signal }) => {
  try {
    const { data } = await axiosWithAuth.get(`/plant/${plantId}`, ...abortArgs(signal));

    return data;
  } catch (error) {
    return rejectWithValue(stringifyError(error));
  }
});

export const addPlantPosition = createAsyncThunk<
  PlantPositionWithId,
  PlantPositionRequest,
  { rejectValue: string }
>(
  "plant/add",
  async (plantPositionRequest: PlantPositionRequest, { rejectWithValue, signal }) => {
    try {
      const { data } = await axiosWithAuth.post<PlantPositionWithId>(
        "/plant/create",
        plantPositionRequest,
        ...abortArgs(signal)
      );
      return data as PlantPositionWithId;
    } catch (error) {
      return rejectWithValue(stringifyError(error));
    }
  }
);

export const updatePlantPosition = createAsyncThunk<
  PlantPositionWithId,
  { plantId: number; plantPositionRequest: PlantPositionRequest },
  { rejectValue: string }
>(
  "plant/update/",
  async ({ plantId, plantPositionRequest }, { rejectWithValue, signal }) => {
    try {
      const { data } = await axiosWithAuth.put<PlantPositionWithId>(
        `/plant/update/${plantId}`,
        plantPositionRequest,
        ...abortArgs(signal)
      );
      return data as PlantPositionWithId;
    } catch (error) {
      return rejectWithValue(stringifyError(error));
    }
  }
);

export const deletePlantPosition = createAsyncThunk<
  number,
  number,
  { rejectValue: string }
>(
  "plant/delete",
  async (plantId, { rejectWithValue, signal }) => {
    try {
      await axiosWithAuth.delete(`/plant/${plantId}`, ...abortArgs(signal));
      toast.success("Designación eliminada con éxito");
      return plantId;
    } catch (error) {
      if (isRequestAborted(error, signal)) return rejectWithValue(stringifyError(error));
      if (error instanceof AxiosError) {
        const msg = error.response?.data?.message || "No se pudo eliminar la designación";
        toast.error(msg);
        return rejectWithValue(msg);
      }
      toast.error("Error inesperado al eliminar la designación");
      return rejectWithValue("Error inesperado");
    }
  }
);

