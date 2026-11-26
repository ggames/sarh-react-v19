import { describe, expect, it } from 'vitest';
import {
  extractArrayLength,
  extractTotalAgents,
} from '@/features/dashboard/useDashboardMetrics';
import { buildMetrics, buildQuickActions } from '@/components/home/homeConfig';

const counts = {
  agents: 4,
  plantPositions: 5,
  departments: 6,
  users: 7,
  points: 8,
};

describe('dashboard', () => {
  it('extrae totales sin depender de la forma exacta de la respuesta', () => {
    expect(extractTotalAgents({ page: { totalElements: 42 } })).toBe(42);
    expect(extractTotalAgents({ totalElements: 9, content: [] })).toBe(9);
    expect(extractTotalAgents({ content: [1, 2, 3] })).toBe(3);
    expect(extractTotalAgents([1, 2])).toBe(2);
    expect(extractArrayLength({ content: [1] })).toBe(0);
  });

  it('construye métricas según el rol', () => {
    expect(buildMetrics(counts, true).map((m) => m.value)).toEqual([7, 8, 0]);
    expect(buildMetrics(counts, false).map((m) => m.value)).toEqual([4, 5, 6]);
  });

  it('construye acciones rápidas según el rol', () => {
    expect(buildQuickActions(true, false).map((a) => a.link)).toEqual([
      '/usuarios',
      '/puntos',
      '/resetpassword',
    ]);
    expect(buildQuickActions(false, true).map((a) => a.link)).toEqual([
      '/planta/create',
      '/agente/create',
    ]);
    expect(buildQuickActions(false, false).map((a) => a.link)).toEqual([
      '/agentes/all',
      '/reporte-plantas',
    ]);
  });
});
