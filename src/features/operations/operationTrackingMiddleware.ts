import { isAsyncThunkAction, type Middleware } from "@reduxjs/toolkit";
import { stringifyError } from "@/utils/errorMessage";
import { operationStarted, operationSettled } from "./operationsSlice";

const baseType = (type: string) => type.replace(/\/(pending|fulfilled|rejected)$/, "");

export const operationTrackingMiddleware: Middleware = (store) => (next) => (action) => {
  const result = next(action);

  if (!isAsyncThunkAction(action)) return result;

  const { type, meta } = action;
  const requestId = meta.requestId as string;
  const key = `${baseType(type)}::${requestId}`;

  if (type.endsWith("/pending")) {
    store.dispatch(
      operationStarted({ key, type: baseType(type), requestId, startedAt: Date.now() })
    );
    return result;
  }

  const errorName =
    "error" in action &&
    typeof action.error === "object" &&
    action.error !== null &&
    "name" in action.error
      ? String(action.error.name)
      : "";
  const aborted =
    ("aborted" in meta && meta.aborted === true) ||
    errorName === "AbortError" ||
    errorName === "CanceledError";
  const status = type.endsWith("/fulfilled")
    ? "fulfilled"
    : aborted
      ? "aborted"
      : "rejected";
  const error =
    status === "rejected" && "payload" in action
      ? stringifyError(action.payload)
      : undefined;

  store.dispatch(
    operationSettled({
      key,
      type: baseType(type),
      requestId,
      status,
      settledAt: Date.now(),
      startedAt: Date.now(),
      error,
    })
  );
  return result;
};
