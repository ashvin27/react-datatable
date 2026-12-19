import { describe, it, expect } from 'vitest';
import { fireEvent } from '@testing-library/react';
import { renderTable, bodyRows, infoText, makeRecords } from './fixtures';

const select = (c: HTMLElement) => c.querySelector<HTMLSelectElement>('.asrt-page-length select')!;
const options = (c: HTMLElement) =>
  Array.from(select(c).options).map((o) => ({ text: o.textContent, value: o.value }));

describe('page size / length menu', () => {
  it('renders the length menu text around the select', () => {
    const { container } = renderTable();
    const spans = container.querySelectorAll('.asrt-page-length .input-group-text');
    expect(spans[0]!.textContent).toBe('Show ');
    expect(spans[1]!.textContent).toBe(' records per page');
  });

  it('renders default length_menu options plus All (= records.length)', () => {
    const { container } = renderTable();
    expect(options(container)).toEqual([
      { text: '10', value: '10' },
      { text: '25', value: '25' },
      { text: '50', value: '50' },
      { text: '75', value: '75' },
      { text: '100', value: '100' },
      { text: 'All', value: '25' },
    ]);
    expect(select(container).value).toBe('10');
  });

  it('uses custom config.length_menu', () => {
    const { container } = renderTable({ config: { length_menu: [5, 20] } });
    expect(options(container).map((o) => o.text)).toEqual(['5', '20', 'All']);
  });

  it('changing the size changes rendered rows and info', () => {
    const { container } = renderTable();
    fireEvent.change(select(container), { target: { value: '25' } });
    expect(bodyRows(container)).toHaveLength(25);
    expect(infoText(container)).toBe('Showing 1 to 25 of 25 entries');
    expect(container.querySelector('.asrt-pagination input')).toHaveValue('1');
  });

  it('smaller custom size paginates accordingly', () => {
    const { container } = renderTable({ config: { length_menu: [5, 20] } });
    fireEvent.change(select(container), { target: { value: '5' } });
    expect(bodyRows(container)).toHaveLength(5);
    expect(infoText(container)).toBe('Showing 1 to 5 of 25 entries');
  });

  it('"All" shows every record', () => {
    const records = makeRecords(120);
    const { container } = renderTable({ records });
    const all = Array.from(select(container).options).find((o) => o.textContent === 'All')!;
    expect(all.value).toBe('120');
    fireEvent.change(select(container), { target: { value: all.value } });
    expect(bodyRows(container)).toHaveLength(120);
    expect(infoText(container)).toBe('Showing 1 to 120 of 120 entries');
  });

  it('config.page_size sets initial rows', () => {
    const { container } = renderTable({ config: { page_size: 5 } });
    expect(bodyRows(container)).toHaveLength(5);
    expect(infoText(container)).toBe('Showing 1 to 5 of 25 entries');
  });

  it('the select reflects config.page_size and later changes', () => {
    const { container } = renderTable({ config: { page_size: 50 } });
    expect(select(container).value).toBe('50');
    expect(bodyRows(container)).toHaveLength(25);
    fireEvent.change(select(container), { target: { value: '10' } });
    expect(select(container).value).toBe('10');
  });

  it('no select when language.length_menu lacks _MENU_', () => {
    const { container } = renderTable({
      config: {
        language: {
          length_menu: 'Rows per page',
          filter: 'Search in records...',
          info: 'Showing _START_ to _END_ of _TOTAL_ entries',
          pagination: { first: 'First', previous: 'Previous', next: 'Next', last: 'Last' },
          no_data_text: 'No rows found',
          loading_text: 'Loading...',
        },
      },
    });
    expect(select(container)).toBeNull();
    expect(container.querySelector('.asrt-page-length .input-group-text')!.textContent).toBe(
      'Rows per page',
    );
  });
});
