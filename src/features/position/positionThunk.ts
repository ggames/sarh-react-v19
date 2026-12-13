import { createAsyncThunk } from "@reduxjs/toolkit";
import { stringifyError } from "@/utils/errorMessage";
import axiosWithAuth from "../../api/api.axios";
import {
  PositionDto,
  PositionRequest,
  PositionRequestWithId,
  PositionWithId,
} from "../../models/position";
import { AxiosError } from "axios";
import { toast } from "react-toastify";
import { abortArgs, isRequestAborted } from "@/utils/requestAbort";
import { hasPendingOperation } from "@/features/operations/operationSelectors";

export const fetchAllPosition = createAsyncThunk<
  PositionWithId,
  void,
  { rejectValue: string }
 >("position/fetchAllPosition", async (_, { rejectWithValue, signal }) => {
  try {
    const { data } = await axiosWithAuth.get("position/allposition", ...abortArgs(signal));

    return data;
  } catch (err) {
    const error = err as AxiosError<{ message: string }>;
    return rejectWithValue(
      error.response?.data.message || "Error al buscar los cargos"
    );
  }
}, { condition: (_, { getState }) => !hasPendingOperation(getState, "position/fetchAllPosition") });

export const fetchPositions = createAsyncThunk(
  "position/fetchAll",
  async (_, { rejectWithValue, signal }) => {
    try {
      const { data } = await axiosWithAuth.get<PositionDto[]>("/position/all", ...abortArgs(signal));
      return data;
    } catch (error) {
      return rejectWithValue(stringifyError(error));
    }
  },
  { condition: (_, { getState }) => !hasPendingOperation(getState, "position/fetchAll") }
);

export const fetchVacantPositions = createAsyncThunk(
  "position/fetchVacant",
  async (_, { rejectWithValue, signal }) => {
    try {
      const { data } = await axiosWithAuth.get<PositionDto[]>(
        "/position/vacant",
        ...abortArgs(signal)
      );
      return data;
    } catch (error) {
      return rejectWithValue(stringifyError(error));
    }
  },
  { condition: (_, { getState }) => !hasPendingOperation(getState, "position/fetchVacant") }
);

export const fetchAvailablePositions = createAsyncThunk(
  "position/fetchAvailable",
  async (_, { rejectWithValue, signal }) => {
    try {
      const { data } = await axiosWithAuth.get<PositionDto[]>(
        "/position/available",
        ...abortArgs(signal)
      );
      return data;
    } catch (error) {
      return rejectWithValue(stringifyError(error));
    }
  },
  { condition: (_, { getState }) => !hasPendingOperation(getState, "position/fetchAvailable") }
);

export const fetchPositionById = createAsyncThunk<
  PositionWithId,
  { positionId: number },
  { rejectValue: string }
 >("/position/fetchById", async ({ positionId }, { rejectWithValue, signal }) => {
  try {
    const { data } = await axiosWithAuth.get<PositionWithId>(
      `/position/${positionId}`,
      ...abortArgs(signal)
    );

    return data;
  } catch (error) {
    return rejectWithValue(stringifyError(error));
  }
});

export const fetchOriginPositions = createAsyncThunk<
  PositionDto[],
  { originId: number | null },
  { rejectValue: string }
 >("position/fetchOrigin", async ({ originId }, { rejectWithValue, signal }) => {
  try {
    const { data } = await axiosWithAuth.get(
      `position/origin/${originId}`,
      ...abortArgs(signal)
    );

    return data;
  } catch (error) {
    return rejectWithValue(stringifyError(error));
  }
});

export const addPosition = createAsyncThunk<
  PositionWithId,
  PositionRequest,
  { rejectValue: string }
 >("/position/add", async (position: PositionRequestWithId, { rejectWithValue, signal }) => {
  try {
    const { data } = await axiosWithAuth.post<PositionWithId>(
      "position/create",
      position,
      ...abortArgs(signal)
    );

    
    toast.success("Cargo se ha creado con éxito");
    return data as PositionWithId;
  } catch (error) {
       if (isRequestAborted(error, signal)) return rejectWithValue(stringifyError(error));
       if(error instanceof AxiosError) {
         const message = error.response?.data.message || "Error al actualizar el cargo";  
         toast.error(message);
         return rejectWithValue(message);                 
      }
      return rejectWithValue("Error inesperado");
  }
});

export const updatePosition = createAsyncThunk<
  PositionWithId,
  { positionId: number; position_request: PositionRequestWithId },
  { rejectValue: string }
>(
  "/position/update",
  async (
    {
      positionId,
      position_request,
    },
    { rejectWithValue, signal }
  ) => {
    try {
      const { data } = await axiosWithAuth.put<PositionWithId>(
        `position/update/${positionId}`,
        position_request,
        ...abortArgs(signal)
      );
       toast.success("Cargo actualizado con éxito");
      return data;
    } catch (error) {
      if (isRequestAborted(error, signal)) return rejectWithValue(stringifyError(error));
      if(error instanceof AxiosError) {
         const message = error.response?.data.message || "Error al actualizar el cargo";  
         toast.error(message);
         return rejectWithValue(message);                 
      }
      return rejectWithValue("Error inesperado");
    }
  }  
);

export const deletePosition = createAsyncThunk<
  number,
  number,
  { rejectValue: string }
>(
  "/position/delete",
  async (positionId, { rejectWithValue, signal }) => {
    try {
      await axiosWithAuth.delete(`position/${positionId}`, ...abortArgs(signal));
      toast.success("Cargo eliminado con éxito");
      return positionId;
    } catch (error) {
      if (isRequestAborted(error, signal)) return rejectWithValue(stringifyError(error));
      if (error instanceof AxiosError) {
        const msg = error.response?.data?.message || "No se pudo eliminar el cargo";
        toast.error(msg);
        return rejectWithValue(msg);
      }
      toast.error("Error inesperado al eliminar el cargo");
      return rejectWithValue("Error inesperado");
    }
  }
);
