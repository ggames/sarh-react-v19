import { describe, expect, it, vi } from 'vitest';
import type { AxiosResponse } from 'axios';
import axiosWithAuth from '@/api/api.axios';
import {
  downloadReportExcel,
  fetchReport,
  fetchReportCatalog,
} from '@/services/reportService';

describe('reportService', () => {
  it('consulta el catálogo de informes', async () => {
    const catalog = [{ id: 'movimientos', title: 'Movimientos de planta' }];
    vi.spyOn(axiosWithAuth, 'get').mockResolvedValue({ data: catalog } as AxiosResponse);

    const result = await fetchReportCatalog();

    expect(axiosWithAuth.get).toHaveBeenCalledWith('/reports/catalog', {});
    expect(result).toEqual(catalog);
  });

  it('envía los filtros del informe como query params', async () => {
    const data = { title: 'Movimientos de planta', headers: [], rows: [] };
    vi.spyOn(axiosWithAuth, 'get').mockResolvedValue({ data } as AxiosResponse);

    await fetchReport({
      reportId: 'movimientos',
      dateFrom: '2024-01-01',
      unitId: 3,
      limit: 50,
    });

    expect(axiosWithAuth.get).toHaveBeenCalledWith('/reports/movimientos', {
      params: {
        dateFrom: '2024-01-01',
        dateTo: undefined,
        unitId: 3,
        limit: 50,
      },
    });
  });

  it('descarga el Excel del informe como blob', async () => {
    const blob = new Blob(['excel']);
    vi.spyOn(axiosWithAuth, 'get').mockResolvedValue({ data: blob } as AxiosResponse);
    const createObjectURL = vi.fn(() => 'blob:informe');
    const revokeObjectURL = vi.fn();
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    Object.defineProperty(window.URL, 'createObjectURL', {
      value: createObjectURL,
      writable: true,
    });
    Object.defineProperty(window.URL, 'revokeObjectURL', {
      value: revokeObjectURL,
      writable: true,
    });

    await downloadReportExcel({ reportId: 'movimientos', limit: 1000 });

    expect(axiosWithAuth.get).toHaveBeenCalledWith('/reports/movimientos/excel', {
      params: {
        dateFrom: undefined,
        dateTo: undefined,
        unitId: undefined,
        limit: 1000,
      },
      responseType: 'blob',
      headers: {
        Accept: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      },
    });
    expect(click).toHaveBeenCalledOnce();
    expect(createObjectURL).toHaveBeenCalledOnce();
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:informe');
  });
});
