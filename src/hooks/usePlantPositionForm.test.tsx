import { renderHook, act } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach, type Mock } from 'vitest';
import type { ChangeEvent, FormEvent } from 'react';
import { usePlantPositionForm } from './usePlantPositionForm';

vi.mock('@/services/plantService', () => ({
  createPlantPosition: vi.fn(),
  updatePlantPosition: vi.fn(),
}));

import * as plantService from '@/services/plantService';

describe('usePlantPositionForm hook', () => {
  const initial = { name: '', location: '' } as const;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('inicia con valores y estado idle', () => {
    const { result } = renderHook(() => usePlantPositionForm(initial));
    expect(result.current.values).toEqual(initial);
    expect(result.current.status).toBe('idle');
  });

  it('handleChange actualiza campo', () => {
    const { result } = renderHook(() => usePlantPositionForm(initial));
    act(() => {
      result.current.handleChange({
        target: { name: 'name', value: 'Planta A' },
      } as unknown as ChangeEvent<HTMLInputElement>);
    });
    expect(result.current.values).toEqual({ ...initial, name: 'Planta A' });
  });

  it('handleSubmit llama a createPlantPosition cuando no hay id', async () => {
    (plantService.createPlantPosition as Mock).mockResolvedValue({});
    const { result } = renderHook(() =>
      usePlantPositionForm({ name: 'B', location: 'C' })
    );
    await act(async () => {
      await result.current.handleSubmit({ preventDefault: () => {} } as unknown as FormEvent);
    });
    expect(plantService.createPlantPosition).toHaveBeenCalledTimes(1);
    expect(result.current.status).toBe('success');
  });

  it('handleSubmit llama a updatePlantPosition cuando hay id', async () => {
    (plantService.updatePlantPosition as Mock).mockResolvedValue({});
    const { result } = renderHook(() =>
      usePlantPositionForm({ id: 10, name: 'X', location: 'Y' })
    );
    await act(async () => {
      await result.current.handleSubmit({ preventDefault: () => {} } as unknown as FormEvent);
    });
    expect(plantService.updatePlantPosition).toHaveBeenCalledWith(10, expect.any(Object));
    expect(result.current.status).toBe('success');
  });

  it('establece error si falla la petición', async () => {
    (plantService.createPlantPosition as Mock).mockRejectedValue(new Error('Network'));
    const { result } = renderHook(() => usePlantPositionForm(initial));
    await act(async () => {
      await result.current.handleSubmit({ preventDefault: () => {} } as unknown as FormEvent);
    });
    expect(result.current.status).toBe('error');
  });
});
