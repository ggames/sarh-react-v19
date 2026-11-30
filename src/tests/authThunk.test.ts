import { beforeEach, describe, expect, it, vi, type Mock } from "vitest";
import { configureStore } from "@reduxjs/toolkit";
import {
  bootstrapAuth,
  changePasswordThunk,
  loginUser,
  logoutSession,
  resetPasswordThunk,
} from "@/features/user/authThunk";
import { authReducer, loginSuccess } from "@/features/user";
import { notificationMiddleware } from "@/features/notifications/notificationMiddleware";
import { toast } from "react-toastify";

vi.mock("@/api/api.axios", () => ({
  __esModule: true,
  default: { post: vi.fn() },
  publicClient: { post: vi.fn() },
  refreshAccessToken: vi.fn(),
  normalizeApiError: (error: unknown) => {
    const err = error as {
      response?: { status?: number; data?: { message?: string } };
      message?: string;
    };
    return {
      status: err?.response?.status,
      message: err?.response?.data?.message ?? err?.message ?? "Error inesperado",
    };
  },
}));

vi.mock("react-toastify", () => ({
  toast: { error: vi.fn(), success: vi.fn() },
}));

import axiosWithAuth, { publicClient, refreshAccessToken } from "@/api/api.axios";

const createStore = () =>
  configureStore({
    reducer: { auth: authReducer },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().prepend(notificationMiddleware.middleware),
  });

beforeEach(() => {
  vi.clearAllMocks();
});

describe("authThunk - bootstrapAuth", () => {
  it("resuelve con las credenciales al refrescar", async () => {
    const mockToken = { accessToken: "abc", roles: ["ROLE_USER"] };
    (refreshAccessToken as Mock).mockResolvedValueOnce(mockToken);

    const action = await createStore().dispatch(bootstrapAuth());

    expect(action.type).toBe("auth/bootstrap/fulfilled");
    expect((action as unknown as { payload: unknown }).payload).toEqual(mockToken);
  });

  it("rechaza con el mensaje del servidor", async () => {
    const err = Object.assign(new Error("Network"), {
      isAxiosError: true,
      response: { data: { message: "Sesion expirada" } },
    });
    (refreshAccessToken as Mock).mockRejectedValueOnce(err);

    const action = await createStore().dispatch(bootstrapAuth());

    expect(action.type).toBe("auth/bootstrap/rejected");
    expect((action as unknown as { payload: unknown }).payload).toBe("Sesion expirada");
    expect(toast.error).not.toHaveBeenCalled();
  });
});

describe("authThunk - loginUser", () => {
  it("devuelve los datos del login", async () => {
    const resp = { data: { accessToken: "token", username: "u", roles: [] } };
    (publicClient.post as Mock).mockResolvedValueOnce(resp);

    const action = await createStore().dispatch(
      loginUser({ username: "u", password: "p" })
    );

    expect((action as unknown as { payload: unknown }).payload).toEqual(resp.data);
    expect(publicClient.post).toHaveBeenCalledWith(
      "/auth/log-in",
      { username: "u", password: "p" },
      { signal: expect.any(AbortSignal) }
    );
  });

  it("rechaza con el mensaje del servidor y muestra toast", async () => {
    const err = Object.assign(new Error("Bad"), {
      isAxiosError: true,
      response: { data: { message: "Credenciales incorrectas" } },
    });
    (publicClient.post as Mock).mockRejectedValueOnce(err);

    const action = await createStore().dispatch(
      loginUser({ username: "u", password: "p" })
    );

    expect((action as unknown as { payload: unknown }).payload).toBe("Credenciales incorrectas");
    expect(toast.error).toHaveBeenCalled();
  });
});

describe("authThunk - changePasswordThunk", () => {
  it("envía el Bearer, refresca el token y devuelve el mensaje del cambio", async () => {
    const resp = { data: { message: "OK" } };
    (axiosWithAuth.post as Mock).mockResolvedValueOnce(resp);
    (refreshAccessToken as Mock).mockResolvedValueOnce({
      accessToken: "refreshed",
      mustChangePassword: false,
    });

    const action = await createStore().dispatch(
      changePasswordThunk({ currentPassword: "old", newPassword: "new" })
    );

    expect(axiosWithAuth.post).toHaveBeenCalledWith(
      "/auth/change",
      { currentPassword: "old", newPassword: "new" },
      { signal: expect.any(AbortSignal) }
    );
    expect(refreshAccessToken).toHaveBeenCalledOnce();
    expect((action as unknown as { payload: unknown }).payload).toEqual(resp.data);
  });
});

describe("authThunk - resetPasswordThunk", () => {
  it("devuelve los datos y muestra éxito", async () => {
    const resp = { data: { success: true } };
    (publicClient.post as Mock).mockResolvedValueOnce(resp);

    const action = await createStore().dispatch(resetPasswordThunk(123));

    expect((action as unknown as { payload: unknown }).payload).toEqual(resp.data);
    expect(toast.success).toHaveBeenCalled();
  });
});

describe("authThunk - logoutSession", () => {
  it("revoca la sesión y limpia el estado aunque falle la red", async () => {
    const store = createStore();
    store.dispatch(loginSuccess({ accessToken: "t", user: "u", roles: [] }));
    expect(store.getState().auth.isAuthenticated).toBe(true);

    (axiosWithAuth.post as Mock).mockRejectedValueOnce(new Error("Network"));

    await store.dispatch(logoutSession());

    expect(axiosWithAuth.post).toHaveBeenCalledWith("/auth/logout");
    expect(store.getState().auth.isAuthenticated).toBe(false);
    expect(store.getState().auth.accessToken).toBeNull();
  });

  it("limpia el estado antes de esperar la revocación en el servidor", async () => {
    const store = createStore();
    store.dispatch(loginSuccess({ accessToken: "t", user: "u", roles: [] }));

    let resolveLogout!: () => void;
    (axiosWithAuth.post as Mock).mockReturnValueOnce(
      new Promise<void>((resolve) => {
        resolveLogout = resolve;
      })
    );

    const pending = store.dispatch(logoutSession());

    expect(store.getState().auth.isAuthenticated).toBe(false);
    expect(store.getState().auth.accessToken).toBeNull();
    expect(store.getState().auth.loading).toBe(false);

    resolveLogout();
    await pending;
  });
});
