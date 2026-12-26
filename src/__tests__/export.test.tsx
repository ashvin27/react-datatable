import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { screen, fireEvent } from '@testing-library/react';
import { renderTable } from './fixtures';
import type { DataRecord } from '../index';

const small = [
  { id: 1, name: 'beta', address: 'Say "hi"', postcode: '10', rating: 0 },
  { id: 2, name: 'Alpha', address: 'Road', postcode: '9', rating: 4 },
];
const cols = [
  { key: 'name', text: 'Name', sortable: true },
  { key: 'address', text: 'Address' },
  { key: 'postcode', text: 'Postcode' },
  { key: 'rating', text: 'Rating' },
];

let clickSpy: ReturnType<typeof vi.spyOn>;
let clicked: HTMLAnchorElement[];
beforeEach(() => {
  clicked = [];
  clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
    this: HTMLAnchorElement,
  ) {
    clicked.push(this);
  });
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('export buttons', () => {
  it('no buttons by default', () => {
    const { container } = renderTable();
    expect(container.querySelector('.asrt-export')!.children).toHaveLength(0);
  });

  it('renders buttons per config.button', () => {
    const { container } = renderTable({
      config: { button: { excel: true, csv: true, print: true } },
    });
    expect(screen.getByTitle('Export to Excel')).toHaveClass('asrt-export__button--excel');
    expect(screen.getByTitle('Export to CSV')).toHaveClass('asrt-export__button--csv');
    expect(screen.getByTitle('Print')).toHaveClass('asrt-export__button--print');
    expect(container.querySelector('.asrt-export')!.children).toHaveLength(3);
  });

  // 2.0: extraButtons no longer need `button.extra: true`; an explicit legacy `extra: false` still hides them.
  it('extraButtons render whenever given, unless the legacy button.extra is false', () => {
    const onClick = vi.fn();
    const extraButtons = [
      { className: 'btn x-btn', title: 'Extra', children: <span>Go</span>, onClick },
    ];
    const a = renderTable({ extraButtons, config: { button: { extra: false } } });
    expect(screen.queryByTitle('Extra')).toBeNull();
    a.unmount();
    renderTable({ extraButtons });
    const btn = screen.getByTitle('Extra');
    expect(btn.className).toBe('btn x-btn');
    expect(btn).toHaveTextContent('Go');
    fireEvent.click(btn);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onClick.mock.calls[0]![0]).toHaveProperty('type', 'click');
  });

  it('extraButtons default className, and no "Export to PDF" title', () => {
    const { container } = renderTable({ extraButtons: [{ onClick: vi.fn() }] });
    const btn = container.querySelector('.asrt-export button')!;
    expect(btn.className).toBe('asrt-export__button asrt-export__button--extra');
    expect(btn).not.toHaveAttribute('title');
  });
});

describe('CSV export', () => {
  it('creates a CSV Blob and clicks a hidden download link', async () => {
    let blob: Blob | undefined;
    const createObjectURL = vi.fn((b: Blob) => {
      blob = b;
      return 'blob:mock';
    });
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL }));
    renderTable({
      records: small,
      columns: cols,
      config: { button: { csv: true }, filename: 'report' },
    });
    fireEvent.click(screen.getByTitle('Export to CSV'));
    expect(createObjectURL).toHaveBeenCalledTimes(1);
    expect(clickSpy).toHaveBeenCalledTimes(1);
    const link = clicked[0]!;
    expect(link.getAttribute('href')).toBe('blob:mock');
    expect(link.getAttribute('download')).toBe('report.csv');
    expect(link.style.visibility).toBe('hidden');
    expect(link.isConnected).toBe(false);
    expect(blob!.type).toBe('text/csv;charset=utf-8;');
    const text = await blob!.text();
    expect(text).toBe(
      '"Name","Address","Postcode","Rating"\r\n' +
        '"beta","Say ""hi""","10","0"\r\n' +
        '"Alpha","Road","9","4"\r\n',
    );
  });

  it('exports in current sort order and honours filter', async () => {
    let blob: Blob | undefined;
    vi.stubGlobal(
      'URL',
      Object.assign(URL, {
        createObjectURL: (b: Blob) => {
          blob = b;
          return 'blob:x';
        },
      }),
    );
    renderTable({ records: small, columns: cols, config: { button: { csv: true } } });
    fireEvent.click(screen.getByText('Name', { selector: 'th' }));
    fireEvent.click(screen.getByTitle('Export to CSV'));
    expect((await blob!.text()).split('\r\n')[1]).toBe('"Alpha","Road","9","4"');
    fireEvent.change(screen.getByPlaceholderText('Search in records...'), {
      target: { value: 'beta' },
    });
    fireEvent.click(screen.getByTitle('Export to CSV'));
    expect((await blob!.text()).split('\r\n')).toEqual([
      '"Name","Address","Postcode","Rating"',
      '"beta","Say ""hi""","10","0"',
      '',
    ]);
    expect(clicked[0]!.getAttribute('download')).toBe('table.csv');
  });

  it('string-returning cell is exported stripped of HTML', async () => {
    let blob: Blob | undefined;
    vi.stubGlobal(
      'URL',
      Object.assign(URL, {
        createObjectURL: (b: Blob) => {
          blob = b;
          return 'blob:x';
        },
      }),
    );
    const c = [{ key: 'name', text: 'Name', cell: (r: DataRecord) => `<b>${String(r.name)}!</b>` }];
    renderTable({ records: small, columns: c, config: { button: { csv: true } } });
    fireEvent.click(screen.getByTitle('Export to CSV'));
    expect(await blob!.text()).toBe('"Name"\r\n"beta!"\r\n"Alpha!"\r\n');
  });
});

describe('Excel export', () => {
  it('downloads a UTF-8 Blob of escaped table HTML (no base64 data: URI)', async () => {
    let blob: Blob | undefined;
    vi.stubGlobal(
      'URL',
      Object.assign(URL, {
        createObjectURL: (b: Blob) => {
          blob = b;
          return 'blob:xls';
        },
      }),
    );
    const btoaSpy = vi.spyOn(window, 'btoa');
    renderTable({
      records: small,
      columns: cols,
      config: { button: { excel: true }, filename: 'r' },
    });
    fireEvent.click(screen.getByTitle('Export to Excel'));
    const link = clicked[0]!;
    expect(link.getAttribute('download')).toBe('r.xls');
    expect(link.getAttribute('href')).toBe('blob:xls');
    expect(btoaSpy).not.toHaveBeenCalled();
    expect(blob!.type).toBe('application/vnd.ms-excel');
    const html = await blob!.text();
    expect(html).toContain(
      '<table><thead><tr><th>Name</th><th>Address</th><th>Postcode</th><th>Rating</th></tr></thead><tbody>' +
        '<tr><td>beta</td><td>Say &quot;hi&quot;</td><td>10</td><td>0</td></tr>' +
        '<tr><td>Alpha</td><td>Road</td><td>9</td><td>4</td></tr></tbody></table>',
    );
  });
});

describe('print export', () => {
  it('writes table HTML to a new window then prints and closes', () => {
    const write = vi.fn<(html: string) => void>();
    const fake = { document: { write, close: vi.fn() }, print: vi.fn(), close: vi.fn() };
    const open = vi.spyOn(window, 'open').mockReturnValue(fake as unknown as Window);
    renderTable({
      records: small,
      columns: cols,
      config: { button: { print: true }, filename: 'doc' },
    });
    fireEvent.click(screen.getByTitle('Print'));
    expect(open).toHaveBeenCalledWith('', '_blank');
    const out = write.mock.calls.map((c) => c[0]).join('');
    expect(out).toContain('<title>doc</title>');
    expect(out).toContain('<h1>doc</h1>');
    expect(out).toContain('<td>Alpha</td>');
    expect(out).toContain('<td>Say &quot;hi&quot;</td>');
    expect(fake.document.close).toHaveBeenCalledTimes(1);
    expect(fake.print).toHaveBeenCalledTimes(1);
    expect(fake.close).toHaveBeenCalledTimes(1);
  });

  it('does not crash when window.open returns null', () => {
    vi.spyOn(window, 'open').mockReturnValue(null);
    renderTable({ config: { button: { print: true } } });
    expect(() => fireEvent.click(screen.getByTitle('Print'))).not.toThrow();
  });
});
