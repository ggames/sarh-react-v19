type OperationLookupState = {
  operations?: Record<string, { type: string; status: string }>;
};

export const hasPendingOperation = (getState: () => unknown, type: string) => {
  const state = getState() as OperationLookupState;
  return Object.values(state.operations ?? {}).some(
    (operation) => operation.type === type && operation.status === "pending"
  );
};
