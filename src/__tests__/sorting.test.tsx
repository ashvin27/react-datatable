import { describe, it, expect, vi } from 'vitest';
import { screen, fireEvent } from '@testing-library/react';
import { renderTable, records, columnTexts } from './fixtures';
import type { DataRecord } from '../index';

const th = (text: string) => screen.getByText(text, { selector: 'th' });

describe('sorting', () => {
  it('marks sortable headers with the --sortable modifier only', () => {
    renderTable();
    expect(th('Name')).toHaveClass('asrt-table__header-cell--sortable');
    expect(th('Postcode')).toHaveClass('asrt-table__header-cell--sortable');
    expect(th('Address')).not.toHaveClass('asrt-table__header-cell--sortable');
    expect(th('Name')).not.toHaveClass('asrt-table__header-cell--sorted-asc');
    expect(th('Name')).not.toHaveClass('asrt-table__header-cell--sorted-desc');
  });

  it('first click sorts asc, second desc, third asc again', () => {
    const { container } = renderTable();
    fireEvent.click(th('Name'));
    expect(th('Name')).toHaveClass(
      'asrt-table__header-cell--sortable',
      'asrt-table__header-cell--sorted-asc',
    );
    expect(th('Name').className).toBe(
      'asrt-table__header-cell asrt-table__header-cell--sortable asrt-table__header-cell--sorted-asc',
    );
    expect(columnTexts(container, 0).slice(0, 3)).toEqual(['alpha', 'Bravo', 'charlie']);

    fireEvent.click(th('Name'));
    expect(th('Name')).toHaveClass('asrt-table__header-cell--sorted-desc');
    expect(th('Name')).not.toHaveClass('asrt-table__header-cell--sorted-asc');
    expect(columnTexts(container, 0).slice(0, 3)).toEqual(['yankee', 'Xray', 'whiskey']);

    fireEvent.click(th('Name'));
    expect(th('Name')).toHaveClass('asrt-table__header-cell--sorted-asc');
  });

  it('sorts strings case-insensitively', () => {
    const recs = [
      { id: 1, name: 'beta' },
      { id: 2, name: 'Alpha' },
      { id: 3, name: 'alpha2' },
      { id: 4, name: 'Charlie' },
    ];
    const { container } = renderTable({
      records: recs,
      columns: [{ key: 'name', text: 'Name', sortable: true }],
    });
    fireEvent.click(th('Name'));
    expect(columnTexts(container, 0)).toEqual(['Alpha', 'alpha2', 'beta', 'Charlie']);
  });

  it('sorts numeric strings numerically', () => {
    const { container } = renderTable();
    fireEvent.click(th('Postcode'));
    expect(columnTexts(container, 2)).toEqual(['1', '2', '3', '4', '5', '6', '7', '8', '9', '10']);
    fireEvent.click(th('Postcode'));
    expect(columnTexts(container, 2)).toEqual([
      '1000',
      '300',
      '100',
      '99',
      '60',
      '42',
      '25',
      '20',
      '17',
      '16',
    ]);
  });

  it('sorts numbers; rating 0 sorts first ascending', () => {
    const { container } = renderTable();
    fireEvent.click(th('Rating'));
    expect(columnTexts(container, 0)[0]).toBe('echo');
  });

  it('moving sort to another column removes classes from the previous one', () => {
    renderTable();
    fireEvent.click(th('Name'));
    fireEvent.click(th('Postcode'));
    expect(th('Postcode')).toHaveClass('asrt-table__header-cell--sorted-asc');
    expect(th('Name')).not.toHaveClass('asrt-table__header-cell--sorted-asc');
  });

  it('clicking a non-sortable header is a no-op', () => {
    const onChange = vi.fn();
    const { container } = renderTable({ onChange });
    const before = columnTexts(container, 0);
    fireEvent.click(th('Address'));
    expect(columnTexts(container, 0)).toEqual(before);
    expect(th('Address').className).toBe('asrt-table__header-cell');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('uses onSort when provided (called with column, records, order)', () => {
    const onSort = vi.fn((_c: string, recs: DataRecord[], _o: string) => [...recs].reverse());
    const { container } = renderTable({ onSort });
    // no default sort: onSort is not called until a column is sorted
    expect(onSort).not.toHaveBeenCalled();
    expect(columnTexts(container, 0)[0]).toBe('alpha');
    fireEvent.click(th('Name'));
    expect(onSort).toHaveBeenLastCalledWith('name', records, 'asc');
    expect(columnTexts(container, 0)[0]).toBe('yankee');
    fireEvent.click(th('Name'));
    expect(onSort).toHaveBeenLastCalledWith('name', records, 'desc');
  });

  it('onSort is not called when config.sort is false', () => {
    const onSort = vi.fn((_c: string, r: DataRecord[]) => r);
    renderTable({ onSort, config: { sort: false } });
    expect(onSort).not.toHaveBeenCalled();
  });

  it('honours initial config.sort', () => {
    const { container } = renderTable({ config: { sort: { column: 'postcode', order: 'desc' } } });
    expect(th('Postcode')).toHaveClass('asrt-table__header-cell--sorted-desc');
    expect(columnTexts(container, 2)[0]).toBe('1000');
    fireEvent.click(th('Postcode'));
    expect(th('Postcode')).toHaveClass('asrt-table__header-cell--sorted-asc');
    expect(columnTexts(container, 2)[0]).toBe('1');
  });

  it('config.sort false leaves records in original order', () => {
    const { container } = renderTable({ config: { sort: false } });
    expect(columnTexts(container, 0)[0]).toBe('alpha');
    fireEvent.click(th('Name'));
    expect(th('Name')).toHaveClass('asrt-table__header-cell--sorted-asc');
  });
});
