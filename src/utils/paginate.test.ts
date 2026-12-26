import { describe, expect, it } from 'vitest';
import { clampPage, pageCount, pageRange, paginate } from './paginate';

const items = Array.from({ length: 23 }, (_, i) => i + 1);

describe('paginate', () => {
  it('returns the requested page', () => {
    expect(paginate(items, 1, 10)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(paginate(items, 3, 10)).toEqual([21, 22, 23]);
  });

  it('returns [] past the end and for empty input', () => {
    expect(paginate(items, 4, 10)).toEqual([]);
    expect(paginate([], 1, 10)).toEqual([]);
  });

  it('guards invalid page size and page number', () => {
    expect(paginate(items, 1, 0)).toEqual([]);
    expect(paginate(items, 1, -5)).toEqual([]);
    expect(paginate(items, NaN, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(paginate(items, 0, 5)).toEqual([1, 2, 3, 4, 5]);
  });

  it('does not mutate input', () => {
    const copy = [...items];
    paginate(items, 2, 5);
    expect(items).toEqual(copy);
  });
});

describe('pageCount', () => {
  it('computes pages', () => {
    expect(pageCount(23, 10)).toBe(3);
    expect(pageCount(20, 10)).toBe(2);
    expect(pageCount(1, 10)).toBe(1);
  });

  it('is 0 for no records or an invalid page size', () => {
    expect(pageCount(0, 10)).toBe(0);
    expect(pageCount(10, 0)).toBe(0);
    expect(pageCount(10, -1)).toBe(0);
  });
});

describe('clampPage', () => {
  it('clamps into range', () => {
    expect(clampPage(0, 5)).toBe(1);
    expect(clampPage(-3, 5)).toBe(1);
    expect(clampPage(9, 5)).toBe(5);
    expect(clampPage(3, 5)).toBe(3);
  });

  it('allows page 1 when there are no pages', () => {
    expect(clampPage(4, 0)).toBe(1);
  });

  it('turns NaN into 1', () => {
    expect(clampPage(NaN, 5)).toBe(1);
  });
});

describe('pageRange', () => {
  it('computes start/end', () => {
    expect(pageRange(1, 10, 23)).toEqual({ start: 1, end: 10 });
    expect(pageRange(3, 10, 23)).toEqual({ start: 21, end: 23 });
  });

  it('starts at 0 when total is 0', () => {
    expect(pageRange(1, 10, 0)).toEqual({ start: 0, end: 0 });
  });
});
