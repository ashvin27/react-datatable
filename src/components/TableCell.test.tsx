import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { TableCell } from './TableCell';
import { type Column, type DataRecord } from '../types';

function cellFor(record: DataRecord, column: Column = { key: 'v', text: 'V' }, rowIndex = 0) {
  const { container } = render(
    <table>
      <tbody>
        <tr>
          <TableCell column={column} record={record} rowIndex={rowIndex} />
        </tr>
      </tbody>
    </table>,
  );
  return container.querySelector('td')!;
}

describe('TableCell', () => {
  it('renders 0 and false', () => {
    expect(cellFor({ v: 0 }).textContent).toBe('0');
    expect(cellFor({ v: false }).textContent).toBe('false');
    expect(cellFor({ v: true }).textContent).toBe('true');
  });

  it('renders empty for null / undefined / empty string', () => {
    expect(cellFor({ v: null }).textContent).toBe('');
    expect(cellFor({}).textContent).toBe('');
    expect(cellFor({ v: '' }).textContent).toBe('');
  });

  it('renders strings and numbers', () => {
    expect(cellFor({ v: 'abc' }).textContent).toBe('abc');
    expect(cellFor({ v: 42 }).textContent).toBe('42');
  });

  it('uses the cell renderer with record and rowIndex', () => {
    const cell = vi.fn((r: DataRecord, i: number) => <b>{`${String(r.v)}#${String(i)}`}</b>);
    const record = { v: 'x' };
    const td = cellFor(record, { key: 'v', text: 'V', cell }, 7);
    expect(td.textContent).toBe('x#7');
    expect(td.querySelector('b')).not.toBeNull();
    expect(cell).toHaveBeenCalledWith(record, 7);
  });

  it('applies column.className', () => {
    expect(cellFor({ v: 1 }, { key: 'v', text: 'V', className: 'td-x' })).toHaveClass('td-x');
  });
});
