import { createAsyncThunk } from "@reduxjs/toolkit";
import { stringifyError } from "@/utils/errorMessage";
import { AxiosError } from "axios";
import axiosWithAuth from "../../api/api.axios";
import { toast } from "react-toastify";
import { abortArgs, isRequestAborted } from "@/utils/requestAbort";
import { hasPendingOperation } from "@/features/operations/operationSelectors";
import {
  PointWithId,
  Point,
  PercentagePoint,
  AmountPoint,
} from "../../models/point";

export const fetchPoints = createAsyncThunk<
  PointWithId[],
  void,
  { rejectValue: string }
 >("points/fetchPoints", async (_, { rejectWithValue, signal }) => {
  try {
    const { data } = await axiosWithAuth.get<PointWithId[]>("/point/all", ...abortArgs(signal));

    return data.sort((a, b) => a.positionCode - b.positionCode);
  } catch (error) {
    return rejectWithValue(stringifyError(error));
  }
}, { condition: (_, { getState }) => !hasPendingOperation(getState, "points/fetchPoints") });

export const fetchPointById = createAsyncThunk<
  PointWithId,
  { point_id: number },
  { rejectValue: string }
 >("points/fetchPointById", async ({ point_id }, { rejectWithValue, signal }) => {
  try {
    const { data } = await axiosWithAuth.get<PointWithId>(
      `/point/${point_id}`,
      ...abortArgs(signal)
    );

    return data;
  } catch (error) {
    return rejectWithValue(stringifyError(error));
  }
});

export const createPoint = createAsyncThunk<
  PointWithId,
  { point: Point },
  { rejectValue: string }
 >("points/createPoint", async ({ point }, { rejectWithValue, signal }) => {
  try {
    const { data } = await axiosWithAuth.post<PointWithId>(
      "/point/create",
      point,
      ...abortArgs(signal)
    );

    return data;
  } catch (error) {
    return rejectWithValue(stringifyError(error));
  }
});

export const updatePointByPercentage = createAsyncThunk<
  void,
  { percentage: PercentagePoint },
  { rejectValue: string }
 >("points/updatePointByPercentage", async ({ percentage }, { rejectWithValue, signal }) => {
  try {
    const { data } = await axiosWithAuth.post<void>(
      `/point/parity`,
      percentage,
      ...abortArgs(signal)
    );
    return data;
  } catch (error: unknown) {
    if (isRequestAborted(error, signal)) return rejectWithValue(stringifyError(error));
    if (error instanceof AxiosError) {

      const errorMsg =
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Error al actualizar puntos por porcentaje";
      return rejectWithValue(errorMsg);
    }
    return rejectWithValue(stringifyError(error));
  }
});

export const updatePoint = createAsyncThunk<
  { id: number; amountPoint: number },
  { point_id: number; amount_point: AmountPoint },
  { rejectValue: string }
>(
  "points/updatePoint",
  async ({ point_id, amount_point }, { rejectWithValue, signal }) => {
    try {
      await axiosWithAuth.put<void>(
        `/point/parity/${point_id}`,
        amount_point,
        ...abortArgs(signal)
      );
      return { id: point_id, amountPoint: amount_point.amountPositionNew };
    } catch (error: unknown) {
      if (isRequestAborted(error, signal)) return rejectWithValue(stringifyError(error));
      if (error instanceof AxiosError) {
        const errorMsg =
          error.response?.data?.message ||
          error.response?.data?.error ||
          error.message ||
          "Error al actualizar el punto";
        return rejectWithValue(errorMsg);
      }
      return rejectWithValue(stringifyError(error));
    }
  }
);

export const deletePoint = createAsyncThunk<
  number,
  number,
  { rejectValue: string }
>(
  "points/deletePoint",
  async (pointId, { rejectWithValue, signal }) => {
    try {
      await axiosWithAuth.delete(`/point/${pointId}`, ...abortArgs(signal));
      toast.success("Punto de cargo eliminado con éxito");
      return pointId;
    } catch (error: unknown) {
      if (isRequestAborted(error, signal)) return rejectWithValue(stringifyError(error));
      if (error instanceof AxiosError) {
        const errorMsg =
          error.response?.data?.message ||
          error.response?.data?.error ||
          "No se pudo eliminar el punto de cargo";
        toast.error(errorMsg);
        return rejectWithValue(errorMsg);
      }
      toast.error("Error inesperado al eliminar el punto");
      return rejectWithValue(stringifyError(error));
    }
  }
);

