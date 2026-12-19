import { describe, expect, it } from 'vitest';
import { escapeHtml, excelBlob, toExcelHtml, toHtmlTable } from './excel';

describe('escapeHtml', () => {
  it('escapes special characters', () => {
    expect(escapeHtml(`<a href="x">'&'</a>`)).toBe(
      '&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;',
    );
  });
});

describe('toExcelHtml', () => {
  it('builds a table with headers and rows', () => {
    const html = toExcelHtml({ headers: ['A', 'B'], rows: [['1', '2']] });
    expect(html).toContain('<thead><tr><th>A</th><th>B</th></tr></thead>');
    expect(html).toContain('<tbody><tr><td>1</td><td>2</td></tr></tbody>');
    expect(html).toContain('<meta charset="utf-8">');
  });

  it('escapes headers and cells', () => {
    const html = toExcelHtml({ headers: ['<x>'], rows: [['<script>alert(1)</script>']] });
    expect(html).not.toContain('<script>');
    expect(html).toContain('<th>&lt;x&gt;</th>');
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
  });

  it('handles no rows', () => {
    expect(toExcelHtml({ headers: [], rows: [] })).toContain('<tbody></tbody>');
  });
});

describe('excelBlob', () => {
  it('has the Excel type and a UTF-8 BOM', async () => {
    const blob = excelBlob('<table></table>');
    expect(blob.type).toBe('application/vnd.ms-excel');
    const bytes = new Uint8Array(await blob.arrayBuffer());
    expect(Array.from(bytes.slice(0, 3))).toEqual([0xef, 0xbb, 0xbf]);
  });

  it('keeps non-Latin-1 text', async () => {
    const html = toExcelHtml({ headers: ['名前'], rows: [['Ünïcødé 😀 Ελληνικά']] });
    const blob = excelBlob(html);
    const text = new TextDecoder().decode(await blob.arrayBuffer());
    expect(text).toContain('名前');
    expect(text).toContain('Ünïcødé 😀 Ελληνικά');
  });
});

describe('toHtmlTable', () => {
  it('returns only the escaped table element', () => {
    expect(toHtmlTable({ headers: ['A&B'], rows: [['<1>']] })).toBe(
      '<table><thead><tr><th>A&amp;B</th></tr></thead><tbody><tr><td>&lt;1&gt;</td></tr></tbody></table>',
    );
  });
});
