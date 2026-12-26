import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import type { Column, DataRecord } from '../index';
import { resetWarnings } from '../utils/warn';
import { bodyRows, columnTexts, renderTable } from './fixtures';

interface Book {
  id: number;
  title: string;
  author: { name: string };
  price: number;
  secret: string;
}

const books: Book[] = [
  { id: 1, title: 'Dune', author: { name: 'Herbert' }, price: 9, secret: 'zebra' },
  { id: 2, title: 'Emma', author: { name: 'Austen' }, price: 30, secret: 'yak' },
  { id: 3, title: 'Ulysses', author: { name: 'Joyce' }, price: 12, secret: 'xenon' },
];

const headers = (container: HTMLElement) =>
  Array.from(container.querySelectorAll('thead th')).map((th) => th.textContent);

function captureCsv() {
  const captured: { blob?: Blob } = {};
  vi.stubGlobal(
    'URL',
    Object.assign(URL, {
      createObjectURL: (b: Blob) => {
        captured.blob = b;
        return 'blob:x';
      },
      revokeObjectURL: () => undefined,
    }),
  );
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);
  return captured;
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('columns', () => {
  it('reads nested values through a dotted key (render, sort, search, export)', async () => {
    const csv = captureCsv();
    const columns: Column<Book>[] = [
      { key: 'title', header: 'Title' },
      { key: 'author.name', header: 'Author', sortable: true },
    ];
    const { container } = renderTable({
      records: books,
      columns: columns as Column<DataRecord>[],
      config: { export: { csv: true } },
    });
    expect(columnTexts(container, 1)).toEqual(['Herbert', 'Austen', 'Joyce']);

    fireEvent.click(screen.getByText('Author', { selector: 'th' }));
    expect(columnTexts(container, 1)).toEqual(['Austen', 'Herbert', 'Joyce']);

    fireEvent.change(screen.getByPlaceholderText('Search in records...'), {
      target: { value: 'joy' },
    });
    expect(columnTexts(container, 0)).toEqual(['Ulysses']);

    fireEvent.click(screen.getByTitle('Export to CSV'));
    expect(await csv.blob!.text()).toBe('"Title","Author"\r\n"Ulysses","Joyce"\r\n');
  });

  it('renders JSX headers and exports exportHeader / key for them', async () => {
    const csv = captureCsv();
    const { container } = renderTable({
      records: books,
      columns: [
        { key: 'title', header: <em>Title</em>, exportHeader: 'Book title' },
        { key: 'price', header: <strong>Price</strong> },
      ],
      config: { export: { csv: true } },
    });
    expect(container.querySelector('thead em')).toHaveTextContent('Title');
    fireEvent.click(screen.getByTitle('Export to CSV'));
    expect((await csv.blob!.text()).split('\r\n')[0]).toBe('"Book title","price"');
  });

  it('sortValue drives the sort of computed columns', () => {
    const { container } = renderTable({
      records: books,
      columns: [
        { key: 'title', header: 'Title' },
        {
          key: 'priceLabel',
          header: 'Price',
          sortable: true,
          cell: (r) => `$${String(r.price)}`,
          sortValue: (r) => (r as Book).price,
        },
      ],
    });
    fireEvent.click(screen.getByText('Price', { selector: 'th' }));
    expect(columnTexts(container, 1)).toEqual(['$9', '$12', '$30']);
  });

  it('searchValue and searchable control what the search matches', () => {
    const { container } = renderTable({
      records: books,
      columns: [
        { key: 'title', header: 'Title', searchValue: (r) => `${String(r.title)} classic` },
        { key: 'secret', header: 'Code', searchable: false },
      ],
    });
    const search = screen.getByPlaceholderText('Search in records...');
    fireEvent.change(search, { target: { value: 'classic' } });
    expect(bodyRows(container)).toHaveLength(3);
    fireEvent.change(search, { target: { value: 'zebra' } });
    expect(bodyRows(container)[0]).toHaveClass('asrt-table__row--message');
  });

  it('exportable: false leaves a column out of the export', async () => {
    const csv = captureCsv();
    renderTable({
      records: books.slice(0, 1),
      columns: [
        { key: 'title', header: 'Title' },
        {
          key: 'actions',
          header: 'Actions',
          cell: () => <button type="button">Edit</button>,
          exportable: false,
        },
      ],
      config: { export: { csv: true } },
    });
    fireEvent.click(screen.getByTitle('Export to CSV'));
    expect(await csv.blob!.text()).toBe('"Title"\r\n"Dune"\r\n');
  });

  it('exportValue receives the index in the records prop, not the sorted position', () => {
    captureCsv();
    const exportValue = vi.fn(() => 'x');
    renderTable({
      records: books,
      columns: [{ key: 'title', header: 'Title', exportValue }],
      defaultSort: { column: 'title', order: 'desc' },
      config: { export: { csv: true } },
    });
    fireEvent.click(screen.getByTitle('Export to CSV'));
    expect(exportValue.mock.calls.map((call: unknown[]) => call[1])).toEqual([2, 1, 0]);
  });

  it('hidden columns are not rendered, searched or exported but can be sorted on', async () => {
    const csv = captureCsv();
    const { container } = renderTable({
      records: books,
      columns: [
        { key: 'title', header: 'Title' },
        { key: 'secret', header: 'Secret', hidden: true },
      ],
      defaultSort: { column: 'secret', order: 'asc' },
      config: { export: { csv: true } },
    });
    expect(headers(container)).toEqual(['Title']);
    expect(columnTexts(container, 0)).toEqual(['Ulysses', 'Emma', 'Dune']);
    fireEvent.change(screen.getByPlaceholderText('Search in records...'), {
      target: { value: 'zebra' },
    });
    expect(bodyRows(container)[0]).toHaveClass('asrt-table__row--message');
    fireEvent.change(screen.getByPlaceholderText('Search in records...'), {
      target: { value: '' },
    });
    fireEvent.click(screen.getByTitle('Export to CSV'));
    expect((await csv.blob!.text()).split('\r\n')[0]).toBe('"Title"');
  });
});

describe('rowKey', () => {
  let warn: MockInstance<typeof console.warn>;
  beforeEach(() => {
    resetWarnings();
    warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  });

  const cols: Column[] = [{ key: 'title', header: 'Title' }];

  it('accepts a property name or a function', () => {
    const rowKey = vi.fn((r: DataRecord) => String(r.title));
    renderTable({ records: books, columns: cols, rowKey });
    expect(rowKey).toHaveBeenCalledWith(books[0], 0);
    renderTable({ records: books, columns: cols, rowKey: 'title' });
    expect(warn).not.toHaveBeenCalled();
  });

  it('warns about missing and duplicate keys but still renders every row', () => {
    const rows = [{ title: 'a' }, { title: 'b' }];
    const { container } = renderTable({ records: rows, columns: cols });
    expect(bodyRows(container)).toHaveLength(2);
    expect(String(warn.mock.calls[0]![0])).toContain('no `id` value');

    const dupes = [
      { id: 1, title: 'a' },
      { id: 1, title: 'b' },
    ];
    const b = renderTable({ records: dupes, columns: cols });
    expect(columnTexts(b.container, 0)).toEqual(['a', 'b']);
    expect(warn.mock.calls.map((call) => String(call[0])).join('\n')).toContain(
      'Duplicate row key "1"',
    );
  });
});

describe('clickable rows', () => {
  it('are focusable and activate with Enter/Space, but not from inner controls', () => {
    const onRowClick = vi.fn();
    const { container } = renderTable({
      records: books,
      columns: [
        { key: 'title', header: 'Title' },
        { key: 'edit', header: '', cell: () => <button type="button">Edit</button> },
      ],
      onRowClick,
    });
    const row = bodyRows(container)[1]!;
    expect(row).toHaveAttribute('tabindex', '0');
    fireEvent.keyDown(row, { key: 'Enter' });
    fireEvent.keyDown(row, { key: ' ' });
    expect(onRowClick).toHaveBeenCalledTimes(2);
    expect(onRowClick).toHaveBeenLastCalledWith(
      expect.objectContaining({ type: 'keydown' }),
      books[1],
      1,
    );

    fireEvent.keyDown(row.querySelector('button')!, { key: 'Enter' });
    expect(onRowClick).toHaveBeenCalledTimes(2);
  });

  it('are not focusable without onRowClick', () => {
    const { container } = renderTable({ records: books, columns: [{ key: 'title', header: 'T' }] });
    expect(bodyRows(container)[0]).not.toHaveAttribute('tabindex');
  });
});

describe('language', () => {
  it('info and lengthMenu accept functions; All and aria labels are localizable', () => {
    const { container } = renderTable({
      config: {
        language: {
          info: ({ start, end, total }) => (
            <b>{`${String(start)}-${String(end)} / ${String(total)}`}</b>
          ),
          lengthMenu: (select) => <label>Lignes {select}</label>,
          all: 'Tout',
          aria: { pageInput: 'Seite _PAGE_', pagination: 'Seiten' },
        },
      },
    });
    expect(container.querySelector('.asrt-info b')).toHaveTextContent('1-10 / 25');
    expect(container.querySelector('.asrt-length-menu label select')).not.toBeNull();
    expect(Array.from(container.querySelectorAll('option')).at(-1)).toHaveTextContent('Tout');
    expect(container.querySelector('.asrt-pagination__input')).toHaveAttribute(
      'aria-label',
      'Seite 1',
    );
    expect(container.querySelector('nav')).toHaveAttribute('aria-label', 'Seiten');
  });

  it('showAllOption: false removes the All option', () => {
    const { container } = renderTable({ config: { showAllOption: false } });
    expect(Array.from(container.querySelectorAll('option')).map((o) => o.textContent)).toEqual([
      '10',
      '25',
      '50',
      '75',
      '100',
    ]);
  });
});

describe('toolbarActions', () => {
  it('renders in the toolbar even when every other control is hidden', () => {
    const { container } = renderTable({
      config: { lengthMenu: false, showSearch: false },
      toolbarActions: <button type="button">Add</button>,
    });
    expect(container.querySelector('.asrt-toolbar .asrt-export')).toHaveTextContent('Add');
  });
});
