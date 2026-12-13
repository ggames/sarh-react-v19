import { afterEach, describe, expect, it, vi } from 'vitest';
import { assertSecureApiConfig, getApiBaseUrl } from '@/config/apiConfig';

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('configuración segura de API', () => {
  it('permite HTTP en desarrollo', () => {
    vi.stubEnv('PROD', false);
    vi.stubEnv('VITE_API_URL', 'http://localhost:8080');

    expect(getApiBaseUrl()).toBe('http://localhost:8080');
    expect(() => assertSecureApiConfig()).not.toThrow();
  });

  it('exige VITE_API_URL en producción', () => {
    vi.stubEnv('PROD', true);
    vi.stubEnv('VITE_API_URL', '');

    expect(() => assertSecureApiConfig()).toThrow(
      '[SARH] VITE_API_URL es obligatoria en producción'
    );
  });

  it('rechaza HTTP en producción', () => {
    vi.stubEnv('PROD', true);
    vi.stubEnv('VITE_API_URL', 'http://api.example.com');

    expect(() => assertSecureApiConfig()).toThrow(
      '[SARH] VITE_API_URL debe ser HTTPS en producción'
    );
  });

  it('acepta HTTPS en producción', () => {
    vi.stubEnv('PROD', true);
    vi.stubEnv('VITE_API_URL', 'https://api.example.com');

    expect(() => assertSecureApiConfig()).not.toThrow();
  });

  it('acepta una ruta relativa en producción (reverse proxy /api)', () => {
    vi.stubEnv('PROD', true);
    vi.stubEnv('VITE_API_URL', '/api');

    expect(getApiBaseUrl()).toBe('/api');
    expect(() => assertSecureApiConfig()).not.toThrow();
  });
});
