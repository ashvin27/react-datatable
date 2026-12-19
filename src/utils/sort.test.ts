import { describe, expect, it } from 'vitest';
import { sortRecords } from './sort';

interface Row {
  id: number;
  v?: unknown;
}

const ids = (rows: Row[]) => rows.map((r) => r.id);

describe('sortRecords', () => {
  it('returns a copy when sort is false', () => {
    const input: Row[] = [{ id: 2 }, { id: 1 }];
    const out = sortRecords(input, false);
    expect(out).toEqual(input);
    expect(out).not.toBe(input);
  });

  it('returns a copy when the column is empty', () => {
    const input: Row[] = [{ id: 2 }, { id: 1 }];
    const out = sortRecords(input, { column: '', order: 'asc' });
    expect(ids(out)).toEqual([2, 1]);
    expect(out).not.toBe(input);
  });

  it('handles an empty array', () => {
    expect(sortRecords([], { column: 'v', order: 'asc' })).toEqual([]);
  });

  it('does not mutate the input', () => {
    const input: Row[] = [
      { id: 1, v: 3 },
      { id: 2, v: 1 },
    ];
    sortRecords(input, { column: 'v', order: 'asc' });
    expect(ids(input)).toEqual([1, 2]);
  });

  it('sorts numbers ascending and descending', () => {
    const input: Row[] = [
      { id: 1, v: 3 },
      { id: 2, v: 0 },
      { id: 3, v: -1 },
    ];
    expect(ids(sortRecords(input, { column: 'v', order: 'asc' }))).toEqual([3, 2, 1]);
    expect(ids(sortRecords(input, { column: 'v', order: 'desc' }))).toEqual([1, 2, 3]);
  });

  it('compares numeric strings as numbers', () => {
    const input: Row[] = [
      { id: 1, v: '10' },
      { id: 2, v: '9' },
      { id: 3, v: '100' },
    ];
    expect(ids(sortRecords(input, { column: 'v', order: 'asc' }))).toEqual([2, 1, 3]);
  });

  it('compares other strings case-insensitively', () => {
    const input: Row[] = [
      { id: 1, v: 'beta' },
      { id: 2, v: 'Alpha' },
      { id: 3, v: 'gamma' },
    ];
    expect(ids(sortRecords(input, { column: 'v', order: 'asc' }))).toEqual([2, 1, 3]);
    expect(ids(sortRecords(input, { column: 'v', order: 'desc' }))).toEqual([3, 1, 2]);
  });

  it('puts null/undefined last when ascending', () => {
    const input: Row[] = [
      { id: 1, v: undefined },
      { id: 2, v: 2 },
      { id: 3, v: null },
      { id: 4, v: 1 },
    ];
    const asc = ids(sortRecords(input, { column: 'v', order: 'asc' }));
    expect(asc.slice(0, 2)).toEqual([4, 2]);
    expect(asc.slice(2).sort()).toEqual([1, 3]);
  });

  it('is stable for equal keys in both directions', () => {
    const input: Row[] = [
      { id: 1, v: 'a' },
      { id: 2, v: 'A' },
      { id: 3, v: 'b' },
      { id: 4, v: 'a' },
    ];
    expect(ids(sortRecords(input, { column: 'v', order: 'asc' }))).toEqual([1, 2, 4, 3]);
    expect(ids(sortRecords(input, { column: 'v', order: 'desc' }))).toEqual([3, 1, 2, 4]);
  });

  it('treats any non-desc order as asc', () => {
    const input: Row[] = [
      { id: 1, v: 2 },
      { id: 2, v: 1 },
    ];
    // @ts-expect-error -- legacy configs may pass arbitrary strings
    expect(ids(sortRecords(input, { column: 'v', order: 'weird' }))).toEqual([2, 1]);
  });
});
