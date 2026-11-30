import { describe, expect, it } from 'vitest';
import { reportMenuItems } from '@/constants/reports';
import { routes } from '@/routes/routeConfig';
import { Roles } from '@/constants/Roles';

describe('configuración de informes', () => {
  it('registra los informes en el menú', () => {
    expect(reportMenuItems).toHaveLength(11);
    expect(reportMenuItems.map((item) => item.id)).toEqual([
      'ocupacion-planta',
      'distribucion-ocupacion',
      'vacantes-criticas',
      'movimientos',
      'carga-puntos',
      'historial-planta',
      'resoluciones',
      'jerarquia-cargos',
      'integridad-datos',
      'accesos',
      'coste-puntos',
    ]);
    expect(reportMenuItems.every((item) => item.path === `/informes/${item.id}`)).toBe(true);
  });

  it('expone una ruta protegida para cada informe', () => {
    const route = routes.find((item) => item.path === '/informes/:reportId');

    expect(route).toBeDefined();
    expect(route?.layout).toBe(true);
    expect(route?.allowedRoles).toEqual([
      Roles.ROLE_ONLY_CONSULT,
      Roles.ROLE_ADMIN,
      Roles.ROLE_USER,
    ]);
  });
});
