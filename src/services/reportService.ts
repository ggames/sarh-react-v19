import api, { normalizeApiError } from '@/api/api.axios';
import type { ReportData, ReportDescriptor, ReportQuery } from '@/models/report';
import { abortConfig } from '@/utils/requestAbort';

const EXCEL_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

const queryParams = (query: ReportQuery) => ({
  dateFrom: query.dateFrom,
  dateTo: query.dateTo,
  unitId: query.unitId,
  limit: query.limit,
});

export const fetchReportCatalog = (signal?: AbortSignal): Promise<ReportDescriptor[]> =>
  api.get<ReportDescriptor[]>('/reports/catalog', { ...(abortConfig(signal) ?? {}) })
    .then((response) => response.data);

export const fetchReport = (query: ReportQuery, signal?: AbortSignal): Promise<ReportData> =>
  api.get<ReportData>(`/reports/${encodeURIComponent(query.reportId)}`, {
    params: queryParams(query),
    ...(abortConfig(signal) ?? {}),
  }).then((response) => response.data);

export const downloadReportExcel = async (query: ReportQuery): Promise<void> => {
  try {
    const response = await api.get(`/reports/${encodeURIComponent(query.reportId)}/excel`, {
      params: queryParams(query),
      responseType: 'blob',
      headers: { Accept: EXCEL_MIME },
    });

    const blob = new Blob([response.data as BlobPart], { type: EXCEL_MIME });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${query.reportId}.xlsx`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  } catch (error) {
    throw new Error(normalizeApiError(error).message);
  }
};
