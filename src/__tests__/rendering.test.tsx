import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { renderTable, records, columns, bodyRows, columnTexts, infoText } from './fixtures';
import ReactDatatable, { type DataRecord, type ReactDatatableProps } from '../index';

describe('rendering', () => {
  it('renders column headers in order', () => {
    const { container } = renderTable();
    const ths = Array.from(container.querySelectorAll('thead th')).map((t) => t.textContent);
    expect(ths).toEqual(['Name', 'Address', 'Postcode', 'Rating']);
  });

  it('renders 10 rows by default in original order (no default sort)', () => {
    const { container } = renderTable();
    expect(bodyRows(container)).toHaveLength(10);
    expect(columnTexts(container, 0)).toEqual(records.slice(0, 10).map((r) => r.name));
  });

  it('shows the info text', () => {
    const { container } = renderTable();
    expect(infoText(container)).toBe('Showing 1 to 10 of 25 entries');
  });

  it('uses the default table className', () => {
    const { container } = renderTable();
    expect(container.querySelector('table')!.className).toBe(
      'asrt-table asrt-table--bordered asrt-table--striped asrt-table--hover',
    );
  });

  // 2.0: `className` goes on the root container (it used to go on the <table>).
  it('applies a custom className to the root', () => {
    const { container } = renderTable({ className: 'my-table' });
    expect(container.firstElementChild).toHaveClass('asrt', 'my-table');
    expect(container.querySelector('table')!.className).toBe(
      'asrt-table asrt-table--bordered asrt-table--striped asrt-table--hover',
    );
  });

  // 2.0: the default id comes from useId(), so two tables never share ids.
  it('derives ids from a unique default id', () => {
    const { container } = render(
      <>
        <ReactDatatable columns={columns} records={records} />
        <ReactDatatable columns={columns} records={records} />
      </>,
    );
    const [first, second] = Array.from(container.querySelectorAll('table'));
    expect(first!.id).not.toBe('');
    expect(first!.id).not.toBe(second!.id);
    const byId = (suffix: string) =>
      container.ownerDocument.getElementById(`${first!.id}${suffix}`);
    expect(byId('-container')).toHaveClass('asrt');
    expect(byId('-table-head')).toHaveClass('asrt-toolbar');
    expect(byId('-table-body')).toHaveClass('asrt__scroller');
    expect(byId('-table-foot')).toHaveClass('asrt-footer');
  });

  it('derives ids from a custom id', () => {
    const { container } = renderTable({ id: 'foo' });
    expect(container.querySelector('table#foo')).not.toBeNull();
    expect(container.querySelector('#foo-container')).not.toBeNull();
    expect(container.querySelector('#foo-table-head')).not.toBeNull();
    expect(container.querySelector('#foo-table-body')).not.toBeNull();
    expect(container.querySelector('#foo-table-foot')).not.toBeNull();
  });

  it('shows loading text spanning all columns', () => {
    const { container } = renderTable({ loading: true });
    expect(screen.getByText('Loading...')).toHaveClass('asrt-spinner__text');
    const td = container.querySelector('td.asrt-table__cell--loading')!;
    expect(td.getAttribute('colspan')).toBe('4');
    expect(bodyRows(container)).toHaveLength(1);
  });

  it('shows no_data_text when records are empty', () => {
    const { container } = renderTable({ records: [] });
    expect(screen.getByText('No rows found')).toBeInTheDocument();
    expect(bodyRows(container)).toHaveLength(1);
    expect(infoText(container)).toBe('Showing 0 to 0 of 0 entries');
  });

  it('calls cell renderer with record and original records index', () => {
    const cell = vi.fn((r: DataRecord, i: number) => <b>{`${String(r.name)}#${String(i)}`}</b>);
    const cols = [{ key: 'name', text: 'Name', sortable: true, cell }, ...columns.slice(1)];
    const { container } = renderTable({ columns: cols });
    expect(columnTexts(container, 0)[0]).toBe('alpha#0');
    // sort desc by name -> first row is "yankee", original index 24
    fireEvent.click(screen.getByText('Name'));
    fireEvent.click(screen.getByText('Name'));
    expect(columnTexts(container, 0)[0]).toBe('yankee#24');
    expect(cell).toHaveBeenCalledWith(records[24], 24);
  });

  it('onRowClicked receives (event, record, original index)', () => {
    const onRowClicked = vi.fn<NonNullable<ReactDatatableProps['onRowClicked']>>();
    const { container } = renderTable({ onRowClicked });
    fireEvent.click(bodyRows(container)[2]!);
    expect(onRowClicked).toHaveBeenCalledTimes(1);
    const [evt, rec, idx] = onRowClicked.mock.calls[0]!;
    expect(evt).toHaveProperty('type', 'click');
    expect(rec).toBe(records[2]);
    expect(idx).toBe(2);
  });

  it('applies tHeadClassName to thead (empty by default)', () => {
    const a = renderTable();
    expect(a.container.querySelector('thead')!.className).toBe('asrt-table__head');
    a.unmount();
    const b = renderTable({ tHeadClassName: 'head-x' });
    expect(b.container.querySelector('thead')!.className).toBe('asrt-table__head head-x');
  });

  it('TrOnlyClassName goes on th only; className goes on td only', () => {
    const cols = [{ key: 'name', text: 'Name', className: 'td-cls', TrOnlyClassName: 'th-cls' }];
    const { container } = renderTable({ columns: cols });
    const th = container.querySelector('thead th')!;
    expect(th).toHaveClass('th-cls');
    expect(th).not.toHaveClass('td-cls');
    const td = container.querySelector('tbody td')!;
    expect(td).toHaveClass('td-cls');
    expect(td).not.toHaveClass('th-cls');
  });

  it('header cells get an --align-<align> modifier only when align is set', () => {
    const cols = [
      { key: 'name', text: 'Name', align: 'center' },
      { key: 'address', text: 'Address' },
    ];
    const { container } = renderTable({ columns: cols });
    const ths = container.querySelectorAll('thead th');
    expect(ths[0]!.className).toBe('asrt-table__header-cell asrt-table__header-cell--align-center');
    expect(ths[1]!.className).toBe('asrt-table__header-cell');
  });

  it('an empty id renders no derived ids', () => {
    const { container } = renderTable({ id: '' });
    expect(container.querySelector('.asrt')!.id).toBe('');
    expect(container.querySelector('.asrt__scroller')!.id).toBe('');
    expect(container.querySelector('table')!.id).toBe('');
  });
});
