import { render, screen, fireEvent, act } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Sidebar from '@/components/Sidebar/Sidebar';
import { beforeEach, describe, expect, it, vi, type Mock } from 'vitest';

// Mock store and logout service using alias paths
const mockDispatch = vi.fn();

vi.mock('@/hooks/store', () => ({
  useAppDispatch: () => mockDispatch,
  useAppSelector: vi.fn(),
}));

vi.mock('@/services/userService', () => ({
  logoutUser: vi.fn(() => Promise.resolve()),
}));

import * as store from '@/hooks/store';

describe('Sidebar', () => {
  beforeEach(() => {
    window.history.pushState({}, '', '/');
    mockDispatch.mockClear();
    (store.useAppSelector as Mock).mockReturnValue(['ROLE_ADMIN', 'ROLE_ONLY_CONSULT']);
  });

  it('renders admin items based on role', () => {
    render(
      <BrowserRouter>
        <Sidebar />
      </BrowserRouter>
    );
    // Expect logo element (adjust alt text if needed)
    expect(screen.getByAltText('Logo')).toBeInTheDocument();
    // Admin‑specific item, e.g., "Agentes"
    const adminItem = screen.getByText(/Agentes/i);
    expect(adminItem).toBeInTheDocument();
  });

  it('despacha logoutSession al hacer clic en Salir', async () => {
    render(
      <BrowserRouter>
        <Sidebar />
      </BrowserRouter>
    );
    const button = screen.getByRole('button', { name: /Salir/i });
    await act(async () => {
      fireEvent.click(button);
    });
    expect(mockDispatch).toHaveBeenCalledWith(expect.any(Function));
    expect(window.location.pathname).toBe('/login');
  });
});
