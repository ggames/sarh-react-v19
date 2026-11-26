import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

vi.mock('@/hooks/store', () => ({
  useAppDispatch: () => vi.fn(),
  useAppSelector: () => ({
    users: [],
    loading: false,
    error: 'Error al listar usuarios',
  }),
}));

vi.mock('@/components/Autocomplete', () => ({
  default: () => <div />,
}));

vi.mock('@/components/ui/Pagination', () => ({
  Pagination: () => <div />,
}));

import { ListOfUsers } from '@/pages/user/ListOfUsers';

describe('ListOfUsers - estado de error', () => {
  it('muestra el error en lugar de la tabla vacía', () => {
    render(
      <MemoryRouter>
        <ListOfUsers />
      </MemoryRouter>
    );

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Error al listar usuarios'
    );
  });
});
