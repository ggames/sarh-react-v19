import { describe, expect, it } from 'vitest';
import { CharacterPlant } from '@/constants/CharacterPlant';
import { PlantStatus } from '@/constants/PlantStatus';
import {
  computeAvailablePoints,
  plantPositionSchema,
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

  it('computeAvailablePoints conserva el redondeo actual', () => {
    expect(computeAvailablePoints(3, 2500)).toBe(75);
    expect(computeAvailablePoints(1, 99)).toBe(0);
    expect(computeAvailablePoints(0, 100)).toBe(0);
  });
});
