import { useEffect, useMemo, useState, type ChangeEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FaFileExcel } from 'react-icons/fa';
import Button from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Pagination } from '@/components/ui/Pagination';
import { Select } from '@/components/ui/Select';
import { Spinner } from '@/components/ui/Spinner';
import { normalizeApiError } from '@/api/api.axios';
import { OccupationCharts } from '@/components/charts/OccupationCharts';
import { reportMenuItems } from '@/constants/reports';
import type { ReportCell, ReportData, ReportDescriptor, ReportQuery } from '@/models/report';
import {
  downloadReportExcel,
  fetchReport,
  fetchReportCatalog,
} from '@/services/reportService';
import { isRequestAborted } from '@/utils/requestAbort';

interface ReportFilters {
  dateFrom: string;
  dateTo: string;
  unitId: string;
  limit: number;
}

const initialFilters: ReportFilters = {
  dateFrom: '',
  dateTo: '',
  unitId: '',
  limit: 1000,
};

const parseUnitId = (value: string): number | undefined => {
  if (!value.trim()) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
};

const buildQuery = (
  reportId: string,
  filters: ReportFilters,
  descriptor?: ReportDescriptor
): ReportQuery => {
  const useDates = !descriptor || descriptor.dateRangeSupported;
  const useUnit = !descriptor || descriptor.unitFilterSupported;
  return {
    reportId,
    dateFrom: useDates ? filters.dateFrom || undefined : undefined,
    dateTo: useDates ? filters.dateTo || undefined : undefined,
    unitId: useUnit ? parseUnitId(filters.unitId) : undefined,
    limit: filters.limit,
  };
};

const renderCell = (value: ReportCell): string => {
  if (value === null || value === '') return '-';
  return String(value);
};

export const ReportPage = () => {
  const { reportId = '' } = useParams<{ reportId: string }>();
  const [catalog, setCatalog] = useState<ReportDescriptor[]>([]);
  const [data, setData] = useState<ReportData | null>(null);
  const [filters, setFilters] = useState<ReportFilters>(initialFilters);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const descriptor = useMemo(
    () => catalog.find((item) => item.id === reportId),
    [catalog, reportId]
  );

  const knownReport = reportMenuItems.some((item) => item.id === reportId);
  const title = descriptor?.title
    ?? reportMenuItems.find((item) => item.id === reportId)?.label
    ?? 'Informe';

  useEffect(() => {
    const controller = new AbortController();
    fetchReportCatalog(controller.signal)
      .then(setCatalog)
      .catch((reason: unknown) => {
        if (!isRequestAborted(reason, controller.signal)) {
          setError(normalizeApiError(reason).message);
        }
      });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!reportId) return;

    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setLoading(true);
      setError(null);
      setCurrentPage(1);

      fetchReport(buildQuery(reportId, filters, descriptor), controller.signal)
        .then((response) => setData(response))
        .catch((reason: unknown) => {
          if (!isRequestAborted(reason, controller.signal)) {
            setData(null);
            setError(normalizeApiError(reason).message);
          }
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoading(false);
        });
    }, 300);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [reportId, filters, descriptor, refreshKey]);

  const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = event.target;
    setFilters((previous) => ({
      ...previous,
      [name]: name === 'limit' ? Number(value) : value,
    }));
  };

  const handleDownload = async () => {
    try {
      setError(null);
      await downloadReportExcel(buildQuery(reportId, filters, descriptor));
    } catch (reason) {
      setError(normalizeApiError(reason).message);
    }
  };

  const rows = data?.rows ?? [];
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  const paginatedRows = rows.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const datesEnabled = !descriptor || descriptor.dateRangeSupported;
  const unitEnabled = !descriptor || descriptor.unitFilterSupported;

  return (
    <div className="container max-w-7xl mx-auto px-4 py-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">{title}</h2>
          <p className="text-sm text-gray-500 mt-1">
            {descriptor?.description ?? 'Seleccione un informe para consultar y exportar los datos'}
          </p>
        </div>
        <Button
          type="button"
          onClick={handleDownload}
          disabled={!knownReport}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-sm rounded-lg shadow-sm cursor-pointer disabled:opacity-50 self-start sm:self-auto"
        >
          <FaFileExcel className="w-4 h-4" />
          Descargar Excel
        </Button>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        {reportMenuItems.map((item) => (
          <Link
            key={item.id}
            to={item.path}
            className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${
              item.id === reportId
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
            }`}
          >
            {item.label}
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6 bg-gray-50 p-4 rounded-xl border border-gray-200">
        <div>
          <label htmlFor="dateFrom" className="block text-xs font-medium text-gray-600 mb-1">
            Desde
          </label>
          <Input
            id="dateFrom"
            name="dateFrom"
            type="date"
            value={filters.dateFrom}
            onChange={handleChange}
            disabled={!datesEnabled}
          />
        </div>
        <div>
          <label htmlFor="dateTo" className="block text-xs font-medium text-gray-600 mb-1">
            Hasta
          </label>
          <Input
            id="dateTo"
            name="dateTo"
            type="date"
            value={filters.dateTo}
            onChange={handleChange}
            disabled={!datesEnabled}
          />
        </div>
        <div>
          <label htmlFor="unitId" className="block text-xs font-medium text-gray-600 mb-1">
            ID de unidad
          </label>
          <Input
            id="unitId"
            name="unitId"
            type="number"
            min="1"
            value={filters.unitId}
            onChange={handleChange}
            disabled={!unitEnabled}
            placeholder="Todas"
          />
        </div>
        <div>
          <label htmlFor="limit" className="block text-xs font-medium text-gray-600 mb-1">
            Límite
          </label>
          <Select
            id="limit"
            name="limit"
            value={filters.limit}
            onChange={handleChange}
          >
            <option value={500}>500</option>
            <option value={1000}>1000</option>
            <option value={5000}>5000</option>
            <option value={10000}>10000</option>
          </Select>
        </div>
      </div>

      <Button
        type="button"
        onClick={() => setRefreshKey((key) => key + 1)}
        disabled={!knownReport}
        className="mb-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg cursor-pointer disabled:opacity-50"
      >
        Actualizar informe
      </Button>

      {error && (
        <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {data?.type === 'DISTRIBUCION_OCUPACION' && <OccupationCharts data={data} />}

      <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 text-left">
            <thead className="bg-gray-100 text-xs font-semibold uppercase tracking-wider text-gray-600">
              <tr>
                {(data?.headers ?? []).map((header) => (
                  <th key={header} scope="col" className="px-6 py-3.5">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={Math.max(1, data?.headers.length ?? 1)} className="py-12 text-center">
                    <div className="flex justify-center">
                      <Spinner />
                    </div>
                  </td>
                </tr>
              ) : paginatedRows.length > 0 ? (
                paginatedRows.map((row, index) => (
                  <tr key={index} className="hover:bg-blue-50/40">
                    {row.map((cell, cellIndex) => (
                      <td key={cellIndex} className="px-6 py-4 text-sm text-gray-700 whitespace-nowrap">
                        {renderCell(cell)}
                      </td>
                    ))}
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={Math.max(1, data?.headers.length ?? 1)}
                    className="py-12 text-center text-sm text-gray-400"
                  >
                    No hay datos para el informe seleccionado
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={rows.length}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setCurrentPage(1);
          }}
        />
      </div>
    </div>
  );
};
