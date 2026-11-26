import { beforeEach, describe, expect, it, vi } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import { AxiosError } from 'axios';
import { toast } from 'react-toastify';
import axiosWithAuth from '@/api/api.axios';
import { notificationMiddleware } from '@/features/notifications/notificationMiddleware';
import { userReducer } from '@/features/user/userSlice';
import {
  registerUser,
  updateRegisterUser,
} from '@/services/userService';

const makeStore = () =>
  configureStore({
    reducer: { users: userReducer },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().prepend(notificationMiddleware.middleware),
  });

describe('userService - contrato de mensajes', () => {
  beforeEach(() => {
    vi.mocked(toast.success).mockClear();
    vi.mocked(toast.error).mockClear();
  });

  it('mantiene el mensaje de éxito de registerUser', async () => {
    await makeStore().dispatch(registerUser(new FormData()));

    expect(toast.success).toHaveBeenCalledWith('El usuario se registro con exito');
  });

  it('mantiene los mensajes de validación de updateRegisterUser', async () => {
    const error = new AxiosError('Bad Request');
    Object.assign(error, {
      response: { status: 400, data: { email: 'El correo ya existe' } },
    });
    vi.spyOn(axiosWithAuth, 'put').mockRejectedValueOnce(error);

    await makeStore().dispatch(
      updateRegisterUser({
        userId: 1,
        updateUser: { username: 'juan', email: 'correo', roles: [] },
      })
    );

    expect(toast.error).toHaveBeenCalledWith('El correo ya existe');
  });
});
