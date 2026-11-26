import { createAsyncThunk } from "@reduxjs/toolkit";
import { stringifyError } from "@/utils/errorMessage";
import axiosWithAuth from "../../api/api.axios";
import { Transformation, TransformationWithId } from "../../models/transformation";
import { toast } from "react-toastify";
import { AxiosError } from "axios";
import { abortArgs, isRequestAborted } from "@/utils/requestAbort";
import { hasPendingOperation } from "@/features/operations/operationSelectors";


export const fetchTransformations = createAsyncThunk<
  TransformationWithId[],
  void,
  { rejectValue: string }
 >("fetchTransformation/all", async (_, { rejectWithValue, signal }) => {
  try {
    const { data } = await axiosWithAuth.get("/transformation/all", ...abortArgs(signal));

    return data;
  } catch (error) {
    return rejectWithValue(stringifyError(error));
  }
}, { condition: (_, { getState }) => !hasPendingOperation(getState, "fetchTransformation/all") });

export const fetchTransformationLast = createAsyncThunk<
  TransformationWithId,
  void,
  { rejectValue: string }
 >("fetchTransformationLast/last", async (_, { rejectWithValue, signal }) => {
  try {
    const { data } = await axiosWithAuth.get("/transformation/last", ...abortArgs(signal));

    return data;
  } catch (error) {
    return rejectWithValue(stringifyError(error));
  }
}, { condition: (_, { getState }) => !hasPendingOperation(getState, "fetchTransformationLast/last") });

export const addTransformation = createAsyncThunk<TransformationWithId, Transformation, { rejectValue: string }>(
  "addTransformation/add", async (transformation, { rejectWithValue, signal }) => {
    try {
      const { data } = await axiosWithAuth.post<TransformationWithId>(
        "transformation/create",
        transformation,
        ...abortArgs(signal)
      );
      return data;
    } catch (error) {
      if (isRequestAborted(error, signal)) return rejectWithValue(stringifyError(error));
      if (error instanceof AxiosError && (error.response?.status === 400 && error.response?.data)) {
        const validationErrors = error.response.data as Record<string, string>;

        // Mostrar todos los errores en toast
        Object.values(validationErrors).forEach((msg: string) => {
          toast.error(msg);
        });
        return rejectWithValue(String(validationErrors));
      }

      return rejectWithValue(stringifyError(error));

    }
  }
);

export const deleteTransformation = createAsyncThunk<
  number,
  number,
  { rejectValue: string }
>(
  "transformation/delete",
  async (id, { rejectWithValue, signal }) => {
    try {
      await axiosWithAuth.delete(`/transformation/${id}`, ...abortArgs(signal));
      toast.success("Transformación eliminada con éxito");
      return id;
    } catch (error) {
      if (isRequestAborted(error, signal)) return rejectWithValue(stringifyError(error));
      if (error instanceof AxiosError) {
        const msg = error.response?.data?.message || "No se pudo eliminar la transformación";
        toast.error(msg);
        return rejectWithValue(msg);
      }
      toast.error("Error inesperado al eliminar la transformación");
      return rejectWithValue("Error inesperado");
    }
  }
);

