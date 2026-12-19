import { afterEach, describe, expect, it, vi } from 'vitest';
import { printTable } from './print';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('printTable', () => {
  it('writes an escaped title and the HTML, then prints and closes', () => {
    const write = vi.fn();
    const close = vi.fn();
    const print = vi.fn();
    const winClose = vi.fn();
    const fake = { document: { write, close }, print, close: winClose };
    const open = vi.spyOn(window, 'open').mockReturnValue(fake as unknown as Window);

    printTable('<My> & table', '<table><tr><td>x</td></tr></table>');

    expect(open).toHaveBeenCalledWith('', '_blank');
    const written = write.mock.calls.map((c) => String(c[0])).join('');
    expect(written).toContain('<title>&lt;My&gt; &amp; table</title>');
    expect(written).toContain('<h1>&lt;My&gt; &amp; table</h1>');
    expect(written).toContain('<style>');
    expect(written).toContain('<table><tr><td>x</td></tr></table>');
    expect(print).toHaveBeenCalledTimes(1);
    expect(winClose).toHaveBeenCalledTimes(1);
    expect(print.mock.invocationCallOrder[0]).toBeLessThan(winClose.mock.invocationCallOrder[0]!);
  });

  it('does nothing when the popup is blocked', () => {
    vi.spyOn(window, 'open').mockReturnValue(null);
    expect(() => {
      printTable('t', '<table></table>');
    }).not.toThrow();
  });
});
