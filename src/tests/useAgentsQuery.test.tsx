import { act, renderHook, waitFor } from '@testing-library/react';
import { configureStore } from '@reduxjs/toolkit';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi, type Mock } from 'vitest';
import { toast } from 'react-toastify';
import type { ReactNode } from 'react';
import { Provider } from 'react-redux';
import agentReducer from '@/features/agent/agentSlice';
import { notificationMiddleware } from '@/features/notifications/notificationMiddleware';
import type { AgentWithId } from '@/models/agent';
import { useAgents, useDeleteAgent } from '@/hooks/agent/useAgent';

vi.mock('@/api/api.axios', () => ({
  __esModule: true,
  default: { get: vi.fn(), delete: vi.fn() },
}));

vi.mock('react-toastify', () => ({
  toast: { error: vi.fn(), success: vi.fn() },
}));

import axiosWithAuth from '@/api/api.axios';

const agent = { id: 7, firstname: 'Ana', lastname: 'Pérez' } as unknown as AgentWithId;

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const store = configureStore({
    reducer: { agents: agentReducer },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().prepend(notificationMiddleware.middleware),
  });

  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      <Provider store={store}>{children}</Provider>
    </QueryClientProvider>
  );
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe('useAgents', () => {
  it('consulta la lista desde React Query con paginación base', async () => {
    (axiosWithAuth.get as Mock).mockResolvedValueOnce({
      data: {
        content: [agent],
        page: { size: 1000, number: 0, totalElements: 1, totalPages: 1 },
        totalElements: 1,
      },
    });

    const { result } = renderHook(() => useAgents(), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.agents).toEqual([agent]));
    expect(result.current.totalElements).toBe(1);
    expect(axiosWithAuth.get).toHaveBeenCalledWith(
      '/agent/all?page=0&size=1000',
      { signal: expect.any(AbortSignal) }
    );
  });
});

describe('useDeleteAgent', () => {
  it('conserva el thunk y su toast al eliminar', async () => {
    (axiosWithAuth.delete as Mock).mockResolvedValueOnce({});

    const { result } = renderHook(() => useDeleteAgent(), { wrapper: createWrapper() });

    await act(async () => {
      await result.current.mutateAsync(7);
    });

    expect(axiosWithAuth.delete).toHaveBeenCalledWith('/agent/7', {
      signal: expect.any(AbortSignal),
    });
    expect(toast.success).toHaveBeenCalledWith('Agente eliminado con éxito');
  });
});
