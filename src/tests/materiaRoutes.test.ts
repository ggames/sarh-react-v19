import { describe, expect, it } from 'vitest';
import { routes } from '@/routes/routeConfig';
import { Roles } from '@/constants/Roles';

describe('rutas de materias', () => {
  it.each(['/materia/create', '/materia/edit/:id'])(
    'registra %s para el rol operador dentro del layout',
    (path) => {
      const route = routes.find((item) => item.path === path);

      expect(route).toBeDefined();
      expect(route?.layout).toBe(true);
      expect(route?.allowedRoles).toEqual([Roles.ROLE_USER]);
    },
  );
});
