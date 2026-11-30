import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { ReportPage } from '@/pages/reports/ReportPage';

describe('ReportPage', () => {
  it('muestra el catálogo y los datos del informe solicitado', async () => {
    render(
      <MemoryRouter initialEntries={['/informes/movimientos']}>
        <Routes>
          <Route path="/informes/:reportId" element={<ReportPage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(
      await screen.findByRole('heading', { name: 'Movimientos de planta' }, { timeout: 3000 })
    ).toBeInTheDocument();
    expect(await screen.findByText('Fecha')).toBeInTheDocument();
    expect(await screen.findByText('Analista')).toBeInTheDocument();
  });

  it('muestra gráficos en el informe de distribución de ocupación', async () => {
    render(
      <MemoryRouter initialEntries={['/informes/distribucion-ocupacion']}>
        <Routes>
          <Route path="/informes/:reportId" element={<ReportPage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(
      await screen.findByRole('heading', { name: 'Distribución de ocupación' }, { timeout: 3000 })
    ).toBeInTheDocument();
    expect(await screen.findByText('Distribución global')).toBeInTheDocument();
    expect(await screen.findByText('Ocupación por unidad')).toBeInTheDocument();
    expect((await screen.findAllByText('Unidad A')).length).toBeGreaterThan(0);
  });
});
