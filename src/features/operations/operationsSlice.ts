import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type OperationStatus = "pending" | "fulfilled" | "rejected" | "aborted";

export interface OperationRecord {
  type: string;
  status: OperationStatus;
  requestId: string;
  startedAt: number;
  settledAt?: number;
  error?: string;
}

type OperationState = Record<string, OperationRecord>;

const MAX_OPERATIONS = 100;

const prune = (state: OperationState) => {
  const keys = Object.keys(state);
  if (keys.length < MAX_OPERATIONS) return;
  const oldest = keys.reduce((a, b) => (state[a].startedAt <= state[b].startedAt ? a : b));
  delete state[oldest];
};

const initialState: OperationState = {};

const operationsSlice = createSlice({
  name: "operations",
  initialState,
  reducers: {
    operationStarted(
      state,
      action: PayloadAction<{ key: string; type: string; requestId: string; startedAt: number }>
    ) {
      state[action.payload.key] = {
        type: action.payload.type,
        status: "pending",
        requestId: action.payload.requestId,
        startedAt: action.payload.startedAt,
      };
      prune(state);
    },
    operationSettled(
      state,
      action: PayloadAction<{
        key: string;
        type: string;
        requestId: string;
        status: Exclude<OperationStatus, "pending">;
        settledAt: number;
        startedAt?: number;
        error?: string;
      }>
    ) {
      let record = state[action.payload.key];
      if (!record) {
        record = {
          type: action.payload.type,
          status: "pending",
          requestId: action.payload.requestId,
          startedAt: action.payload.startedAt ?? action.payload.settledAt,
        };
        state[action.payload.key] = record;
        prune(state);
      }
      record.status = action.payload.status;
      record.settledAt = action.payload.settledAt;
      record.error = action.payload.error;
    },
  },
});

export const { operationStarted, operationSettled } = operationsSlice.actions;
export default operationsSlice.reducer;
