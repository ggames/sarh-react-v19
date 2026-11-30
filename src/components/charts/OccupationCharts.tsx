import { BarChart, type BarDatum } from '@/components/charts/BarChart';
import { DonutChart } from '@/components/charts/DonutChart';
import type { ReportCell, ReportData } from '@/models/report';

interface OccupationChartsProps {
  data: ReportData;
}

const asNumber = (value: ReportCell): number =>
  typeof value === 'number' ? value : Number(value ?? 0);

export const OccupationCharts = ({ data }: OccupationChartsProps) => {
  const totalRow = data.rows.find((row) => row[0] === 'TOTAL');
  const unitRows = data.rows.filter((row) => row[0] === 'UNIDAD');
  const occupied = asNumber(totalRow?.[3] ?? 0);
  const vacancies = asNumber(totalRow?.[4] ?? 0);
  const total = asNumber(totalRow?.[2] ?? occupied + vacancies);

  const donutSegments = [
    { label: 'Ocupados', value: occupied, color: '#16a34a' },
    { label: 'Vacantes', value: vacancies, color: '#f59e0b' },
  ];

  const bars: BarDatum[] = unitRows.map((row) => ({
    label: String(row[1] ?? 'Sin unidad'),
    values: [
      { label: 'Ocupados', value: asNumber(row[3] ?? 0), color: '#16a34a' },
      { label: 'Vacantes', value: asNumber(row[4] ?? 0), color: '#f59e0b' },
    ],
  }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-gray-800 mb-3">Distribución global</h3>
        <DonutChart segments={donutSegments} title="Ocupados y vacantes" unitLabel="cargos" />
        <p className="mt-3 text-center text-xs text-gray-500">
          Total de cargos: {total}
        </p>
      </section>
      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-gray-800 mb-3">Ocupación por unidad</h3>
        <BarChart data={bars} title="Ocupados y vacantes por unidad" />
      </section>
    </div>
  );
};
