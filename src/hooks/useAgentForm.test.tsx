import { renderHook, act } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach, type Mock } from 'vitest';
import type { ChangeEvent, FormEvent } from 'react';
import { useAgentForm } from './useAgentForm';

// Mock the service module
vi.mock('@/services/agentService', () => ({
  createAgent: vi.fn(),
  updateAgent: vi.fn(),
}));

import * as agentService from '@/services/agentService';

describe('useAgentForm hook', () => {
  const initial = { name: '', role: '' } as const;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('debe iniciar con valores y estado idle', () => {
    const { result } = renderHook(() => useAgentForm(initial));
    expect(result.current.values).toEqual(initial);
    expect(result.current.status).toBe('idle');
  });

  it('handleChange actualiza el valor del campo', () => {
    const { result } = renderHook(() => useAgentForm(initial));
    act(() => {
      result.current.handleChange({
        target: { name: 'name', value: 'Juan' },
      } as unknown as ChangeEvent<HTMLInputElement>);
    });
    expect(result.current.values).toEqual({ ...initial, name: 'Juan' });
  });

  it('handleSubmit llama a createAgent cuando no hay id y cambia a success', async () => {
    (agentService.createAgent as Mock).mockResolvedValue({});
    const { result } = renderHook(() => useAgentForm({ name: 'Ana', role: 'admin' }));
    await act(async () => {
      await result.current.handleSubmit({ preventDefault: () => {} } as unknown as FormEvent);
    });
    expect(agentService.createAgent).toHaveBeenCalledTimes(1);
    expect(result.current.status).toBe('success');
  });

  it('handleSubmit llama a updateAgent cuando el payload tiene id', async () => {
    (agentService.updateAgent as Mock).mockResolvedValue({});
    const { result } = renderHook(() =>
      useAgentForm({ id: 5, name: 'Pedro', role: 'user' })
    );
    await act(async () => {
      await result.current.handleSubmit({ preventDefault: () => {} } as unknown as FormEvent);
    });
    expect(agentService.updateAgent).toHaveBeenCalledWith(5, expect.any(Object));
    expect(result.current.status).toBe('success');
  });

  it('establece status error si la llamada falla', async () => {
    (agentService.createAgent as Mock).mockRejectedValue(new Error('Network'));
    const { result } = renderHook(() => useAgentForm(initial));
    await act(async () => {
      await result.current.handleSubmit({ preventDefault: () => {} } as unknown as FormEvent);
    });
    expect(result.current.status).toBe('error');
  });
});
