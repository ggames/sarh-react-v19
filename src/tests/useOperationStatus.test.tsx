import { describe, expect, it } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { Provider } from 'react-redux';
import { store } from '@/features';
import {
  operationSettled,
  operationStarted,
} from '@/features/operations/operationsSlice';
import { useOperationStatus } from '@/hooks/useOperationStatus';

const wrapper = ({ children }: { children: ReactNode }) => (
  <Provider store={store}>{children}</Provider>
);

describe('useOperationStatus', () => {
  it('expone el estado más reciente de una operación', () => {
    store.dispatch(
      operationStarted({
        key: 'hook-op::1',
        type: 'hook/op',
        requestId: '1',
        startedAt: 1,
      })
    );

    const { result, rerender } = renderHook(() => useOperationStatus('hook/op'), {
      wrapper,
    });
    expect(result.current?.status).toBe('pending');

    act(() => {
      store.dispatch(
        operationSettled({
          key: 'hook-op::1',
          type: 'hook/op',
          requestId: '1',
          status: 'fulfilled',
          startedAt: 1,
          settledAt: 2,
        })
      );
    });
    rerender();

    expect(result.current?.status).toBe('fulfilled');
  });
});
