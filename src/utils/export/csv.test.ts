import { describe, expect, it } from 'vitest';
import { toCsv } from './csv';

describe('toCsv', () => {
  it('quotes every field and uses CRLF', () => {
    expect(toCsv({ headers: ['A', 'B'], rows: [['1', '2']] })).toBe('"A","B"\r\n"1","2"\r\n');
  });

  it('doubles inner quotes', () => {
    expect(toCsv({ headers: ['Say "hi"'], rows: [] })).toBe('"Say ""hi"""\r\n');
  });

  it('keeps commas and newlines inside quoted fields', () => {
    expect(toCsv({ headers: ['x'], rows: [['a,b'], ['line1\nline2'], ['c\r\nd']] })).toBe(
      '"x"\r\n"a,b"\r\n"line1\nline2"\r\n"c\r\nd"\r\n',
    );
  });

  it('quotes empty fields', () => {
    expect(toCsv({ headers: ['a', 'b'], rows: [['', '']] })).toBe('"a","b"\r\n"",""\r\n');
  });

  it('keeps unicode text', () => {
    expect(toCsv({ headers: ['名前'], rows: [['Ünïcødé 😀']] })).toBe('"名前"\r\n"Ünïcødé 😀"\r\n');
  });

  it('outputs a single empty line for no headers and no rows', () => {
    expect(toCsv({ headers: [], rows: [] })).toBe('\r\n');
  });
});
