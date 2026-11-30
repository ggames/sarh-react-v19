import { describe, expect, it } from 'vitest';
import { CharacterPlant } from '@/constants/CharacterPlant';
import { PlantStatus } from '@/constants/PlantStatus';
import {
  computeAvailablePoints,
  plantPositionSchema,
  toCharacterPlantApi,
  toPlantPositionRequest,
  toPlantStatusApi,
} from '@/domain/plant/plantPosition';

const validBase = {
  characterPlant: CharacterPlant.ORDINARIO,
  currentStatus: PlantStatus.ACTIVO,
  dateFrom: '2026-01-01',
};

describe('dominio de planta', () => {
  it('usa los valores legibles del enum como contrato del formulario', () => {
    const parsed = plantPositionSchema.parse(validBase);

    expect(parsed.characterPlant).toBe('Ordinario');
    expect(parsed.currentStatus).toBe('Activo');
  });

  it('rechaza claves del enum en lugar de valores', () => {
    const result = plantPositionSchema.safeParse({
      ...validBase,
      currentStatus: 'ACTIVO',
    });

    expect(result.success).toBe(false);
  });

  it('rechaza fecha de fin anterior al inicio', () => {
    const result = plantPositionSchema.safeParse({
      ...validBase,
      dateTo: '2025-12-31',
    });

    expect(result.success).toBe(false);
  });

  it('convierte los enum del formulario a los nombres que espera el backend', () => {
    const request = toPlantPositionRequest({
      position: { id: 7 },
      agent: { id: 3 },
      organizationalSubUnit: 2,
      characterPlant: CharacterPlant.ORDINARIO,
      currentStatus: PlantStatus.ACTIVO,
      dateFrom: '2026-01-01',
      dateTo: '',
      reasonForMovement: 'Designación por concurso',
    });

    expect(request).toMatchObject({
      positionId: 7,
      agentId: 3,
      organizationalSubUnit: 2,
      characterplantID: 'ORDINARIO',
      currentStatusID: 'ACTIVO',
      dateFrom: '2026-01-01',
      reasonForMovement: 'Designación por concurso',
    });
    expect(request.dateTo).toBeUndefined();
  });

  it('normaliza los enum del formulario de actualización', () => {
    expect(toCharacterPlantApi('Ordinario')).toBe('ORDINARIO');
    expect(toCharacterPlantApi('ORDINARIO')).toBe('ORDINARIO');
    expect(toPlantStatusApi('Licencia Transitoria')).toBe('LICENCIA_TRANSITORIA');
    expect(toPlantStatusApi('ACTIVO')).toBe('ACTIVO');
    expect(toPlantStatusApi('Renuncia')).toBe('FINALIZADO');
    expect(toPlantStatusApi('Suspendido')).toBe('SUSPENDIDO');
  });

  it('exige fecha de cese para Renuncia y Finalizado', () => {
    const sinCese = {
      ...validBase,
      currentStatus: PlantStatus.RENUNCIA,
    };

    expect(plantPositionSchema.safeParse(sinCese).success).toBe(false);
    expect(
      plantPositionSchema.safeParse({ ...sinCese, dateTo: '2026-02-01' }).success
    ).toBe(true);
  });

  it('exige fecha de licencia dentro del periodo para Licencia Transitoria', () => {
    const base = {
      ...validBase,
      currentStatus: PlantStatus.LICENCIA_TRANSITORIA,
      dateTo: '2026-06-30',
    };

    expect(plantPositionSchema.safeParse(base).success).toBe(false);
    expect(
      plantPositionSchema.safeParse({ ...base, licenseDate: '2026-03-01' }).success
    ).toBe(true);
    expect(
      plantPositionSchema.safeParse({ ...base, licenseDate: '2025-12-31' }).success
    ).toBe(false);
  });

  it('exige fecha de suspensión dentro del periodo para Suspendido', () => {
    const base = {
      ...validBase,
      currentStatus: PlantStatus.SUSPENDIDO,
      dateTo: '2026-06-30',
    };

    expect(plantPositionSchema.safeParse(base).success).toBe(false);
    expect(
      plantPositionSchema.safeParse({ ...base, suspensionDate: '2026-03-01' }).success
    ).toBe(true);
    expect(
      plantPositionSchema.safeParse({ ...base, suspensionDate: '2025-12-31' }).success
    ).toBe(false);
  });

  it('envía la fecha de licencia al backend cuando corresponde', () => {
    const request = toPlantPositionRequest({
      position: { id: 7 },
      agent: { id: 3 },
      organizationalSubUnit: 2,
      characterPlant: CharacterPlant.ORDINARIO,
      currentStatus: PlantStatus.SUSPENDIDO,
      dateFrom: '2026-01-01',
      suspensionDate: '2026-03-01',
      reasonForMovement: 'Suspensión transitoria',
    });

    expect(request.currentStatusID).toBe('SUSPENDIDO');
    expect(request.suspensionDate).toBe('2026-03-01');
  });

  it('computeAvailablePoints conserva el redondeo actual', () => {
    expect(computeAvailablePoints(3, 2500)).toBe(75);
    expect(computeAvailablePoints(1, 99)).toBe(0);
    expect(computeAvailablePoints(0, 100)).toBe(0);
  });
});
