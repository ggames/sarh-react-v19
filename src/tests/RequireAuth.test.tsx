import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

const authState = vi.hoisted(() => ({
  value: {
    roles: ['ROLE_USER'],
    isAuthenticated: true,
    loading: false,
    mustChangePassword: false,
  },
}));

vi.mock('@/hooks/store', () => ({
  useAppSelector: (selector: (state: unknown) => unknown) =>
    selector({ auth: authState.value }),
}));

import { RequireAuth } from '@/components/RequireAuth';

const renderProtectedRoute = () =>
  render(
    <MemoryRouter initialEntries={['/privado']}>
      <Routes>
        <Route
          path="/privado"
          element={
            <RequireAuth allowedRoles={['ROLE_ADMIN']}>
              <div>Privado</div>
            </RequireAuth>
          }
        />
        <Route path="/login" element={<div>Login</div>} />
        <Route path="/unauthorized" element={<div>Sin acceso</div>} />
      </Routes>
    </MemoryRouter>
  );

const renderProtectedRouteWithChange = () =>
  render(
    <MemoryRouter initialEntries={['/privado']}>
      <Routes>
        <Route
          path="/privado"
          element={
            <RequireAuth allowedRoles={['ROLE_ADMIN']}>
              <div>Privado</div>
            </RequireAuth>
          }
        />
        <Route path="/change" element={<div>Cambiar contraseña</div>} />
      </Routes>
    </MemoryRouter>
  );

const renderRootRoute = (entry: string) =>
  render(
    <MemoryRouter initialEntries={[entry]}>
      <Routes>
        <Route
          path="/"
          element={
            <RequireAuth allowedRoles={['ROLE_USER']}>
              <div>Inicio</div>
            </RequireAuth>
          }
        />
        <Route path="/login" element={<div>Login</div>} />
      </Routes>
    </MemoryRouter>
  );

describe('RequireAuth', () => {
  beforeEach(() => {
    authState.value = {
      roles: ['ROLE_USER'],
      isAuthenticated: true,
      loading: false,
      mustChangePassword: false,
    };
  });

  it('redirige a /login si no hay sesión', () => {
    authState.value.isAuthenticated = false;

    renderProtectedRoute();

    expect(screen.getByText('Login')).toBeInTheDocument();
    expect(screen.queryByText('Privado')).not.toBeInTheDocument();
  });

  it('redirige a /login desde la URL base con barra', () => {
    authState.value.isAuthenticated = false;

    renderRootRoute('/');

    expect(screen.getByText('Login')).toBeInTheDocument();
    expect(screen.queryByText('Inicio')).not.toBeInTheDocument();
  });

  it('redirige a /login desde la URL base sin barra', () => {
    authState.value.isAuthenticated = false;

    renderRootRoute('');

    expect(screen.getByText('Login')).toBeInTheDocument();
    expect(screen.queryByText('Inicio')).not.toBeInTheDocument();
  });

  it('redirige a /change cuando el backend exige cambiar la contraseña', () => {
    authState.value.mustChangePassword = true;

    renderProtectedRouteWithChange();

    expect(screen.getByText('Cambiar contraseña')).toBeInTheDocument();
    expect(screen.queryByText('Privado')).not.toBeInTheDocument();
  });

  it('redirige a /unauthorized si el rol no está permitido', () => {
    renderProtectedRoute();

    expect(screen.getByText('Sin acceso')).toBeInTheDocument();
    expect(screen.queryByText('Privado')).not.toBeInTheDocument();
  });

  it('muestra la ruta si el rol está permitido', () => {
    authState.value.roles = ['ROLE_ADMIN'];

    renderProtectedRoute();

    expect(screen.getByText('Privado')).toBeInTheDocument();
  });
});
