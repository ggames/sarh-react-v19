import { createAsyncThunk } from "@reduxjs/toolkit";
import { stringifyError } from "@/utils/errorMessage";
import axiosWithAuth from "../../api/api.axios";
import {
  OrganizationalUnit,
  OrganizationalUnitDto,
  OrganizationalUnitWithId,
} from "../../models/organizationalUnit.d";
import { toast } from "react-toastify";
import { AxiosError } from "axios";
import { abortArgs, isRequestAborted } from "@/utils/requestAbort";
import { hasPendingOperation } from "@/features/operations/operationSelectors";

export const fetchOrganizationalUnit = createAsyncThunk<
  OrganizationalUnitWithId[],
  void,
  { rejectValue: string }
 >("organizational/fetchAll", async (_, { rejectWithValue, signal }) => {
  try {
    const { data } = await axiosWithAuth.get<OrganizationalUnitWithId[]>(
      "organizational/all",
      ...abortArgs(signal)
    );

    return data;
  } catch (error) {
    return rejectWithValue(stringifyError(error));
  }
}, { condition: (_, { getState }) => !hasPendingOperation(getState, "organizational/fetchAll") });

export const fetchOrganizationalById = createAsyncThunk<
  OrganizationalUnitWithId,
  { organizational_id: number },
  { rejectValue: string }
>(
  "organizational/fetchById",
  async ({ organizational_id }, { rejectWithValue, signal }) => {
    try {
      const { data } = await axiosWithAuth.get<OrganizationalUnitWithId>(
        `organizational/${organizational_id}`,
        ...abortArgs(signal)
      );
      return data;
    } catch (error) {
      return rejectWithValue(stringifyError(error));
    }
  }
);

export const fetchOrganizationalUnitDto = createAsyncThunk<
  OrganizationalUnitDto[],
  void,
  { rejectValue: string }
 >("organizational/fetchAllDto", async (_, { rejectWithValue, signal }) => {
  try {
    const { data } = await axiosWithAuth.get<OrganizationalUnitDto[]>(
      "organizational/dto/all",
      ...abortArgs(signal)
    );

    return data;
  } catch (error) {
    return rejectWithValue(stringifyError(error));
  }
}, { condition: (_, { getState }) => !hasPendingOperation(getState, "organizational/fetchAllDto") });
/* export const fetchOrganizationalUnitDto = createAsyncThunk<OrganizationalUnitDto[], { rejectValue: string}>(
  "organizational/fetchAllDto", async (_, { rejectWithValue }) => {
    try {
      const {data} = await axiosWithAuth.get<OrganizationalUnitDto[]>("organizational/allDto");
      return data;
    } catch (error) {
       return rejectWithValue(error);
    }
  }
); */

export const addOrganizationalUnit = createAsyncThunk<
  OrganizationalUnitWithId,
  OrganizationalUnit,
  { rejectValue: string }
 >("organizational/add", async (organizational, { rejectWithValue, signal }) => {
  try {
    const { data } = await axiosWithAuth.post<OrganizationalUnitWithId>(
      "organizational/create",
      organizational,
      ...abortArgs(signal)
    );

    toast.success("El departamento academico se creo con exito");
    return data as OrganizationalUnitWithId;
  } catch (error) {
    if (isRequestAborted(error, signal)) return rejectWithValue(stringifyError(error));
    if(error instanceof AxiosError && ((error.response?.status === 400 || error.response?.status === 422  ) && error.response.data)){

        const validationErrors = error.response.data as Record<string, string>;
        Object.values(validationErrors).forEach((msg:string)=> toast.error(msg));
        
        return rejectWithValue(String(validationErrors));
      }
      return rejectWithValue("Error inesperado");
  }
});

export const updateOrganizationaUnit = createAsyncThunk<
  OrganizationalUnitWithId,
  { organizationalId: number; organizational: OrganizationalUnit },
  { rejectValue: string }
>(
  "organizational/update",
  async ({ organizationalId, organizational }, { rejectWithValue, signal }) => {
    try {
      const { data } = await axiosWithAuth.put(
        `organizational/update/${organizationalId}`,
        organizational,
        ...abortArgs(signal)
      );

      toast.success("El departamento academico se actualizo correctamente");
      return data as OrganizationalUnitWithId;
    } catch (error ) {
      if (isRequestAborted(error, signal)) return rejectWithValue(stringifyError(error));
      if(error instanceof AxiosError && ((error.response?.status === 400 || error.response?.status === 422  ) && error.response.data)){
        const validationErrors = error.response.data as Record<string, string>;
        Object.values(validationErrors).forEach((msg:string)=> toast.error(msg));
        
        return rejectWithValue(String(validationErrors));
      }
      return rejectWithValue("Error inesperado");
    }
  }
);

export const deleteOrganizationalUnit = createAsyncThunk<number, number, { rejectValue: string }>(
  "organizational/delete",
  async (organizationalId, { rejectWithValue, signal }) => {
    try {
      await axiosWithAuth.delete(`organizational/${organizationalId}`, ...abortArgs(signal));
      toast.success("Departamento académico eliminado con éxito");
      return organizationalId;
    } catch (error) {
      if (isRequestAborted(error, signal)) return rejectWithValue(stringifyError(error));
      if (error instanceof AxiosError) {
        const msg = error.response?.data?.message || "No se pudo eliminar el departamento académico";
        toast.error(msg);
        return rejectWithValue(msg);
      }
      toast.error("Error inesperado al eliminar el departamento");
      return rejectWithValue("Error inesperado");
    }
  }
);
