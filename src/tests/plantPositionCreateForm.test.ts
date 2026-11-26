import { describe, expect, it } from 'vitest';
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
});
