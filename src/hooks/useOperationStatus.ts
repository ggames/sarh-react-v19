import { useAppSelector } from '@/hooks/store';
import type { OperationRecord } from '@/features/operations/operationsSlice';

export const useOperationStatus = (type: string): OperationRecord | undefined =>
  useAppSelector((state) => {
    const matches = Object.values(state.operations).filter(
      (operation) => operation.type === type
    );
    return matches[matches.length - 1];
  });
