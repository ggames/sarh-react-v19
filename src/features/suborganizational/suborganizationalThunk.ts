import { createAsyncThunk } from "@reduxjs/toolkit";
import { stringifyError } from "@/utils/errorMessage";


import axiosWithAuth from "../../api/api.axios";
import {
  OrganizationalSubUnitWithId,
  OrganizationalSubUnitDto,
  OrganizationalSubUnit
} from "../../models/organizationalSubUnit";
import { toast } from "react-toastify";
import { AxiosError } from "axios";
import { abortArgs, isRequestAborted } from "@/utils/requestAbort";
import { hasPendingOperation } from "@/features/operations/operationSelectors";


export const fetchSuborganizationalUnits = createAsyncThunk<
  OrganizationalSubUnitDto[],
  void,
  { rejectValue: string }
 >("suborganizationalUnit/all", async (_, { rejectWithValue, signal }) => {
  try {
    const { data } = await axiosWithAuth.get<OrganizationalSubUnitDto[]>(
      "suborganizational/dto/all",
      ...abortArgs(signal)
    );


    return data;
  } catch (error) {
    return rejectWithValue(stringifyError(error));
  }
}, { condition: (_, { getState }) => !hasPendingOperation(getState, "suborganizationalUnit/all") });

export const fetchSuborganizationalById = createAsyncThunk<
  OrganizationalSubUnitWithId,
  { suborganizational_id: number },
  { rejectValue: string }
>(
  "suborganizationalUnit/fetchById",
  async ({ suborganizational_id }, { rejectWithValue, signal }) => {
    try {
      const { data } = await axiosWithAuth.get<OrganizationalSubUnitWithId>(
        `suborganizational/${suborganizational_id}`,
        ...abortArgs(signal)
      );
      return data;
    } catch (error) {
      return rejectWithValue(stringifyError(error));
    }
  }
);

export const addSuborganizational = createAsyncThunk<
  OrganizationalSubUnitWithId,
  OrganizationalSubUnit,
  { rejectValue: string }
 >("suborganizationalUnit/add", async (suborganizational, { rejectWithValue, signal }) => {
  try {
    const { data } = await axiosWithAuth.post<OrganizationalSubUnitWithId>(
      "suborganizational/create", suborganizational, ...abortArgs(signal)
    );

    toast.success("La materia se ha creado exitosamente");
    return data;
  } catch (error) {
    if (isRequestAborted(error, signal)) return rejectWithValue(stringifyError(error));
    if (error instanceof AxiosError && (error.response?.status === 400 && error.response.data)) {

      const validationErrors = error.response.data as Record<string, string>;
      Object.values(validationErrors).forEach((msg: string) => toast.error(msg));

      return rejectWithValue(String(validationErrors));
    }
    return rejectWithValue("Error Inesperado");
  }
});

export const updateSuborganizational = createAsyncThunk<
  OrganizationalSubUnitWithId,
  {
    suborganizational_id: number;
    suborganizational: Partial<OrganizationalSubUnitWithId>;
  },
  { rejectValue: string }
>(
  "suborganizationalUnit/update",
  async ({ suborganizational_id, suborganizational }, { rejectWithValue, signal }) => {
    try {
      const { data } = await axiosWithAuth.put<OrganizationalSubUnitWithId>(
        `suborganizational/update/${suborganizational_id}`,
        suborganizational,
        ...abortArgs(signal)
      );
      toast.success("La materia se ha actualizado con exito");
      return data;
    } catch (error) {
      if (isRequestAborted(error, signal)) return rejectWithValue(stringifyError(error));
      if (error instanceof AxiosError && (error.response?.status === 400 && error.response.data)) {

        const validationErrors = error.response.data as Record<string, string>;
        Object.values(validationErrors).forEach((msg: string) => toast.error(msg));

        return rejectWithValue(String(validationErrors));
      }
      return rejectWithValue("Error Inesperado");
    }
  }
);

export const deleteOrganizationalSubUnit = createAsyncThunk<
  number,
  number,
  { rejectValue: string }
>(
  "suborganizationalUnit/delete",
  async (suborganizationalId, { rejectWithValue, signal }) => {
    try {
      await axiosWithAuth.delete(`suborganizational/${suborganizationalId}`, ...abortArgs(signal));
      toast.success("Cátedra/Área eliminada con éxito");
      return suborganizationalId;
    } catch (error) {
      if (isRequestAborted(error, signal)) return rejectWithValue(stringifyError(error));
      if (error instanceof AxiosError) {
        const msg = error.response?.data?.message || "No se pudo eliminar la cátedra/área";
        toast.error(msg);
        return rejectWithValue(msg);
      }
      toast.error("Error inesperado al eliminar la cátedra/área");
      return rejectWithValue("Error inesperado");
    }
  }
);
