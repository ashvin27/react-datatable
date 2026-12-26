import { describe, expect, it } from 'vitest';
import { getCellValue, getValue, isEmptyValue } from './cellValue';

describe('getCellValue', () => {
  it('reads record[column.key]', () => {
    expect(getCellValue({ a: 1, b: 'x' }, { key: 'b' })).toBe('x');
    expect(getCellValue({ a: 0 }, { key: 'a' })).toBe(0);
    expect(getCellValue({ a: 1 }, { key: 'missing' })).toBeUndefined();
  });
});

describe('isEmptyValue', () => {
  it('treats null, undefined and empty string as empty', () => {
    expect(isEmptyValue(null)).toBe(true);
    expect(isEmptyValue(undefined)).toBe(true);
    expect(isEmptyValue('')).toBe(true);
  });

  it('does not treat 0, false, NaN, whitespace or objects as empty', () => {
    expect(isEmptyValue(0)).toBe(false);
    expect(isEmptyValue(false)).toBe(false);
    expect(isEmptyValue(NaN)).toBe(false);
    expect(isEmptyValue(' ')).toBe(false);
    expect(isEmptyValue([])).toBe(false);
  });
});

describe('getValue', () => {
  it('reads nested values through a dotted path', () => {
    expect(getValue({ author: { name: 'Ann' } }, 'author.name')).toBe('Ann');
    expect(getValue({ author: null }, 'author.name')).toBeUndefined();
    expect(getValue({ a: { b: { c: 0 } } }, 'a.b.c')).toBe(0);
  });

  it('prefers a property whose name contains a dot', () => {
    expect(getValue({ 'a.b': 1, a: { b: 2 } }, 'a.b')).toBe(1);
  });

  it('returns undefined for non-objects', () => {
    expect(getValue(null, 'a')).toBeUndefined();
    expect(getValue('text', 'length')).toBeUndefined();
  });
});
