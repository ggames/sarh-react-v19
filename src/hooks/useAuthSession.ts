import { useCallback } from 'react';
import { setTokens, clearTokens, getToken } from '@/utilities/tokenStorage';
import { publicClient, refreshAccessToken } from '@/api/api.axios';
import { toast } from 'react-toastify';

/**
 * Centraliza la lógica de autenticación en el cliente.
 * - login: realiza la petición de inicio de sesión y almacena el token.
 * - logout: limpia el storage y notifica al usuario.
 * - refresh: renueva el access token usando el refresh token.
 */
export const useAuthSession = () => {
  const login = useCallback(async (creds: { username: string; password: string }) => {
    const { data } = await publicClient.post('/auth/log-in', creds);
    // Asumimos que la respuesta contiene { accessToken, user?, roles? }
    setTokens(data);
    // Safe toast calls – only when document is available
  if (typeof document !== 'undefined') {
    toast.success('Sesión iniciada');
  }

    return data;
  }, []);

  const logout = useCallback(async () => {
    clearTokens();
    // Safe toast calls – only when document is available
  if (typeof document !== 'undefined') {
    toast.success('Sesión cerrada');
  }

  }, []);

  const refresh = useCallback(async () => {
    try {
      const refreshed = await refreshAccessToken();
      setTokens(refreshed);
      return refreshed;
    } catch (e) {
      await logout();
      throw e;
    }
  }, [logout]);

  return {
    login,
    logout,
    refresh,
    isAuthenticated: !!getToken(),
  };
};
