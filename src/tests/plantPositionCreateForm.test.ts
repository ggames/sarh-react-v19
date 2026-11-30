import { beforeEach, describe, expect, it, vi } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import { AxiosError } from 'axios';
import axiosWithAuth from '@/api/api.axios';
import operationsReducer from '@/features/operations/operationsSlice';
import positionReducer from '@/features/position/positionSlice';
import { fetchAvailablePositions } from '@/features/position/positionThunk';
import {
  plantPositionCreateDefaults,
  plantPositionCreateSchema,
} from '@/pages/plant/plant-position-create/plantPositionCreateSchema';

const validForm = {
  ...plantPositionCreateDefaults,
  agent: { ...plantPositionCreateDefaults.agent, id: 1, firstname: 'Ana', lastname: 'Pérez' },
  position: { ...plantPositionCreateDefaults.position, id: 7, namePosition: 'Analista' },
  organizationalSubUnit: 12,
  reasonForMovement: 'Cambio de planta por concurso interno',
};

describe('formulario de planta de cargo', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('acepta el payload válido con valores legibles del enum', () => {
    const parsed = plantPositionCreateSchema.safeParse(validForm);

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.characterPlant).toBe('Ordinario');
      expect(parsed.data.currentStatus).toBe('Activo');
    }
  });

  it('rechaza agente o cargo sin seleccionar', () => {
    expect(
      plantPositionCreateSchema.safeParse({ ...validForm, agent: { ...validForm.agent, id: 0 } }).success
    ).toBe(false);
    expect(
      plantPositionCreateSchema.safeParse({ ...validForm, position: { ...validForm.position, id: 0 } }).success
    ).toBe(false);
  });

  it('rechaza una baja definitiva sin fecha de cese', () => {
    expect(
      plantPositionCreateSchema.safeParse({
        ...validForm,
        currentStatus: 'Renuncia',
      }).success
    ).toBe(false);
  });

  it('rechaza una suspensión sin fecha de licencia transitoria', () => {
    expect(
      plantPositionCreateSchema.safeParse({
        ...validForm,
        currentStatus: 'Suspendido',
      }).success
    ).toBe(false);
  });

  it('guarda errores de red como string en positions.error', async () => {
    const error = new AxiosError('Request failed with status code 403');
    Object.assign(error, {
      response: { status: 403, data: { message: 'Acceso denegado' } },
    });
    vi.spyOn(axiosWithAuth, 'get').mockRejectedValueOnce(error);

    const store = configureStore({
      reducer: {
        positions: positionReducer,
        operations: operationsReducer,
      },
    });

    await store.dispatch(fetchAvailablePositions());

    expect(store.getState().positions.error).toBe(
      'AxiosError: Request failed with status code 403'
    );
  });
});
