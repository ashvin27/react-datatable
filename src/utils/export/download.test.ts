import { afterEach, describe, expect, it, vi } from 'vitest';
import { downloadBlob } from './download';

afterEach(() => {
  vi.restoreAllMocks();
  delete (window.navigator as { msSaveBlob?: unknown }).msSaveBlob;
});

describe('downloadBlob', () => {
  it('clicks a hidden anchor, removes it and revokes the URL', () => {
    const create = vi.fn(() => 'blob:abc');
    const revoke = vi.fn();
    Object.assign(URL, { createObjectURL: create, revokeObjectURL: revoke });
    const clicked: HTMLAnchorElement[] = [];
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      clicked.push(this);
    });

    const blob = new Blob(['x'], { type: 'text/plain' });
    downloadBlob(blob, 'file.csv');

    expect(create).toHaveBeenCalledWith(blob);
    expect(clicked).toHaveLength(1);
    const link = clicked[0]!;
    expect(link.getAttribute('href')).toBe('blob:abc');
    expect(link.getAttribute('download')).toBe('file.csv');
    expect(link.style.visibility).toBe('hidden');
    expect(link.isConnected).toBe(false);
    expect(revoke).toHaveBeenCalledWith('blob:abc');
  });

  it('uses msSaveBlob when present', () => {
    const msSaveBlob = vi.fn(() => true);
    Object.assign(window.navigator, { msSaveBlob });
    const create = vi.fn(() => 'blob:abc');
    Object.assign(URL, { createObjectURL: create });

    const blob = new Blob(['x']);
    downloadBlob(blob, 'f.xls');

    expect(msSaveBlob).toHaveBeenCalledWith(blob, 'f.xls');
    expect(create).not.toHaveBeenCalled();
  });
});
