import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import { resetWarnings } from '../utils/warn';
import { defaultConfig, normalizeSort, resolveConfig } from './defaultConfig';

describe('defaultConfig', () => {
  it('matches the documented defaults', () => {
    expect(defaultConfig.lengthMenu).toEqual([10, 25, 50, 75, 100]);
    expect(defaultConfig.pagination).toBe('basic');
    expect(defaultConfig.language.info).toBe('Showing _START_ to _END_ of _TOTAL_ entries');
    expect(defaultConfig.language.all).toBe('All');
    expect(defaultConfig.export).toEqual({
      excel: false,
      csv: false,
      print: false,
      filename: 'table',
    });
    expect(defaultConfig.searchDebounce).toBeUndefined();
  });

  it('is deeply frozen', () => {
    expect(Object.isFrozen(defaultConfig)).toBe(true);
    expect(Object.isFrozen(defaultConfig.language.pagination)).toBe(true);
    expect(Object.isFrozen(defaultConfig.lengthMenu)).toBe(true);
    expect(() => {
      (defaultConfig.export as { csv: boolean }).csv = true;
    }).toThrow(TypeError);
  });
});

describe('resolveConfig', () => {
  it('returns defaults (as a fresh, mutable copy) when no config is given', () => {
    const resolved = resolveConfig();
    expect(resolved).toEqual(defaultConfig);
    expect(resolved).not.toBe(defaultConfig);
    expect(resolved.language).not.toBe(defaultConfig.language);
    expect(resolved.language.pagination).not.toBe(defaultConfig.language.pagination);
    expect(resolved.lengthMenu).not.toBe(defaultConfig.lengthMenu);
    expect(Object.isFrozen(resolved.export)).toBe(false);
  });

  it('deep merges export', () => {
    expect(resolveConfig({ export: { csv: true } }).export).toEqual({
      excel: false,
      csv: true,
      print: false,
      filename: 'table',
    });
  });

  it('deep merges language and its nested objects', () => {
    const resolved = resolveConfig({
      language: { searchPlaceholder: 'Find...', pagination: { next: '>' }, aria: { search: 'Q' } },
    });
    expect(resolved.language.searchPlaceholder).toBe('Find...');
    expect(resolved.language.noData).toBe('No rows found');
    expect(resolved.language.pagination).toEqual({
      first: 'First',
      previous: 'Previous',
      next: '>',
      last: 'Last',
    });
    expect(resolved.language.aria.search).toBe('Q');
    expect(resolved.language.aria.pageSize).toBe('Records per page');
  });

  it('accepts functions for info and lengthMenu', () => {
    const info = () => 'x';
    const lengthMenu = () => 'y';
    const resolved = resolveConfig({ language: { info, lengthMenu } });
    expect(resolved.language.info).toBe(info);
    expect(resolved.language.lengthMenu).toBe(lengthMenu);
  });

  it('ignores undefined values at every level', () => {
    const resolved = resolveConfig({
      showSearch: undefined,
      export: { csv: undefined },
      language: { searchPlaceholder: undefined, pagination: { next: undefined } },
      pagination: undefined,
    });
    expect(resolved).toEqual(defaultConfig);
  });

  it('does not mutate defaults', () => {
    resolveConfig({ export: { csv: true }, language: { pagination: { next: '>' } } });
    expect(defaultConfig.export.csv).toBe(false);
    expect(defaultConfig.language.pagination.next).toBe('Next');
  });

  it('normalizes pagination', () => {
    expect(resolveConfig({ pagination: 'advanced' }).pagination).toBe('advanced');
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
    expect(resolved.stickyHeader).toBe(false);
  });

  it('normalizes theme and density', () => {
    expect(resolveConfig({ theme: 'dark' }).theme).toBe('dark');
    expect(resolveConfig({ theme: 'auto' }).theme).toBe('auto');
    expect(resolveConfig({ theme: 'neon' }).theme).toBe('light');
    expect(resolveConfig({ density: 'compact' }).density).toBe('compact');
    expect(resolveConfig({ density: 'comfortable' }).density).toBe('comfortable');
    expect(resolveConfig({ density: 'tiny' }).density).toBe('normal');
  });

  it('accepts lengthMenu: false', () => {
    expect(resolveConfig({ lengthMenu: false }).lengthMenu).toBe(false);
  });
});

describe('resolveConfig with 1.x keys', () => {
  let warn: MockInstance<typeof console.warn>;
  beforeEach(() => {
    resetWarnings();
    warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  });
  afterEach(() => {
    warn.mockRestore();
  });

  it('maps every legacy top-level key', () => {
    const resolved = resolveConfig({
      button: { excel: true, csv: true, print: true },
      filename: 'orders',
      length_menu: [5, 10],
      show_filter: false,
      show_info: false,
      show_pagination: false,
      show_first: false,
      show_last: false,
      sticky_header: true,
      pagination: 'advance',
    });
    expect(resolved.export).toEqual({ excel: true, csv: true, print: true, filename: 'orders' });
    expect(resolved.lengthMenu).toEqual([5, 10]);
    expect(resolved.showSearch).toBe(false);
    expect(resolved.showInfo).toBe(false);
    expect(resolved.showPagination).toBe(false);
    expect(resolved.showFirst).toBe(false);
    expect(resolved.showLast).toBe(false);
    expect(resolved.stickyHeader).toBe(true);
    expect(resolved.pagination).toBe('advanced');
  });

  it('maps show_length_menu: false to lengthMenu: false', () => {
    expect(resolveConfig({ show_length_menu: false }).lengthMenu).toBe(false);
    expect(resolveConfig({ show_length_menu: true }).lengthMenu).toEqual([10, 25, 50, 75, 100]);
  });

  it('maps legacy language keys', () => {
    const { language } = resolveConfig({
      language: {
        length_menu: 'Per page _MENU_',
        filter: 'Find',
        no_data_text: 'Nothing',
        loading_text: 'Wait',
        button: { print: 'Imprimer' },
      },
    });
    expect(language.lengthMenu).toBe('Per page _MENU_');
    expect(language.searchPlaceholder).toBe('Find');
    expect(language.noData).toBe('Nothing');
    expect(language.loading).toBe('Wait');
    expect(language.export).toEqual({
      excel: 'Export to Excel',
      csv: 'Export to CSV',
      print: 'Imprimer',
    });
  });

  it('lets the new name win when both are set', () => {
    const resolved = resolveConfig({
      show_filter: false,
      showSearch: true,
      button: { csv: false },
      export: { csv: true },
      language: { filter: 'old', searchPlaceholder: 'new' },
    });
    expect(resolved.showSearch).toBe(true);
    expect(resolved.export.csv).toBe(true);
    expect(resolved.language.searchPlaceholder).toBe('new');
  });

  it('warns once per deprecated key', () => {
    resolveConfig({ show_filter: false });
    resolveConfig({ show_filter: false });
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0]![0]).toContain('`show_filter` is deprecated, use `showSearch`');
  });

  it('does not warn for the new names', () => {
    resolveConfig({ showSearch: false, export: { csv: true }, pagination: 'advanced' });
    expect(warn).not.toHaveBeenCalled();
  });
});

describe('normalizeSort', () => {
  it('normalizes the order and rejects invalid values', () => {
    expect(normalizeSort({ column: 'name', order: 'desc' })).toEqual({
      column: 'name',
      order: 'desc',
    });
    expect(normalizeSort({ column: 'name', order: 'DESC' })).toEqual({
      column: 'name',
      order: 'asc',
    });
    expect(normalizeSort({ column: '', order: 'desc' })).toBe(false);
    expect(normalizeSort(false)).toBe(false);
    expect(normalizeSort(null)).toBe(false);
  });
});
