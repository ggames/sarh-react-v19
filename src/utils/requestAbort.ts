import axios from "axios";

export const abortConfig = (signal?: AbortSignal) => (signal ? { signal } : undefined);
export const abortArgs = (signal?: AbortSignal) => (signal ? [{ signal }] : []);

export const isRequestAborted = (error: unknown, signal?: AbortSignal) => {
  if (signal?.aborted) return true;
  if (axios.isCancel(error)) return true;

  if (typeof error === "object" && error !== null && "name" in error) {
    const name = String(error.name);
    return name === "AbortError" || name === "CanceledError";
  }

  return false;
};
