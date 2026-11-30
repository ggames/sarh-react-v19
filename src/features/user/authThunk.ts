import { createAsyncThunk } from "@reduxjs/toolkit";
import axiosWithAuth, {
  publicClient,
  normalizeApiError,
  refreshAccessToken,
} from "@/api/api.axios";
import { queryClient } from "@/api/queryClient";
import { logoutUser } from "@/services/userService";
import { logout as logoutAction } from "./authActions";
import { notifyError, notifySuccess } from "../notifications/notificationActions";
import { abortArgs, isRequestAborted } from "@/utils/requestAbort";

interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}

interface LoginResponse {
  accessToken: string;
  username: string;
  roles: string[];
  user?: string;
  refreshToken?: string;
  mustChangePassword?: boolean;
  status?: string | boolean;
}

export const bootstrapAuth = createAsyncThunk(
  "auth/bootstrap",
  async (_, thunkAPI) => {
    try {
      return await refreshAccessToken();
    } catch (error) {
      const { message } = normalizeApiError(error);
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const loginUser = createAsyncThunk(
  "auth/login",
  async (credentials: { username: string; password: string }, { dispatch, rejectWithValue, signal }) => {
    try {
      const response = await publicClient.post<LoginResponse>(
        "/auth/log-in",
        credentials,
        ...abortArgs(signal)
      );
      return response.data;
    } catch (error) {
      const { message } = normalizeApiError(error);
      if (isRequestAborted(error, signal)) return rejectWithValue(message);
      dispatch(notifyError(message));
      return rejectWithValue(message);
    }
  }
);

export const changePasswordThunk = createAsyncThunk(
  "auth/changePassword",
  async (changePass: ChangePasswordPayload, { rejectWithValue, signal }) => {
    try {
      const result = await axiosWithAuth.post<{ message: string }>(
        "/auth/change",
        changePass,
        ...abortArgs(signal)
      );
      await refreshAccessToken();
      return result.data;
    } catch (error) {
      const { message } = normalizeApiError(error);
      if (isRequestAborted(error, signal)) return rejectWithValue(message);
      return rejectWithValue(message);
    }
  }
);

export const resetPasswordThunk = createAsyncThunk(
  "auth/resetPassword",
  async (id: number, { dispatch, rejectWithValue, signal }) => {
    try {
      const res = await publicClient.post(
        `/api/admin/user/${id}/reset-password`,
        undefined,
        ...abortArgs(signal)
      );
      dispatch(
        notifySuccess(
          "Se ha restablecido la contraseña provisoria y enviado el correo electrónico."
        )
      );
      return res.data;
    } catch (error) {
      const { message } = normalizeApiError(error);
      if (isRequestAborted(error, signal)) return rejectWithValue(message);
      dispatch(notifyError(message));
      return rejectWithValue(message);
    }
  }
);

export const logoutSession = createAsyncThunk("auth/logoutSession", async (_, { dispatch }) => {
  // Limpiar la sesión antes de la llamada de red: si el backend tarda o falla,
  // la UI ya debe considerar al usuario deslogueado y navegar a /login.
  dispatch(logoutAction());
  queryClient.clear();
  window.dispatchEvent(new CustomEvent("auth:logout"));

  try {
    await logoutUser();
  } catch {
    return;
  }
});
