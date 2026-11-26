import { describe, expect, it } from "vitest";
import { store } from "@/features";
import { fetchAgents } from "@/features/agent/agentThunk";

describe("operation tracking", () => {
  it("registra ciclo pendiente y resuelto por requestId", () => {
    store.dispatch(fetchAgents.pending("req-1", 1));

    expect(store.getState().operations["agent/all::req-1"]).toMatchObject({
      type: "agent/all",
      status: "pending",
      requestId: "req-1",
      startedAt: expect.any(Number),
    });

    store.dispatch(fetchAgents.fulfilled([], "req-1", 1));

    expect(store.getState().operations["agent/all::req-1"]).toMatchObject({
      status: "fulfilled",
      settledAt: expect.any(Number),
    });
  });

  it("registra error y abort sin mezclar requestIds", () => {
    store.dispatch(fetchAgents.rejected(new Error("boom"), "req-2", 1, "Error al listar"));
    store.dispatch(
      fetchAgents.rejected(new DOMException("abort", "AbortError"), "req-3", 1)
    );

    expect(store.getState().operations["agent/all::req-2"]).toMatchObject({
      status: "rejected",
      error: "Error al listar",
    });
    expect(store.getState().operations["agent/all::req-3"]).toMatchObject({
      status: "aborted",
    });
  });
});
