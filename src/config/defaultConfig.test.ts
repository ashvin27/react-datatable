import { describe, expect, it } from 'vitest';
import { defaultConfig, resolveConfig } from './defaultConfig';

describe('defaultConfig', () => {
  it('has no default sort', () => {
    expect(defaultConfig.sort).toBe(false);
  });

  it('matches legacy defaults', () => {
    expect(defaultConfig.page_size).toBe(10);
    expect(defaultConfig.length_menu).toEqual([10, 25, 50, 75, 100]);
    expect(defaultConfig.pagination).toBe('basic');
    expect(defaultConfig.language.info).toBe('Showing _START_ to _END_ of _TOTAL_ entries');
    expect(defaultConfig.button).toEqual({ excel: false, print: false, csv: false, extra: false });
  });
});

describe('resolveConfig', () => {
  it('returns defaults (as a fresh copy) when no config is given', () => {
    const resolved = resolveConfig();
    expect(resolved).toEqual(defaultConfig);
    expect(resolved).not.toBe(defaultConfig);
    expect(resolved.language).not.toBe(defaultConfig.language);
    expect(resolved.language.pagination).not.toBe(defaultConfig.language.pagination);
    expect(resolved.length_menu).not.toBe(defaultConfig.length_menu);
  });

  it('deep merges button', () => {
    const resolved = resolveConfig({ button: { csv: true } });
    expect(resolved.button).toEqual({ excel: false, print: false, csv: true, extra: false });
  });

  it('deep merges language and keeps other default strings', () => {
    const resolved = resolveConfig({ language: { filter: 'Find...' } });
    expect(resolved.language.filter).toBe('Find...');
    expect(resolved.language.no_data_text).toBe('No rows found');
    expect(resolved.language.pagination).toEqual(defaultConfig.language.pagination);
  });

  it('deep merges language.pagination', () => {
    const resolved = resolveConfig({ language: { pagination: { next: '>' } } });
    expect(resolved.language.pagination).toEqual({
      first: 'First',
      previous: 'Previous',
      next: '>',
      last: 'Last',
    });
    expect(resolved.language.length_menu).toBe(defaultConfig.language.length_menu);
  });

  it('ignores undefined values at every level', () => {
    const resolved = resolveConfig({
      page_size: undefined,
      filename: undefined,
      button: { csv: undefined },
      language: { filter: undefined, pagination: { next: undefined } },
      sort: undefined,
      pagination: undefined,
    });
    expect(resolved).toEqual(defaultConfig);
  });

  it('overrides top-level values', () => {
    const resolved = resolveConfig({ page_size: 25, show_filter: false, filename: 'x' });
    expect(resolved.page_size).toBe(25);
    expect(resolved.show_filter).toBe(false);
    expect(resolved.filename).toBe('x');
  });

  it('does not mutate defaults', () => {
    resolveConfig({ button: { csv: true }, language: { pagination: { next: '>' } } });
    expect(defaultConfig.button.csv).toBe(false);
    expect(defaultConfig.language.pagination.next).toBe('Next');
  });

  it('normalizes sort', () => {
    expect(resolveConfig({ sort: { column: 'name', order: 'desc' } }).sort).toEqual({
      column: 'name',
      order: 'desc',
    });
    expect(resolveConfig({ sort: { column: 'name', order: 'asc' } }).sort).toEqual({
      column: 'name',
      order: 'asc',
    });
    expect(resolveConfig({ sort: { column: 'name', order: 'DESC' } }).sort).toEqual({
      column: 'name',
      order: 'asc',
    });
    expect(resolveConfig({ sort: { column: '', order: 'desc' } }).sort).toBe(false);
    expect(resolveConfig({ sort: false }).sort).toBe(false);
  });

  it('normalizes pagination', () => {
    expect(resolveConfig({ pagination: 'advance' }).pagination).toBe('advance');
    expect(resolveConfig({ pagination: 'basic' }).pagination).toBe('basic');
    expect(resolveConfig({ pagination: 'fancy' }).pagination).toBe('basic');
  });

  it('defaults the styling options', () => {
    const resolved = resolveConfig({});
    expect(resolved.theme).toBe('light');
    expect(resolved.density).toBe('normal');
    expect(resolved.striped).toBe(true);
    expect(resolved.bordered).toBe(true);
    expect(resolved.hover).toBe(true);
    expect(resolved.sticky_header).toBe(false);
  });

  it('normalizes theme and density', () => {
    expect(resolveConfig({ theme: 'dark' }).theme).toBe('dark');
    expect(resolveConfig({ theme: 'auto' }).theme).toBe('auto');
    expect(resolveConfig({ theme: 'neon' }).theme).toBe('light');
    expect(resolveConfig({ density: 'compact' }).density).toBe('compact');
    expect(resolveConfig({ density: 'comfortable' }).density).toBe('comfortable');
    expect(resolveConfig({ density: 'tiny' }).density).toBe('normal');
  });

  it('deep merges language.button', () => {
    const resolved = resolveConfig({ language: { button: { print: 'Imprimer' } } });
    expect(resolved.language.button).toEqual({
      excel: 'Export to Excel',
      csv: 'Export to CSV',
      print: 'Imprimer',
    });
    expect(defaultConfig.language.button.print).toBe('Print');
  });
});
