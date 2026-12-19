import { createElement } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { Column, DataRecord } from '../../types';
import { buildExportRows, stripHtml } from './tableRows';

const records = [
  { id: 1, name: 'Alpha', count: 0, active: false, extra: null },
  { id: 2, name: 'beta', count: 5, active: true, extra: { a: 1 } },
];

describe('stripHtml', () => {
  it('strips tags', () => {
    expect(stripHtml('<b>bold</b> &amp; <i>it</i>')).toBe('bold & it');
  });

  it('falls back to a regex without DOMParser', () => {
    vi.stubGlobal('DOMParser', undefined);
    try {
      expect(stripHtml('<b>x</b>y')).toBe('xy');
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

describe('buildExportRows', () => {
  it('uses column text as headers', () => {
    const columns: Column[] = [
      { key: 'name', text: 'Name' },
      { key: 'count', text: 'Count' },
    ];
    expect(buildExportRows(records, columns).headers).toEqual(['Name', 'Count']);
  });

  it('exports raw values, keeping 0 and false', () => {
    const columns: Column[] = [
      { key: 'count', text: 'Count' },
      { key: 'active', text: 'Active' },
      { key: 'missing', text: 'Missing' },
    ];
    expect(buildExportRows(records, columns).rows).toEqual([
      ['0', 'false', ''],
      ['5', 'true', ''],
    ]);
  });

  it('never produces "[object Object]"', () => {
    const columns: Column[] = [
      { key: 'extra', text: 'Extra' },
      {
        key: 'name',
        text: 'Jsx',
        cell: (r: DataRecord) => createElement('b', null, String(r.name)),
      },
    ];
    const { rows } = buildExportRows(records, columns);
    expect(rows.flat().join('')).not.toContain('[object Object]');
    expect(rows).toEqual([
      ['', 'Alpha'],
      ['', 'beta'],
    ]);
  });

  it('prefers exportValue and passes the array index', () => {
    const exportValue = vi.fn((r: DataRecord, i: number) => `${String(r.name)}#${String(i)}`);
    const columns: Column[] = [{ key: 'name', text: 'Name', exportValue, cell: () => 'ignored' }];
    expect(buildExportRows(records, columns).rows).toEqual([['Alpha#0'], ['beta#1']]);
  });

  it('turns null/undefined exportValue into an empty string', () => {
    const columns: Column[] = [
      { key: 'name', text: 'A', exportValue: () => null },
      { key: 'name', text: 'B', exportValue: () => undefined },
      { key: 'name', text: 'C', exportValue: () => 0 },
    ];
    expect(buildExportRows([records[0]!], columns).rows).toEqual([['', '', '0']]);
  });

  it('uses string cell output with HTML stripped, and number cell output', () => {
    const columns: Column[] = [
      { key: 'name', text: 'Name', cell: (r: DataRecord) => `<b>${String(r.name)}!</b>` },
      { key: 'count', text: 'Double', cell: (r: DataRecord) => (r.count as number) * 2 },
    ];
    expect(buildExportRows(records, columns).rows).toEqual([
      ['Alpha!', '0'],
      ['beta!', '10'],
    ]);
  });

  it('handles empty input', () => {
    expect(buildExportRows([], [])).toEqual({ headers: [], rows: [] });
  });
});
