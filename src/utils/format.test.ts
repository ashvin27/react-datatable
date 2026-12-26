import { describe, expect, it } from 'vitest';
import { formatInfo, splitLengthMenu } from './format';

describe('formatInfo', () => {
  it('replaces placeholders', () => {
    expect(
      formatInfo('Showing _START_ to _END_ of _TOTAL_ entries', { start: 1, end: 10, total: 57 }),
    ).toBe('Showing 1 to 10 of 57 entries');
  });

  it('replaces repeated placeholders', () => {
    expect(formatInfo('_TOTAL_/_TOTAL_ _START_', { start: 0, end: 0, total: 0 })).toBe('0/0 0');
  });

  it('leaves templates without placeholders alone', () => {
    expect(formatInfo('hello', { start: 1, end: 2, total: 3 })).toBe('hello');
  });
});

describe('splitLengthMenu', () => {
  it('splits around _MENU_', () => {
    expect(splitLengthMenu('Show _MENU_ records per page')).toEqual([
      'Show ',
      ' records per page',
      true,
    ]);
  });

  it('handles _MENU_ at either end', () => {
    expect(splitLengthMenu('_MENU_ rows')).toEqual(['', ' rows', true]);
    expect(splitLengthMenu('Rows _MENU_')).toEqual(['Rows ', '', true]);
  });

  it('reports a missing menu', () => {
    expect(splitLengthMenu('No menu here')).toEqual(['No menu here', '', false]);
    expect(splitLengthMenu('')).toEqual(['', '', false]);
  });
});
