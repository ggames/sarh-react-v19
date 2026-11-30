import { createAction } from '@reduxjs/toolkit';

export interface AuthCredentialsPayload {
  accessToken: string;
  refreshToken?: string;
  user: string;
  roles: string[];
  mustChangePassword?: boolean;
}

export const loginSuccess = createAction<AuthCredentialsPayload>('auth/loginSuccess');
export const logout = createAction('auth/logout');
export const credentialsUpdated = createAction<{
  accessToken: string;
  user?: string;
  roles?: string[];
  mustChangePassword?: boolean;
}>('auth/credentialsUpdated');
export const resetPasswordChanged = createAction('auth/resetPasswordChanged');
export const updateAccessToken = createAction<string>('auth/updateAccessToken');
export const updateUserData = createAction<{ user: string; roles: string[] }>('auth/updateUserData');
