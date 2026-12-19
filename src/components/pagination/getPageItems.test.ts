import { describe, expect, it } from 'vitest';
import { getPageItems, type PageItem } from './getPageItems';

/** Compact form: numbers for pages, '…s' / '…e' for ellipses. */
function layout(items: PageItem[]): (number | string)[] {
  return items.map((i) => (i.type === 'page' ? i.page : i.position === 'start' ? '…s' : '…e'));
}

const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

describe('getPageItems', () => {
  it('returns nothing for 0 pages', () => {
    expect(getPageItems(1, 0)).toEqual([]);
  });

  it('size 1: a single page', () => {
    for (const page of [1, 4, 5, 10, 16, 17, 20]) {
      expect(layout(getPageItems(page, 1))).toEqual([1]);
    }
  });

  it('size 9: all pages, no ellipsis', () => {
    for (const page of [1, 4, 5, 10, 16, 17, 20]) {
      expect(layout(getPageItems(page, 9))).toEqual(range(1, 9));
    }
  });

  it('size 10', () => {
    expect(layout(getPageItems(1, 10))).toEqual([1, 2, 3, 4, 5, 6, 7, '…e', 10]);
    expect(layout(getPageItems(4, 10))).toEqual([1, 2, 3, 4, 5, 6, 7, '…e', 10]);
    expect(layout(getPageItems(5, 10))).toEqual([1, '…s', 3, 4, 5, 6, 7, '…e', 10]);
    expect(layout(getPageItems(10, 10))).toEqual([1, '…s', 4, 5, 6, 7, 8, 9, 10]);
    for (const page of [16, 17, 20]) {
      expect(layout(getPageItems(page, 10))).toEqual([1, '…s', 4, 5, 6, 7, 8, 9, 10]);
    }
  });

  it('size 20', () => {
    expect(layout(getPageItems(1, 20))).toEqual([1, 2, 3, 4, 5, 6, 7, '…e', 20]);
    expect(layout(getPageItems(4, 20))).toEqual([1, 2, 3, 4, 5, 6, 7, '…e', 20]);
    expect(layout(getPageItems(5, 20))).toEqual([1, '…s', 3, 4, 5, 6, 7, '…e', 20]);
    expect(layout(getPageItems(10, 20))).toEqual([1, '…s', 8, 9, 10, 11, 12, '…e', 20]);
    expect(layout(getPageItems(16, 20))).toEqual([1, '…s', 14, 15, 16, 17, 18, '…e', 20]);
    expect(layout(getPageItems(17, 20))).toEqual([1, '…s', 14, 15, 16, 17, 18, 19, 20]);
    expect(layout(getPageItems(20, 20))).toEqual([1, '…s', 14, 15, 16, 17, 18, 19, 20]);
  });

  it('respects a custom step', () => {
    expect(layout(getPageItems(1, 7, 1))).toEqual(range(1, 7));
    expect(layout(getPageItems(1, 9, 1))).toEqual([1, 2, 3, 4, 5, '…e', 9]);
    expect(layout(getPageItems(9, 9, 1))).toEqual([1, '…s', 5, 6, 7, 8, 9]);
    expect(layout(getPageItems(4, 9, 1))).toEqual([1, '…s', 3, 4, 5, '…e', 9]);
  });

  it('returns typed items', () => {
    expect(getPageItems(5, 20)[1]).toEqual({ type: 'ellipsis', position: 'start' });
    expect(getPageItems(5, 20)[0]).toEqual({ type: 'page', page: 1 });
  });
});
