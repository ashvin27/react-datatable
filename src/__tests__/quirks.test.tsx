import { describe, it, expect, vi, afterEach } from 'vitest';
import { screen, fireEvent } from '@testing-library/react';
import { renderTable, records, columns, columnTexts, infoText, bodyRows } from './fixtures';
import type { DataRecord } from '../index';

afterEach(() => {
  vi.restoreAllMocks();
});

/** Captures the Blob passed to URL.createObjectURL and suppresses the download click. */
function captureBlob() {
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);
  const captured: { blob?: Blob } = {};
  vi.spyOn(URL, 'createObjectURL').mockImplementation((b: Blob | MediaSource) => {
    captured.blob = b as Blob;
    return 'blob:x';
  });
  return captured;
}

describe('fixed legacy bugs (formerly pinned quirks)', () => {
  it('onChange receives the new values', () => {
    const onChange = vi.fn();
    const { container } = renderTable({ onChange });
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
    fireEvent.click(screen.getByText('Next'));
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ page_number: 3 }), {
      reason: 'page',
    });
    fireEvent.change(screen.getByPlaceholderText('Search in records...'), {
      target: { value: 'a' },
    });
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ filter_value: 'a', page_number: 1 }),
      { reason: 'search' },
    );
    fireEvent.change(container.querySelector('select')!, { target: { value: '25' } });
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ page_size: 25, filter_value: 'a', page_number: 1 }),
      { reason: 'pageSize' },
    );
    fireEvent.click(screen.getByText('Name', { selector: 'th' }));
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        filter_value: 'a',
        page_number: 1,
        page_size: 25,
        sort_order: { column: 'name', order: 'asc' },
      }),
      { reason: 'sort' },
    );
    expect(onChange).toHaveBeenCalledTimes(5);
  });

  it('a cell whose value is 0 renders "0"', () => {
    const { container } = renderTable();
    const echo = bodyRows(container).find((r) => r.textContent.includes('echo'))!;
    expect(records[4]!.rating).toBe(0);
    expect(echo.querySelectorAll('td')[3]!.textContent).toBe('0');
  });

  it('a record value of 0 is matched by the filter', () => {
    const { container } = renderTable({
      records: [{ id: 1, name: 'x', rating: 0 }],
      columns: [
        { key: 'name', text: 'Name' },
        { key: 'rating', text: 'Rating' },
      ],
    });
    fireEvent.change(screen.getByPlaceholderText('Search in records...'), {
      target: { value: '0' },
    });
    expect(infoText(container)).toBe('Showing 1 to 1 of 1 entries');
    expect(columnTexts(container, 0)).toEqual(['x']);
  });

  it('partial config.language deep-merges with defaults (no crash)', () => {
    renderTable({ config: { language: { filter: 'Find...' } } });
    expect(screen.getByPlaceholderText('Find...')).toBeInTheDocument();
    expect(screen.getByText('First')).toBeInTheDocument();
    expect(screen.getByText('Next')).toBeInTheDocument();
  });

  it('partial config.language keeps the other default strings', () => {
    const { container, rerenderTable } = renderTable({
      records: [],
      config: { show_pagination: false, language: { filter: 'Find...' } },
    });
    expect(screen.getByPlaceholderText('Find...')).toBeInTheDocument();
    expect(infoText(container)).toBe('Showing 0 to 0 of 0 entries');
    expect(container.querySelector('tbody td')!.textContent).toBe('No rows found');
    expect(container.querySelector('.asrt-length-menu select')).not.toBeNull();
    const spans = container.querySelectorAll('.asrt-length-menu__label');
    expect(spans[0]!.textContent).toBe('Show ');
    expect(spans[1]!.textContent).toBe(' records per page');
    rerenderTable({ loading: true });
    expect(container.querySelector('.asrt-spinner__text')!.textContent).toBe('Loading...');
  });

  it('partial language.pagination keeps the other pagination labels', () => {
    renderTable({ config: { language: { pagination: { next: 'Forward' } } } });
    expect(screen.getByText('Forward')).toBeInTheDocument();
    expect(screen.getByText('Previous')).toBeInTheDocument();
  });

  it('there is no default sort', () => {
    const onSort = vi.fn((_c: string, r: DataRecord[]) => r);
    const { container } = renderTable({ onSort });
    expect(onSort).not.toHaveBeenCalled();
    expect(columnTexts(container, 0)[0]).toBe('alpha');
    expect(
      container.querySelector(
        '.asrt-table__header-cell--sorted-asc, .asrt-table__header-cell--sorted-desc',
      ),
    ).toBeNull();
    const onChange = vi.fn();
    renderTable({ onChange, config: { show_filter: false } });
    fireEvent.click(screen.getAllByText('Next')[1]!);
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ sort_order: false }), {
      reason: 'page',
    });
  });

  it('JSX cells never export as "[object Object]"', async () => {
    const captured = captureBlob();
    const cols = [
      { key: 'name', text: 'Name', cell: (r: DataRecord) => <b>{String(r.name)}</b> },
      { key: 'actions', text: 'Actions', cell: () => <button type="button">Edit</button> },
    ];
    renderTable({
      records: records.slice(0, 2),
      columns: cols,
      config: { button: { csv: true } },
    });
    fireEvent.click(screen.getByTitle('Export to CSV'));
    // JSX output is not exported: the raw record value is used, or '' when there is none.
    expect(await captured.blob!.text()).toBe('"Name","Actions"\r\n"alpha",""\r\n"Bravo",""\r\n');
  });

  it('Column.exportValue is used for export', async () => {
    const captured = captureBlob();
    const exportValue = vi.fn((r: DataRecord) => `#${String(r.id)}`);
    const cols = [
      { key: 'name', text: 'Name', cell: (r: DataRecord) => <b>{String(r.name)}</b>, exportValue },
    ];
    renderTable({ records: records.slice(0, 2), columns: cols, config: { button: { csv: true } } });
    fireEvent.click(screen.getByTitle('Export to CSV'));
    expect(await captured.blob!.text()).toBe('"Name"\r\n"#1"\r\n"#2"\r\n');
    expect(exportValue).toHaveBeenCalledWith(records[0], 0);
  });

  it('page-size change resets to page 1', () => {
    const { container } = renderTable({ columns });
    fireEvent.click(screen.getByText('Last'));
    expect(infoText(container)).toBe('Showing 21 to 25 of 25 entries');
    fireEvent.change(container.querySelector('select')!, { target: { value: '25' } });
    expect(container.querySelector('.asrt-pagination input')).toHaveValue('1');
    expect(infoText(container)).toBe('Showing 1 to 25 of 25 entries');
    expect(bodyRows(container)).toHaveLength(25);
  });

  it('a page beyond the data after records shrink is clamped to the last page', () => {
    const { container, rerenderTable } = renderTable();
    fireEvent.click(screen.getByText('Last'));
    rerenderTable({ records: records.slice(0, 12) });
    expect(infoText(container)).toBe('Showing 11 to 12 of 12 entries');
    expect(container.querySelector('.asrt-pagination input')).toHaveValue('2');
  });
});

describe('fixed legacy markup (2.0)', () => {
  it('the print button is titled "Print", not "Export to PDF"', () => {
    renderTable({ config: { button: { print: true } } });
    expect(screen.getByRole('button', { name: 'Print' })).toHaveClass('asrt-export__button--print');
    expect(screen.queryByTitle('Export to PDF')).toBeNull();
  });

  it('export buttons render inline SVG icons instead of Font Awesome classes', () => {
    const { container } = renderTable({ config: { button: { excel: true, csv: true } } });
    expect(container.querySelector('.asrt-export i.fa')).toBeNull();
    expect(container.querySelectorAll('.asrt-export svg')).toHaveLength(2);
  });

  it('wraps the info text in .asrt-info', () => {
    const { container } = renderTable();
    expect(container.querySelector('.asrt-info')).toHaveTextContent(
      'Showing 1 to 10 of 25 entries',
    );
  });
});
