import { describe, expect, it } from 'vitest';
import type { UnknownAction } from '@reduxjs/toolkit';
import {
  credentialsUpdated,
  loginSuccess,
  logout,
  resetPasswordChanged,
  updateAccessToken,
  updateUserData,
} from '@/features/user';
import { setUserData, setUserPhoto } from '@/features/user/userActions';
import authReducer from '@/features/user/authSlice';
import { userReducer } from '@/features/user/userSlice';
import { loginUser, logoutSession } from '@/features/user/authThunk';
import { routes } from '@/routes/routeConfig';

const INIT: UnknownAction = { type: '@@characterization/INIT' };

describe('contrato público de acciones', () => {
  it('publica los mismos tipos de acción que consumen los módulos externos', () => {
    expect({
      loginSuccess: loginSuccess.type,
      logout: logout.type,
      credentialsUpdated: credentialsUpdated.type,
      resetPasswordChanged: resetPasswordChanged.type,
      updateAccessToken: updateAccessToken.type,
      updateUserData: updateUserData.type,
      setUserData: setUserData.type,
      setUserPhoto: setUserPhoto.type,
      loginUser: loginUser.typePrefix,
      logoutSession: logoutSession.typePrefix,
    }).toEqual({
      loginSuccess: 'auth/loginSuccess',
      logout: 'auth/logout',
      credentialsUpdated: 'auth/credentialsUpdated',
      resetPasswordChanged: 'auth/resetPasswordChanged',
      updateAccessToken: 'auth/updateAccessToken',
      updateUserData: 'auth/updateUserData',
      setUserData: 'users/setUserData',
      setUserPhoto: 'users/setUserPhoto',
      loginUser: 'auth/login',
      logoutSession: 'auth/logoutSession',
    });
  });
});

describe('authReducer - comportamiento actual', () => {
  it('mantiene el estado inicial sin autenticar y con loading=true', () => {
    expect(authReducer(undefined, INIT)).toEqual({
      user: null,
      roles: [],
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      loading: true,
      error: null,
      message: '',
      passwordChanged: false,
      mustChangePassword: false,
    });
  });

  it('loginSuccess marca la sesión activa y conserva roles vacíos cuando faltan', () => {
    const state = authReducer(
      undefined,
      loginSuccess({ accessToken: 't-1', user: 'juan', roles: [] })
    );
    expect(state).toMatchObject({
      accessToken: 't-1',
      user: 'juan',
      roles: [],
      isAuthenticated: true,
      refreshToken: null,
    });
  });

  it('loginUser.fulfilled conserva el estado de cambio de contraseña obligatorio', () => {
    const state = authReducer(
      undefined,
      loginUser.fulfilled(
        {
          accessToken: 't-pending',
          username: 'juan',
          roles: ['ROLE_USER'],
          mustChangePassword: true,
        },
        'request-id',
        { username: 'juan', password: 'secreto' }
      )
    );
    expect(state.mustChangePassword).toBe(true);
  });

  it('credentialsUpdated conserva usuario y roles cuando el evento no los trae', () => {
    const logged = authReducer(
      undefined,
      loginSuccess({ accessToken: 't-1', user: 'juan', roles: ['ROLE_USER'] })
    );
    expect(
      authReducer(logged, credentialsUpdated({ accessToken: 't-2' }))
    ).toMatchObject({
      accessToken: 't-2',
      user: 'juan',
      roles: ['ROLE_USER'],
      isAuthenticated: true,
    });
  });

  it('logout limpia sesión, error y estado de contraseña', () => {
    const withError = authReducer(
      undefined,
      loginUser.rejected(
        new Error('x'),
        'request-id',
        { username: 'juan', password: 'secreto' },
        'Credenciales inválidas'
      )
    );
    expect(withError.error).toBe('Credenciales inválidas');

    expect(authReducer(withError, logout())).toMatchObject({
      accessToken: null,
      refreshToken: null,
      user: null,
      roles: [],
      isAuthenticated: false,
      loading: false,
      error: null,
      message: '',
      passwordChanged: false,
    });
  });

  it('resetPasswordChanged y updateAccessToken conservan su semántica actual', () => {
    let state = authReducer(undefined, resetPasswordChanged());
    expect(state).toMatchObject({ passwordChanged: false, message: '', error: null });

    state = authReducer(state, updateAccessToken('t-3'));
    expect(state.accessToken).toBe('t-3');

    state = authReducer(
      state,
      updateUserData({ user: 'ana', roles: ['ROLE_ADMIN'] })
    );
    expect(state).toMatchObject({ user: 'ana', roles: ['ROLE_ADMIN'] });
  });
});

describe('userReducer - comportamiento actual', () => {
  it('mantiene el estado inicial y la foto leída del almacenamiento', () => {
    expect(userReducer(undefined, INIT)).toMatchObject({
      id: null,
      users: [],
      user: null,
      userUpdate: null,
      photoUrl: null,
      loading: false,
      error: null,
    });
  });

  it('setUserData asigna el payload completo a id, tal como hoy', () => {
    const payload = { username: 'juan' };
    expect(userReducer(undefined, setUserData(payload)).id).toEqual(payload);
  });

  it('setUserPhoto actualiza la URL sin persistirla en el reducer', () => {
    expect(userReducer(undefined, setUserPhoto('/uploads/foto.png')).photoUrl).toBe(
      '/uploads/foto.png'
    );
  });
});

describe('routeConfig', () => {
  it('congela rutas, roles y uso de layout', () => {
    const contract = routes.map(({ path, allowedRoles, layout }) => ({
      path,
      allowedRoles,
      layout,
    }));
    expect(contract).toMatchSnapshot();
  });
});
