import { createSlice } from "@reduxjs/toolkit";
import { bootstrapAuth, changePasswordThunk, loginUser, resetPasswordThunk } from "./authThunk";
import {
  credentialsUpdated,
  loginSuccess,
  logout,
  resetPasswordChanged,
  updateAccessToken,
  updateUserData,
} from "./authActions";

export {
  credentialsUpdated,
  loginSuccess,
  logout,
  resetPasswordChanged,
  updateAccessToken,
  updateUserData,
} from "./authActions";

interface AuthState {
  user: string | null;
  roles: string[];
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
  message: string;
  passwordChanged: boolean;
  mustChangePassword: boolean;
}

const initialState: AuthState = {
  user: null,
  roles: [],
  accessToken: null,
  refreshToken: null,
  isAuthenticated: false,
  loading: true,
  message: "",
  passwordChanged: false,
  mustChangePassword: false,
  error: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(loginSuccess, (state, action) => {
      const { accessToken, user, roles, mustChangePassword } = action.payload;
      state.accessToken = accessToken;
      state.refreshToken = null;
      state.isAuthenticated = true;
      state.user = user;
      state.roles = roles ?? [];
      state.mustChangePassword = mustChangePassword ?? false;
    });
    builder.addCase(logout, (state) => {
      state.accessToken = null;
      state.refreshToken = null;
      state.isAuthenticated = false;
      state.user = null;
      state.roles = [];
      state.loading = false;
      state.error = null;
      state.message = "";
      state.passwordChanged = false;
      state.mustChangePassword = false;
    });
    builder.addCase(credentialsUpdated, (state, action) => {
      state.accessToken = action.payload.accessToken;
      if (action.payload.user) state.user = action.payload.user;
      if (action.payload.roles) state.roles = action.payload.roles;
      state.mustChangePassword = action.payload.mustChangePassword ?? false;
      state.isAuthenticated = true;
    });
    builder.addCase(resetPasswordChanged, (state) => {
      state.passwordChanged = false;
      state.message = "";
      state.error = null;
    });
    builder.addCase(updateAccessToken, (state, action) => {
      state.accessToken = action.payload;
    });
    builder.addCase(updateUserData, (state, action) => {
      state.user = action.payload.user;
      state.roles = action.payload.roles;
    });
    builder.addCase(bootstrapAuth.pending, (state) => {
      state.loading = true;
    });
    builder.addCase(bootstrapAuth.fulfilled, (state, action) => {
      state.loading = false;
      state.accessToken = action.payload.accessToken;
      if (action.payload.user) state.user = action.payload.user;
      if (action.payload.roles) state.roles = action.payload.roles;
      state.mustChangePassword = action.payload.mustChangePassword ?? false;
      state.isAuthenticated = true;
    });
    builder.addCase(bootstrapAuth.rejected, (state) => {
      state.loading = false;
      state.isAuthenticated = false;
      state.accessToken = null;
      state.refreshToken = null;
      state.user = null;
      state.roles = [];
    });

    // --- Login User ---
    builder.addCase(loginUser.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(loginUser.fulfilled, (state, action) => {
      state.loading = false;
      state.isAuthenticated = true;
      state.user = action.payload.username;
      state.roles = action.payload.roles ?? [];
      state.accessToken = action.payload.accessToken;
      state.refreshToken = null;
      state.mustChangePassword = action.payload.mustChangePassword ?? false;
      state.passwordChanged = false;
    });
    builder.addCase(loginUser.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // --- Reset Password ---
    builder.addCase(resetPasswordThunk.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(resetPasswordThunk.fulfilled, (state) => {
      state.loading = false;
    });
    builder.addCase(resetPasswordThunk.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // --- Change Password ---
    builder.addCase(changePasswordThunk.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(changePasswordThunk.fulfilled, (state, action) => {
      state.loading = false;
      state.message = action.payload.message;
      state.passwordChanged = true;
    });
    builder.addCase(changePasswordThunk.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });
  },
});

export default authSlice.reducer;
