import { describe, it, expect, vi, beforeEach, type Mock } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useAuthSession } from '../hooks/useAuthSession';
import { publicClient, refreshAccessToken } from '@/api/api.axios';
import { setTokens, clearTokens, getToken } from '@/utilities/tokenStorage';
import { toast } from 'react-toastify';

vi.mock('@/api/api.axios', () => ({
  publicClient: { post: vi.fn() },
  refreshAccessToken: vi.fn(),
}));
vi.mock('@/utilities/tokenStorage', () => ({
  setTokens: vi.fn(),
  clearTokens: vi.fn(),
  getToken: vi.fn(),
}));
vi.mock('react-toastify', () => ({
  toast: { success: vi.fn() },
}));

describe('useAuthSession', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (getToken as Mock).mockReturnValue(null);
  });

  it('login stores token and shows toast', async () => {
    const mockData = { accessToken: 'abc123', user: 'john' };
    (publicClient.post as Mock).mockResolvedValue({ data: mockData });

    const { result } = renderHook(() => useAuthSession());

    await act(async () => {
      const data = await result.current.login({ username: 'u', password: 'p' });
      expect(data).toBe(mockData);
    });

    expect(publicClient.post).toHaveBeenCalledWith('/auth/log-in', {
      username: 'u',
      password: 'p',
    });
    expect(setTokens).toHaveBeenCalledWith(mockData);
    expect(toast.success).toHaveBeenCalledWith('Sesión iniciada');
  });

  it('logout clears tokens and shows toast', async () => {
    const { result } = renderHook(() => useAuthSession());

    await act(async () => {
      await result.current.logout();
    });

    expect(clearTokens).toHaveBeenCalled();
    expect(toast.success).toHaveBeenCalledWith('Sesión cerrada');
  });

  it('refresh calls refreshAccessToken and updates tokens', async () => {
    const refreshed = { accessToken: 'new123', user: 'jane' };
    (refreshAccessToken as Mock).mockResolvedValue(refreshed);

    const { result } = renderHook(() => useAuthSession());

    const res = await act(async () => result.current.refresh());

    expect(refreshAccessToken).toHaveBeenCalled();
    expect(setTokens).toHaveBeenCalledWith(refreshed);
    expect(res).toBe(refreshed);
  });

  it('isAuthenticated reflects token presence', () => {
    (getToken as Mock).mockReturnValue('some-token');
    const { result } = renderHook(() => useAuthSession());
    expect(result.current.isAuthenticated).toBe(true);
  });
});
