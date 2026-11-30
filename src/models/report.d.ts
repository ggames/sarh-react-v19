export type ReportCell = string | number | boolean | null;

export interface ReportDescriptor {
  id: string;
  type: string;
  title: string;
  description: string;
  dateRangeSupported: boolean;
  unitFilterSupported: boolean;
}

export interface ReportData {
  type: string;
  title: string;
  headers: string[];
  rows: ReportCell[][];
  limit: number;
  generatedAt: string;
}

export interface ReportQuery {
  reportId: string;
  dateFrom?: string;
  dateTo?: string;
  unitId?: number;
  limit?: number;
}
