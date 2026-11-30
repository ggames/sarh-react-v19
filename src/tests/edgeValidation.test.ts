import { describe, expect, it } from 'vitest';
import { registerSchema } from '@/domain/auth/register';
import { toApiRole } from '@/constants/Roles';
import { percentageSchema } from '@/domain/point/percentage';

const validRegistration = {
  username: 'juan.perez',
  email: 'juan@example.com',
  password: 'Abcdefg1',
  confirmPassword: 'Abcdefg1',
  roles: ['USER'],
};

describe('validación en bordes', () => {
  it('acepta un registro válido según las reglas actuales', () => {
    expect(registerSchema.safeParse(validRegistration).success).toBe(true);
  });

  it('rechaza roles con prefijo ROLE_ porque la API espera USER/ADMIN/ONLY_CONSULT', () => {
    expect(
      registerSchema.safeParse({ ...validRegistration, roles: ['ROLE_USER'] }).success
    ).toBe(false);
    expect(toApiRole('ROLE_USER')).toBe('USER');
    expect(toApiRole('ONLY_CONSULT')).toBe('ONLY_CONSULT');
    expect(toApiRole('DESCONOCIDO')).toBe('');
  });

  it('rechaza email inválido, contraseña débil y sin roles', () => {
    expect(
      registerSchema.safeParse({ ...validRegistration, email: 'correo' }).success
    ).toBe(false);
    expect(
      registerSchema.safeParse({
        ...validRegistration,
        password: 'abc',
        confirmPassword: 'abc',
      }).success
    ).toBe(false);
    expect(
      registerSchema.safeParse({ ...validRegistration, roles: [] }).success
    ).toBe(false);
  });

  it('rechaza Infinity y porcentajes fuera de rango', () => {
    expect(percentageSchema.safeParse({ percentage: Infinity }).success).toBe(false);
    expect(percentageSchema.safeParse({ percentage: 101 }).success).toBe(false);
    expect(percentageSchema.safeParse({ percentage: 10 }).success).toBe(true);
  });
});
