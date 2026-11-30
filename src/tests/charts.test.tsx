import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BarChart } from '@/components/charts/BarChart';
import { DonutChart } from '@/components/charts/DonutChart';

describe('gráficos del informe de ocupación', () => {
  it('dibuja la dona con ocupados y vacantes', () => {
    render(
      <DonutChart
        title="Ocupados y vacantes"
        unitLabel="cargos"
        segments={[
          { label: 'Ocupados', value: 2, color: '#16a34a' },
          { label: 'Vacantes', value: 1, color: '#f59e0b' },
        ]}
      />
    );

    expect(screen.getByRole('img', { name: /Ocupados y vacantes: Ocupados 2, Vacantes 1/ })).toBeInTheDocument();
    expect(screen.getByText('cargos')).toBeInTheDocument();
    expect(screen.getByText('Vacantes: 1')).toBeInTheDocument();
  });

  it('dibuja barras por unidad con ambas series', () => {
    render(
      <BarChart
        title="Ocupados y vacantes por unidad"
        data={[
          {
            label: 'Unidad A',
            values: [
              { label: 'Ocupados', value: 1, color: '#16a34a' },
              { label: 'Vacantes', value: 1, color: '#f59e0b' },
            ],
          },
        ]}
      />
    );

    expect(screen.getByRole('img', { name: /Unidad A: Ocupados 1, Vacantes 1/ })).toBeInTheDocument();
    expect(screen.getByText('Ocupados')).toBeInTheDocument();
    expect(screen.getByText('Vacantes')).toBeInTheDocument();
  });
});
