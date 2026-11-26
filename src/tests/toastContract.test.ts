import { beforeEach, describe, expect, it, vi } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import { http, HttpResponse } from 'msw';
import { toast } from 'react-toastify';
import authReducer from '@/features/user/authSlice';
import { loginUser, resetPasswordThunk } from '@/features/user/authThunk';
import { notificationMiddleware } from '@/features/notifications/notificationMiddleware';
import { server } from './setup';

const API = import.meta.env.VITE_API_URL ?? 'http://localhost:8080';
const makeStore = () =>
  configureStore({
    reducer: { auth: authReducer },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().prepend(notificationMiddleware.middleware),
  });

describe('contrato de mensajes visibles', () => {
  beforeEach(() => {
    vi.mocked(toast.success).mockClear();
    vi.mocked(toast.error).mockClear();
  });

  it('loginUser muestra exactamente el mensaje devuelto por el backend', async () => {
    server.use(
      http.post(
        `${API}/auth/log-in`,
        () =>
          HttpResponse.json(
            { message: 'Credenciales inválidas' },
            { status: 401 }
          )
      )
    );

    await makeStore().dispatch(loginUser({ username: 'juan', password: 'secreto' }));

    expect(toast.error).toHaveBeenCalledWith('Credenciales inválidas');
  });

  it('resetPasswordThunk conserva el texto exacto de éxito', async () => {
    await makeStore().dispatch(resetPasswordThunk(1));

    expect(toast.success).toHaveBeenCalledWith(
      'Se ha restablecido la contraseña provisoria y enviado el correo electrónico.'
    );
  });
});
