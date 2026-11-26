import { beforeEach, describe, expect, it, vi, type Mock } from "vitest";
import { configureStore } from "@reduxjs/toolkit";
import agentReducer from "@/features/agent/agentSlice";
import operationsReducer from "@/features/operations/operationsSlice";
import { operationTrackingMiddleware } from "@/features/operations/operationTrackingMiddleware";
import { fetchAgents } from "@/features/agent/agentThunk";

vi.mock("@/api/api.axios", () => ({
  __esModule: true,
  default: { get: vi.fn() },
}));

import axiosWithAuth from "@/api/api.axios";

const createStore = () =>
  configureStore({
    reducer: { agents: agentReducer, operations: operationsReducer },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().prepend(operationTrackingMiddleware),
  });

beforeEach(() => {
  vi.clearAllMocks();
});

describe("deduplicación de lecturas", () => {
  it("omite una lectura duplicada mientras hay otra en curso", async () => {
    const store = createStore();
    store.dispatch(fetchAgents.pending("dup-1", 0));

    const action = await store.dispatch(fetchAgents(0));

    expect(axiosWithAuth.get).not.toHaveBeenCalled();
    expect(action.type).toBe("agent/all/rejected");
    expect((action as unknown as { meta: { condition?: boolean } }).meta.condition).toBe(true);
  });

  it("permite la lectura cuando la operación anterior ya terminó", async () => {
    const store = createStore();
    store.dispatch(fetchAgents.pending("dup-2", 0));
    store.dispatch(fetchAgents.fulfilled([], "dup-2", 0));
    (axiosWithAuth.get as Mock).mockResolvedValueOnce({ data: [] });

    await store.dispatch(fetchAgents(0));

    expect(axiosWithAuth.get).toHaveBeenCalledTimes(1);
  });
});
