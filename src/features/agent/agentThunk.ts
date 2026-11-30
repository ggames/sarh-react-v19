// features/agent/agentThunks.ts
import { createAsyncThunk } from "@reduxjs/toolkit";
import { stringifyError } from "@/utils/errorMessage";
import axiosWithAuth from "../../api/api.axios";
import { Agent } from "../../models/agent";
import { AgentWithId } from "../../models/agent.d";
import { toast } from "react-toastify";
import { AxiosError } from "axios";
import { abortArgs, abortConfig, isRequestAborted } from "@/utils/requestAbort";
import { hasPendingOperation } from "@/features/operations/operationSelectors";


export const fetchAgents = createAsyncThunk<AgentWithId[], number, { rejectValue: string}>(
  "agent/all",
  async (pageParam, { rejectWithValue, signal }) => {
    try {
      const { data } = await axiosWithAuth.get<AgentWithId[]>("agent/all", {
        params: pageParam,
        ...abortConfig(signal),
      });
      return data;
    } catch (error) {
      return rejectWithValue(stringifyError(error));
    }
  },
  { condition: (_, { getState }) => !hasPendingOperation(getState, "agent/all") }
);

export const fetchAgentById = createAsyncThunk<AgentWithId, {agentId: number}, { rejectValue: string}>(
  "agent/fetchById",
  async ({agentId}, { rejectWithValue, signal }) => {
    try {
      const { data } = await axiosWithAuth.get<AgentWithId>(
        `/agent/${agentId}`,
        ...abortArgs(signal)
      );
    
      return data;
    } catch (error) {
      if (isRequestAborted(error, signal)) return rejectWithValue(stringifyError(error));
       if(error instanceof AxiosError && (error.response?.status === 404)){
        toast.error( error.response?.data?.message );
        return rejectWithValue( error.response?.data?.message);
      }

      return rejectWithValue("Error inesperado" + stringifyError(error));
    }
  }
);

export const fetchAgentByDocument = createAsyncThunk(
  "agent/document",
  async (document: string, { rejectWithValue, signal }) => {
    try {
      const { data } = await axiosWithAuth.get<AgentWithId>(
        `/agent/document/${document}`,
        ...abortArgs(signal)
      );
      return data;
    } catch (error) {
      return rejectWithValue(stringifyError(error));
    }
  }
);

export const addAgent = createAsyncThunk<
  AgentWithId,
  Agent,
  { rejectValue: string }
 >("agent/add", async (agent, { rejectWithValue, signal }) => {
  try {
    const { data } = await axiosWithAuth.post<AgentWithId>(
      "/agent/create",
      agent,
      ...abortArgs(signal)
    );


    toast.success("El agente se ha creado con exito");
    return data as AgentWithId;
  } catch (error) {
     if (isRequestAborted(error, signal)) return rejectWithValue(stringifyError(error));
     if(error instanceof AxiosError && (error.response?.status === 400 && error.response?.data)){
      const validationErrors = error.response.data as Record<string, string>;

        // Mostrar todos los errores en toast
        Object.values(validationErrors).forEach((msg: string) => {
          toast.error(msg);
        });
        return rejectWithValue(String(validationErrors));
      }
    return rejectWithValue("Error inesperado");
  }
});

export const updateAgent = createAsyncThunk<
  AgentWithId,
  { agentId: number; agent: AgentWithId },
  { rejectValue: string }
>(
  "agent/update",
  async (
    { agentId, agent },
    { rejectWithValue, signal }
  ) => {
    try {
      const { data } = await axiosWithAuth.put<AgentWithId>(
        `/agent/update/${agentId}`,
        agent,
        ...abortArgs(signal)
      );


      return data as AgentWithId;
    } catch (error) {
      return rejectWithValue(stringifyError(error));
    }
  }
);

export const deleteAgent = createAsyncThunk<number, number, { rejectValue: string }>(
  "agent/delete",
  async (agentId, { rejectWithValue, signal }) => {
    try {
      await axiosWithAuth.delete(`/agent/${agentId}`, ...abortArgs(signal));
      toast.success("Agente eliminado con éxito");
      return agentId;
    } catch (error) {
      if (isRequestAborted(error, signal)) return rejectWithValue(stringifyError(error));
      if (error instanceof AxiosError) {
        const msg = error.response?.data?.message || "No se pudo eliminar el agente";
        toast.error(msg);
        return rejectWithValue(msg);
      }
      toast.error("Error inesperado al eliminar el agente");
      return rejectWithValue("Error inesperado");
    }
  }
);
