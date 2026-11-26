import { describe, expect, it } from 'vitest';
import { publicClient } from '@/api/api.axios';

describe('handlers MSW - contrato de red de prueba', () => {
  it('entrega el token CSRF en /auth/csrf', async () => {
    const response = await publicClient.get('/auth/csrf');

    expect(response.status).toBe(204);
    expect(response.headers['x-xsrf-token']).toBe('test-csrf-token');
  });

  it('entrega credenciales válidas en /auth/refresh', async () => {
    const response = await publicClient.post('/auth/refresh');

    expect(response.data).toEqual({
      accessToken: 'test-access-token',
      user: 'test-user',
      roles: ['ROLE_ADMIN'],
    });
  });

  it('entrega una página estable en /point/all', async () => {
    const response = await publicClient.get('/point/all');

    expect(response.data).toEqual({
      content: [{ id: 1, name: 'Punto de prueba' }],
      page: 0,
      size: 1000,
      totalElements: 1,
    });
  });
});
