import { createAsyncThunk } from "@reduxjs/toolkit";
import { publicClient, normalizeApiError, refreshAccessToken } from "@/api/api.axios";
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
      const result = await publicClient.post<{ message: string }>(
        "/auth/change",
        changePass,
        ...abortArgs(signal)
      );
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
  try {
    await logoutUser();
  } catch {
    return;
  } finally {
    dispatch(logoutAction());
    queryClient.clear();
    window.dispatchEvent(new CustomEvent("auth:logout"));
  }
});
