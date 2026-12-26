import { describe, expect, it } from 'vitest';
import { filterRecords } from './filter';

const columns = [{ key: 'name' }, { key: 'count' }, { key: 'active' }];
const records = [
  { id: 1, name: 'Alpha', count: 0, active: false },
  { id: 2, name: 'beta', count: 12, active: true },
  { id: 3, name: null, count: undefined, active: undefined },
];

describe('filterRecords', () => {
  it('returns all records for an empty query', () => {
    const out = filterRecords(records, columns, '');
    expect(out).toEqual(records);
    expect(out).not.toBe(records);
  });

  it('returns all records for a whitespace-only query', () => {
    expect(filterRecords(records, columns, '   ')).toEqual(records);
  });

  it('matches case-insensitively', () => {
    expect(filterRecords(records, columns, 'ALP').map((r) => r.id)).toEqual([1]);
    expect(filterRecords(records, columns, 'Bet').map((r) => r.id)).toEqual([2]);
  });

  it('matches a 0 value', () => {
    expect(filterRecords(records, columns, '0').map((r) => r.id)).toEqual([1]);
  });

  it('matches a false value', () => {
    expect(filterRecords(records, columns, 'false').map((r) => r.id)).toEqual([1]);
  });

  it('never matches null/undefined as text', () => {
    expect(filterRecords(records, columns, 'null')).toEqual([]);
    expect(filterRecords(records, columns, 'undefined')).toEqual([]);
  });

  it('only looks at the given columns', () => {
    expect(filterRecords(records, [{ key: 'name' }], '12')).toEqual([]);
  });

  it('handles empty records and columns', () => {
    expect(filterRecords([], columns, 'a')).toEqual([]);
    expect(filterRecords(records, [], 'a')).toEqual([]);
  });
});
