import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { TableHead } from './TableHead';
import { normalizeColumns } from '../config/normalizeProps';
import type { DataRecord } from '../types';

const columns = normalizeColumns<DataRecord>([
  { key: 'name', header: 'Name', sortable: true, headerClassName: 'th-x' },
  { key: 'address', header: 'Address' },
  { key: 'postcode', header: 'Postcode', sortable: true, align: 'center' },
]);

function renderHead(props: Partial<Parameters<typeof TableHead>[0]> = {}) {
  const onSort = vi.fn();
  render(
    <table>
      <TableHead
        columns={columns}
        sort={{ column: 'name', order: 'asc' }}
        onSort={onSort}
        {...props}
      />
    </table>,
  );
  return { onSort, th: (text: string) => screen.getByText(text, { selector: 'th' }) };
}

describe('TableHead', () => {
  it('builds clean class lists', () => {
    const { th } = renderHead();
    expect(th('Name').className).toBe(
      'asrt-table__header-cell asrt-table__header-cell--sortable asrt-table__header-cell--sorted-asc th-x',
    );
    expect(th('Address').className).toBe('asrt-table__header-cell');
    expect(th('Postcode').className).toBe(
      'asrt-table__header-cell asrt-table__header-cell--sortable asrt-table__header-cell--align-center',
    );
  });

  it('sets aria-sort only on the sorted column', () => {
    const { th } = renderHead({ sort: { column: 'postcode', order: 'desc' } });
    expect(th('Postcode')).toHaveAttribute('aria-sort', 'descending');
    expect(th('Postcode')).toHaveClass('asrt-table__header-cell--sorted-desc');
    expect(th('Name')).not.toHaveAttribute('aria-sort');
    expect(th('Address')).not.toHaveAttribute('aria-sort');
  });

  it('aria-sort ascending', () => {
    const { th } = renderHead();
    expect(th('Name')).toHaveAttribute('aria-sort', 'ascending');
  });

  it('applies thead className (empty by default)', () => {
    const { container } = render(
      <table>
        <TableHead columns={columns} sort={false} onSort={vi.fn()} />
      </table>,
    );
    expect(container.querySelector('thead')!.className).toBe('asrt-table__head');
  });

  it('clicking a sortable header calls onSort; non-sortable does nothing', () => {
    const { th, onSort } = renderHead();
    fireEvent.click(th('Name'));
    expect(onSort).toHaveBeenCalledWith(columns[0]);
    fireEvent.click(th('Address'));
    expect(onSort).toHaveBeenCalledTimes(1);
  });

  it('Enter and Space sort sortable headers via keyboard', () => {
    const { th, onSort } = renderHead();
    expect(th('Postcode')).toHaveAttribute('tabindex', '0');
    expect(th('Address')).not.toHaveAttribute('tabindex');
    fireEvent.keyDown(th('Postcode'), { key: 'Enter' });
    fireEvent.keyDown(th('Postcode'), { key: ' ' });
    fireEvent.keyDown(th('Postcode'), { key: 'a' });
    expect(onSort).toHaveBeenCalledTimes(2);
    expect(onSort).toHaveBeenLastCalledWith(columns[2]);
  });

  it('renders a JSX header and applies minWidth', () => {
    const { container } = render(
      <table>
        <TableHead
          columns={normalizeColumns([
            { key: 'a', header: <em>Amount</em>, minWidth: 120, width: '30%' },
          ])}
          sort={false}
          onSort={vi.fn()}
        />
      </table>,
    );
    const th = container.querySelector('th')!;
    expect(th.querySelector('em')).toHaveTextContent('Amount');
    expect(th).toHaveStyle({ minWidth: '120px', width: '30%' });
  });
});
