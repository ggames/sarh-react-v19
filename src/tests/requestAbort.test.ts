import { beforeEach, describe, expect, it, vi, type Mock } from "vitest";
import { configureStore } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import agentReducer from "@/features/agent/agentSlice";
import { notificationMiddleware } from "@/features/notifications/notificationMiddleware";
import { fetchAgents, deleteAgent } from "@/features/agent/agentThunk";
import { abortArgs, isRequestAborted } from "@/utils/requestAbort";

vi.mock("@/api/api.axios", () => ({
  __esModule: true,
  default: { get: vi.fn(), delete: vi.fn() },
}));

vi.mock("react-toastify", () => ({
  toast: { error: vi.fn(), success: vi.fn() },
}));

import axiosWithAuth from "@/api/api.axios";

const createStore = () =>
  configureStore({
    reducer: { agents: agentReducer },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().prepend(notificationMiddleware.middleware),
  });

beforeEach(() => {
  vi.clearAllMocks();
});

describe("request abort helpers", () => {
  it("omite el config cuando no hay señal", () => {
    expect(abortArgs(undefined)).toEqual([]);
  });

  it("propaga la señal cuando existe", () => {
    const controller = new AbortController();
    expect(abortArgs(controller.signal)).toEqual([{ signal: controller.signal }]);
  });

  it("detecta errores de cancelación", () => {
    expect(isRequestAborted(new DOMException("abort", "AbortError"))).toBe(true);
    expect(isRequestAborted(new Error("Network"))).toBe(false);
  });
});

describe("cancelación en thunks", () => {
  it("pasa la señal del thunk a la petición de lectura", async () => {
    (axiosWithAuth.get as Mock).mockResolvedValueOnce({ data: [] });

    await createStore().dispatch(fetchAgents(0));

    const config = (axiosWithAuth.get as Mock).mock.calls[0][1] as {
      params: number;
      signal: AbortSignal;
    };
    expect(config.params).toBe(0);
    expect(config.signal).toBeInstanceOf(AbortSignal);
  });

  it("no muestra toast cuando una mutación se cancela", async () => {
    (axiosWithAuth.delete as Mock).mockRejectedValueOnce(
      Object.assign(new Error("canceled"), { name: "CanceledError" })
    );

    await createStore().dispatch(deleteAgent(9));

    expect(toast.error).not.toHaveBeenCalled();
    expect(toast.success).not.toHaveBeenCalled();
  });
});
