import { useMemo } from 'react';
import type { Column, DataRecord } from '../types';
import {
  buildExportRows,
  downloadBlob,
  excelBlob,
  printTable,
  toCsv,
  toExcelHtml,
  toHtmlTable,
} from '../utils/export';

export interface UseExportOptions<R extends DataRecord> {
  /** Records to export (already sorted/filtered in static mode). */
  records: readonly R[];
  columns: readonly Column<R>[];
  /** Base filename without extension; also the print title. */
  filename: string;
  /** Maps a record to its index in the original `records` prop. */
  indexOf?: (record: R) => number;
}

export interface ExportActions {
  exportExcel: () => void;
  exportCsv: () => void;
  exportPrint: () => void;
}

/** Export handlers for the given records/columns. Rows are built lazily on each export. */
export function useExport<R extends DataRecord>({
  records,
  columns,
  filename,
  indexOf,
}: UseExportOptions<R>): ExportActions {
  return useMemo(() => {
    const rows = () => buildExportRows(records, columns, indexOf);
    return {
      exportExcel: () => {
        downloadBlob(excelBlob(toExcelHtml(rows())), `${filename}.xls`);
      },
      exportCsv: () => {
        const blob = new Blob([toCsv(rows())], { type: 'text/csv;charset=utf-8;' });
        downloadBlob(blob, `${filename}.csv`);
      },
      exportPrint: () => {
        printTable(filename, toHtmlTable(rows()));
      },
    };
  }, [records, columns, filename, indexOf]);
}
