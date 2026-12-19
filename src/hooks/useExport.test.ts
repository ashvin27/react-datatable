import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import * as exportUtils from '../utils/export';
import type { Column, DataRecord } from '../types';
import { useExport } from './useExport';

vi.mock('../utils/export', async (importOriginal) => {
  const actual = await importOriginal<typeof exportUtils>();
  return { ...actual, downloadBlob: vi.fn(), printTable: vi.fn() };
});

afterEach(() => {
  vi.clearAllMocks();
});

const records: DataRecord[] = [{ id: 1, name: 'a<b', n: 0 }];
const columns: Column[] = [
  { key: 'name', text: 'Name' },
  { key: 'n', text: 'N' },
];

describe('useExport', () => {
  const setup = () =>
    renderHook(() => useExport({ records, columns, filename: 'out' })).result.current;

  it('exports CSV as a text/csv Blob named <filename>.csv', async () => {
    setup().exportCsv();
    const [blob, name] = vi.mocked(exportUtils.downloadBlob).mock.calls[0]!;
    expect(name).toBe('out.csv');
    expect(blob.type).toBe('text/csv;charset=utf-8;');
    expect(await blob.text()).toBe('"Name","N"\r\n"a<b","0"\r\n');
  });

  it('exports Excel as an escaped HTML Blob named <filename>.xls', async () => {
    setup().exportExcel();
    const [blob, name] = vi.mocked(exportUtils.downloadBlob).mock.calls[0]!;
    expect(name).toBe('out.xls');
    expect(await blob.text()).toContain('<td>a&lt;b</td><td>0</td>');
  });

  it('prints the bare table with the filename as title', () => {
    setup().exportPrint();
    expect(exportUtils.printTable).toHaveBeenCalledWith(
      'out',
      '<table><thead><tr><th>Name</th><th>N</th></tr></thead><tbody><tr><td>a&lt;b</td><td>0</td></tr></tbody></table>',
    );
  });
});
