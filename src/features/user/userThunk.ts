import { createAsyncThunk } from "@reduxjs/toolkit";
import { stringifyError } from "@/utils/errorMessage";
import { fetchUserPhoto } from "../../services/userService";
import { setUserData, setUserPhoto } from "./userActions";
import { UserResponse  } from "../../models/user";
import axiosWithAuth from "../../api/api.axios";
import { AxiosError } from "axios";
import { abortArgs, isRequestAborted } from "@/utils/requestAbort";
import { hasPendingOperation } from "@/features/operations/operationSelectors";
import { toast } from "react-toastify";




export const loadUserSession = createAsyncThunk(
  "user/loadSession",
  async (
    { username, }: { username: string; },
    { dispatch, rejectWithValue }
  ) => {
    try {
      // Setea datos básicos del usuario
      dispatch(setUserData({ username }));

      // Obtiene la foto desde el backend
      const photoUrl = await fetchUserPhoto(username);

      dispatch(setUserPhoto(photoUrl));     // Retorna la foto (se pasa al fulfilled)
      return photoUrl;
    } catch (error) {
      return rejectWithValue("No se pudo cargar la foto del usuario" + stringifyError(error));
    }
  }
);

export const fetchAllUsers = createAsyncThunk<UserResponse[], void, { rejectValue: string }>(
  "user/fetchAllUsers",
  async (_, { rejectWithValue, signal }) => {
    try {
      const { data } = await axiosWithAuth.get("user/all", ...abortArgs(signal));
      return data;
    } catch (error) {
      if (error instanceof AxiosError) {
        const message = error.response?.data?.message || "Error al listar usuarios";
        return rejectWithValue(message);
      }
      return rejectWithValue(stringifyError(error));
    }
  },
  { condition: (_, { getState }) => !hasPendingOperation(getState, "user/fetchAllUsers") }
);

export const fetchUserById = createAsyncThunk<UserResponse, number, { rejectValue: string }>(
  "user/fetchUserById",
  async (id, { rejectWithValue, signal }) => {
    try {
      const res = await axiosWithAuth.get(`/user/${id}`, ...abortArgs(signal));
      return res.data;
    } catch (error) {
      if (error instanceof AxiosError) {
        return rejectWithValue(error.response?.data?.message || stringifyError(error));
      }
      return rejectWithValue(stringifyError(error));
    }
  }
);

export const deleteUser = createAsyncThunk<number, number, { rejectValue: string }>(
  "user/deleteUser",
  async (userId, { rejectWithValue, signal }) => {
    try {
      await axiosWithAuth.delete(`user/${userId}`, ...abortArgs(signal));
      toast.success("Usuario eliminado con éxito");
      return userId;
    } catch (error) {
      if (isRequestAborted(error, signal)) return rejectWithValue(stringifyError(error));
      if (error instanceof AxiosError) {
        const message = error.response?.data?.message || "Error al eliminar usuario";
        toast.error(message);
        return rejectWithValue(message);
      }
      toast.error("Error inesperado al eliminar el usuario");
      return rejectWithValue(stringifyError(error));
    }
  }
);

