import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { VirtualizedTable } from '@/components/ui/VirtualizedTable';

describe('VirtualizedTable', () => {
  it('renderiza el contenido de cada fila', () => {
    render(
      <VirtualizedTable
        data={['Uno', 'Dos']}
        renderRow={(item) => <span>{item}</span>}
      />
    );

    expect(screen.getByText('Uno')).toBeInTheDocument();
    expect(screen.getByText('Dos')).toBeInTheDocument();
  });
});
