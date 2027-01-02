import {
  download,
  generateCsv,
  mkConfig,
  type ColumnHeader,
} from 'export-to-csv';

export type CsvCellValue = string | number | boolean | null | undefined;
export type CsvRowRecord = Record<string, CsvCellValue>;

export function formatCsvDateTime(iso?: string): string {
  if (!iso) return '';
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return '';
  return parsed.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function getCsvDateStamp(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function exportRowsToCsv<T extends CsvRowRecord>(
  rows: T[],
  options: {
    filename: string;
    headers: ColumnHeader[];
  }
): boolean {
  if (rows.length === 0) {
    return false;
  }

  const config = mkConfig({
    filename: `${options.filename}-${getCsvDateStamp()}`,
    useBom: true,
    escapeFormulas: true,
    replaceUndefinedWith: '',
    columnHeaders: options.headers,
  });

  const csv = generateCsv(config)(rows);
  download(config)(csv);
  return true;
}
