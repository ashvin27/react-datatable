import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import type { Column, DataRecord, ReactDatatableProps } from '../index';
import { resetWarnings } from '../utils/warn';
import { bodyRows, columnTexts, records, renderTable } from './fixtures';

/**
 * Every 1.x name must keep working in 2.0 and render exactly what its replacement renders,
 * with a one-time deprecation warning.
 */
let warn: MockInstance<typeof console.warn>;
beforeEach(() => {
  resetWarnings();
  warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
});
afterEach(() => {
  warn.mockRestore();
});

const warnings = (): string[] => warn.mock.calls.map((call) => String(call[0]));

const newColumns: Column[] = [
  { key: 'name', header: 'Name', sortable: true, headerClassName: 'th-name' },
  { key: 'address', header: 'Address' },
  { key: 'postcode', header: 'Postcode', sortable: true },
  { key: 'rating', header: 'Rating', sortable: true },
];
const legacyColumns: Column[] = [
  { key: 'name', text: 'Name', sortable: true, TrOnlyClassName: 'th-name' },
  { key: 'address', text: 'Address' },
  { key: 'postcode', text: 'Postcode', sortable: true },
  { key: 'rating', text: 'Rating', sortable: true },
];

const legacy: Partial<ReactDatatableProps> = {
  id: 't',
  columns: legacyColumns,
  tHeadClassName: 'head',
  icons: { sort_asc: '▲', sort_desc: '▼', sort_none: '↕' },
  config: {
    key_column: 'id',
    page_size: 5,
    length_menu: [5, 10],
    sort: { column: 'name', order: 'desc' },
    button: { excel: true, csv: true, print: true, extra: true },
    filename: 'orders',
    show_filter: true,
    show_info: true,
    show_pagination: true,
    show_first: false,
    show_last: false,
    sticky_header: true,
    pagination: 'advance',
    language: {
      length_menu: 'Rows _MENU_',
      filter: 'Find...',
      no_data_text: 'Nothing',
      loading_text: 'Wait',
      button: { csv: 'CSV!' },
    },
  },
};

const modern: Partial<ReactDatatableProps> = {
  id: 't',
  columns: newColumns,
  rowKey: 'id',
  defaultPageSize: 5,
  defaultSort: { column: 'name', order: 'desc' },
  classNames: { thead: 'head' },
  icons: { sortAsc: '▲', sortDesc: '▼', sortNone: '↕' },
  config: {
    lengthMenu: [5, 10],
    export: { excel: true, csv: true, print: true, filename: 'orders' },
    showSearch: true,
    showInfo: true,
    showPagination: true,
    showFirst: false,
    showLast: false,
    stickyHeader: true,
    pagination: 'advanced',
    language: {
      lengthMenu: 'Rows _MENU_',
      searchPlaceholder: 'Find...',
      noData: 'Nothing',
      loading: 'Wait',
      export: { csv: 'CSV!' },
    },
  },
};

describe('1.x names (deprecated aliases)', () => {
  it('render the same markup as the 2.0 names', () => {
    const a = renderTable(legacy);
    const legacyHtml = a.container.innerHTML;
    a.unmount();
    const b = renderTable(modern);
    expect(b.container.innerHTML).toBe(legacyHtml);
    expect(columnTexts(b.container, 0)[0]).toBe('yankee');
  });

  it('warn once per deprecated name, and the 2.0 names do not warn', () => {
    renderTable(modern).unmount();
    expect(warn).not.toHaveBeenCalled();

    const { rerenderTable } = renderTable(legacy);
    rerenderTable();
    const shown = warnings();
    expect(new Set(shown).size).toBe(shown.length);
    for (const name of [
      'key_column',
      'page_size',
      'length_menu',
      'sort',
      'button',
      'button.extra',
      'filename',
      'show_filter',
      'sticky_header',
      "pagination: 'advance'",
      'language.length_menu',
      'language.filter',
      'language.no_data_text',
      'language.loading_text',
      'language.button',
      'tHeadClassName',
      'column.text',
      'column.TrOnlyClassName',
      'icons.sort_asc',
    ]) {
      expect(
        shown.some((message) => message.includes(`\`${name}\` is deprecated`)),
        name,
      ).toBe(true);
    }
  });

  it('dynamic / total_record / onRowClicked / onSort map to their replacements', () => {
    const onRowClicked = vi.fn();
    const { container } = renderTable({
      dynamic: true,
      total_record: 40,
      records: records.slice(0, 3),
      onRowClicked,
    });
    expect(container.querySelector('.asrt-info')).toHaveTextContent('of 40 entries');
    fireEvent.click(bodyRows(container)[1]!);
    expect(onRowClicked).toHaveBeenCalledWith(expect.anything(), records[1], 1);

    const onSort = vi.fn((_column: string, rows: DataRecord[]) => [...rows].reverse());
    const b = renderTable({ onSort });
    fireEvent.click(screen.getAllByText('Name', { selector: 'th' })[1]!);
    expect(onSort).toHaveBeenCalled();
    expect(columnTexts(b.container, 0)[0]).toBe('yankee');
    expect(warnings().join('\n')).toContain('`onSort` is deprecated, use `sortFn`');
  });

  it('onChange payloads still carry the 1.x keys', () => {
    const onChange = vi.fn();
    renderTable({ onChange });
    fireEvent.click(screen.getByText('Next'));
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        filter_value: '',
        page_number: 2,
        page_size: 10,
        sort_order: false,
      }),
      { reason: 'page' },
    );
  });

  it('show_length_menu: false hides the page-size menu like lengthMenu: false', () => {
    const { container } = renderTable({ config: { show_length_menu: false } });
    expect(container.querySelector('.asrt-length-menu')).toBeNull();
  });
});
