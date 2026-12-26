import { describe, it, expect, vi } from 'vitest';
import { screen, fireEvent } from '@testing-library/react';
import { renderTable, records, columnTexts, infoText, bodyRows } from './fixtures';
import type { DataRecord, TableChangeEvent } from '../index';

const pageRecs = records.slice(0, 3).reverse(); // charlie, Bravo, alpha

describe('dynamic mode', () => {
  it('renders records as-is (no slicing, no sorting)', () => {
    const { container } = renderTable({ dynamic: true, records: pageRecs, total_record: 100 });
    expect(columnTexts(container, 0)).toEqual(['charlie', 'Bravo', 'alpha']);
  });

  it('renders more than page_size records if given', () => {
    const { container } = renderTable({ dynamic: true, records, total_record: 25 });
    expect(bodyRows(container)).toHaveLength(25);
  });

  it('total_record drives info and page count', () => {
    const { container } = renderTable({ dynamic: true, records: pageRecs, total_record: 100 });
    expect(infoText(container)).toBe('Showing 1 to 10 of 100 entries');
    fireEvent.click(screen.getByText('Last'));
    expect(infoText(container)).toBe('Showing 91 to 100 of 100 entries');
    expect(container.querySelector('.asrt-pagination input')).toHaveValue('10');
  });

  it('total_record defaults to 0', () => {
    const { container } = renderTable({ dynamic: true, records: pageRecs });
    expect(infoText(container)).toBe('Showing 0 to 0 of 0 entries');
    expect(columnTexts(container, 0)).toHaveLength(3);
  });

  it('advance pagination uses total_record pages', () => {
    const { container } = renderTable({
      dynamic: true,
      records: pageRecs,
      total_record: 50,
      config: { pagination: 'advance' },
    });
    const labels = Array.from(container.querySelectorAll('.asrt-pagination li')).map(
      (l) => l.textContent,
    );
    expect(labels).toEqual(['Previous', '1', '2', '3', '4', '5', 'Next']);
  });

  it('"All" option value is total_record', () => {
    const { container } = renderTable({ dynamic: true, records: pageRecs, total_record: 100 });
    const opts = Array.from(container.querySelectorAll<HTMLOptionElement>('select option'));
    expect(opts[opts.length - 1]!.value).toBe('100');
  });

  it('sort click does not reorder records but updates header class', () => {
    const { container } = renderTable({ dynamic: true, records: pageRecs, total_record: 100 });
    fireEvent.click(screen.getByText('Name', { selector: 'th' }));
    expect(screen.getByText('Name', { selector: 'th' })).toHaveClass(
      'asrt-table__header-cell--sorted-asc',
    );
    expect(columnTexts(container, 0)).toEqual(['charlie', 'Bravo', 'alpha']);
  });

  it('filter does not filter records locally', () => {
    const { container } = renderTable({ dynamic: true, records: pageRecs, total_record: 100 });
    fireEvent.change(screen.getByPlaceholderText('Search in records...'), {
      target: { value: 'zzz' },
    });
    expect(columnTexts(container, 0)).toHaveLength(3);
  });

  it('onSort is ignored in dynamic mode', () => {
    const onSort = vi.fn((_c: string, r: DataRecord[]) => r);
    renderTable({ dynamic: true, records: pageRecs, total_record: 100, onSort });
    fireEvent.click(screen.getByText('Name', { selector: 'th' }));
    expect(onSort).not.toHaveBeenCalled();
  });

  describe('onChange', () => {
    const setup = () => {
      const onChange = vi.fn<(data: TableChangeEvent) => void>();
      const utils = renderTable({ dynamic: true, records: pageRecs, total_record: 100, onChange });
      return { onChange, ...utils };
    };
    const keys = ['filter_value', 'page_number', 'page_size', 'sort_order'];

    it('is not called on mount', () => {
      const { onChange } = setup();
      expect(onChange).not.toHaveBeenCalled();
    });

    it('fires on page change', () => {
      const { onChange } = setup();
      fireEvent.click(screen.getByText('Next'));
      expect(onChange).toHaveBeenCalledTimes(1);
      expect(Object.keys(onChange.mock.calls[0]![0]).sort()).toEqual([...keys].sort());
    });

    it('fires on sort', () => {
      const { onChange } = setup();
      fireEvent.click(screen.getByText('Name', { selector: 'th' }));
      expect(onChange).toHaveBeenCalledTimes(1);
    });

    it('fires on filter', () => {
      const { onChange } = setup();
      fireEvent.change(screen.getByPlaceholderText('Search in records...'), {
        target: { value: 'a' },
      });
      expect(onChange).toHaveBeenCalledTimes(1);
    });

    it('fires on page size change', () => {
      const { onChange, container } = setup();
      fireEvent.change(container.querySelector('select')!, { target: { value: '25' } });
      expect(onChange).toHaveBeenCalledTimes(1);
    });

    it('payload reflects the new state after the action', () => {
      const { onChange, container } = setup();
      fireEvent.click(screen.getByText('Next'));
      expect(onChange).toHaveBeenLastCalledWith({
        filter_value: '',
        page_number: 2,
        page_size: 10,
        sort_order: false,
      });
      fireEvent.click(screen.getByText('Name', { selector: 'th' }));
      expect(onChange).toHaveBeenLastCalledWith(
        expect.objectContaining({ page_number: 2, sort_order: { column: 'name', order: 'asc' } }),
      );
      fireEvent.change(container.querySelector('select')!, { target: { value: '50' } });
      expect(onChange).toHaveBeenLastCalledWith(
        expect.objectContaining({ page_number: 1, page_size: 50 }),
      );
    });
  });
});
