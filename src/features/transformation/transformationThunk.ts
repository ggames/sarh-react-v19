import { createAsyncThunk } from "@reduxjs/toolkit";
import { stringifyError } from "@/utils/errorMessage";
import axiosWithAuth from "../../api/api.axios";
import { Transformation, TransformationWithId } from "../../models/transformation";
import { toast } from "react-toastify";
import { AxiosError } from "axios";
import { abortArgs, abortConfig, isRequestAborted } from "@/utils/requestAbort";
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

type AddTransformationPayload = Transformation;

const buildTransformationFormData = (transformation: AddTransformationPayload): FormData => {
  const { pdfFile, ...body } = transformation;
  const formData = new FormData();
  formData.append(
    "transformation",
    new Blob([JSON.stringify(body)], { type: "application/json" })
  );
  if (pdfFile) {
    formData.append("pdf", pdfFile, pdfFile.name);
  }
  return formData;
};

export const addTransformation = createAsyncThunk<TransformationWithId, AddTransformationPayload, { rejectValue: string }>(
  "addTransformation/add", async (transformation, { rejectWithValue, signal }) => {
    try {
      const useMultipart = Boolean(transformation.pdfFile);
      const { data } = await axiosWithAuth.post<TransformationWithId>(
        "transformation/create",
        useMultipart ? buildTransformationFormData(transformation) : transformation,
        ...abortArgs(signal)
      );
      return data;
    } catch (error) {
      if (isRequestAborted(error, signal)) return rejectWithValue(stringifyError(error));
      if (error instanceof AxiosError && (error.response?.status === 400 && error.response?.data)) {
        const validationErrors = error.response.data as Record<string, string>;

        Object.values(validationErrors).forEach((msg: string) => {
          toast.error(msg);
        });
        return rejectWithValue(String(validationErrors));
      }

      return rejectWithValue(stringifyError(error));
    }
  }
);

const fileNameFromContentDisposition = (header?: string): string | undefined => {
  if (!header) return undefined;
  const utf8Match = header.match(/filename\*=UTF-8''([^;]+)/i);
  if (utf8Match?.[1]) {
    try {
      return decodeURIComponent(utf8Match[1]);
    } catch {
      return utf8Match[1];
    }
  }
  const match = header.match(/filename="?([^";]+)"?/i);
  return match?.[1];
};

export const downloadTransformationPdf = createAsyncThunk<string, number, { rejectValue: string }>(
  "transformation/downloadPdf", async (id, { rejectWithValue, signal }) => {
    try {
      const response = await axiosWithAuth.get<Blob>(`/transformation/${id}/pdf`, {
        responseType: "blob",
        ...abortConfig(signal),
      });
      const fileName = fileNameFromContentDisposition(response.headers["content-disposition"])
        ?? `resolucion-${id}.pdf`;
      const url = window.URL.createObjectURL(new Blob([response.data], { type: "application/pdf" }));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", fileName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      return fileName;
    } catch (error) {
      if (isRequestAborted(error, signal)) return rejectWithValue(stringifyError(error));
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

