import type {
  AriaLanguage,
  ExportConfig,
  ExportLanguage,
  Language,
  PaginationLanguage,
  PaginationType,
  ResolvedTableConfig,
  SortState,
  TableConfig,
  TableDensity,
  TableTheme,
} from '../types';
import { warnDeprecated } from '../utils/warn';

function deepFreeze<T>(value: T): T {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const child of Object.values(value)) deepFreeze(child);
  }
  return value;
}

/** The defaults (frozen: copy before changing). */
export const defaultConfig: Readonly<ResolvedTableConfig> = deepFreeze<ResolvedTableConfig>({
  export: { excel: false, csv: false, print: false, filename: 'table' },
  language: {
    lengthMenu: 'Show _MENU_ records per page',
    searchPlaceholder: 'Search in records...',
    info: 'Showing _START_ to _END_ of _TOTAL_ entries',
    all: 'All',
    pagination: { first: 'First', previous: 'Previous', next: 'Next', last: 'Last' },
    noData: 'No rows found',
    loading: 'Loading...',
    export: { excel: 'Export to Excel', csv: 'Export to CSV', print: 'Print' },
    aria: {
      search: 'Search',
      pageSize: 'Records per page',
      pageInput: 'Page _PAGE_',
      pagination: 'Page navigation',
    },
  },
  lengthMenu: [10, 25, 50, 75, 100],
  showAllOption: true,
  showSearch: true,
  showInfo: true,
  showPagination: true,
  showFirst: true,
  showLast: true,
  pagination: 'basic',
  searchDebounce: undefined,
  theme: 'light',
  density: 'normal',
  striped: true,
  bordered: true,
  hover: true,
  stickyHeader: false,
});

/** Shallow merge that skips `undefined` values in each override (later overrides win). */
function mergeDefined<T extends object>(base: T, ...overrides: (Partial<T> | undefined)[]): T {
  const result: T = { ...base };
  for (const override of overrides) {
    if (!override) continue;
    for (const key of Object.keys(override) as (keyof T)[]) {
      const value = override[key];
      if (value !== undefined) result[key] = value;
    }
  }
  return result;
}

/** Picks the new name's value, else the legacy one (warning once when the legacy name is used). */
function pick<T>(value: T | undefined, legacy: T | undefined, legacyName: string, newName: string) {
  if (legacy !== undefined) warnDeprecated(legacyName, newName);
  return value ?? legacy;
}

export function normalizeSort(sort: unknown): SortState | false {
  if (!sort || typeof sort !== 'object') return false;
  const { column, order } = sort as { column?: unknown; order?: unknown };
  if (typeof column !== 'string' || !column) return false;
  return { column, order: order === 'desc' ? 'desc' : 'asc' };
}

function normalizePagination(pagination: TableConfig['pagination']): PaginationType {
  if (pagination === 'advance') {
    warnDeprecated("pagination: 'advance'", "pagination: 'advanced'");
    return 'advanced';
  }
  return pagination === 'advanced' ? 'advanced' : 'basic';
}

function normalizeTheme(theme: TableConfig['theme']): TableTheme {
  if (theme === 'dark') return 'dark';
  if (theme === 'auto') return 'auto';
  return 'light';
}

function normalizeDensity(density: TableConfig['density']): TableDensity {
  if (density === 'compact') return 'compact';
  if (density === 'comfortable') return 'comfortable';
  return 'normal';
}

function resolveLanguage(user: TableConfig['language']): Language {
  const d = defaultConfig.language;
  if (!user) {
    return {
      ...d,
      pagination: { ...d.pagination },
      export: { ...d.export },
      aria: { ...d.aria },
    };
  }
  const {
    pagination,
    export: exportLanguage,
    aria,
    length_menu,
    filter,
    no_data_text,
    loading_text,
    button,
    ...rest
  } = user;

  return {
    ...mergeDefined<Omit<Language, 'pagination' | 'export' | 'aria'>>(
      {
        lengthMenu: d.lengthMenu,
        searchPlaceholder: d.searchPlaceholder,
        info: d.info,
        all: d.all,
        noData: d.noData,
        loading: d.loading,
      },
      {
        lengthMenu: pick(undefined, length_menu, 'language.length_menu', 'language.lengthMenu'),
        searchPlaceholder: pick(undefined, filter, 'language.filter', 'language.searchPlaceholder'),
        noData: pick(undefined, no_data_text, 'language.no_data_text', 'language.noData'),
        loading: pick(undefined, loading_text, 'language.loading_text', 'language.loading'),
      },
      rest,
    ),
    pagination: mergeDefined<PaginationLanguage>(d.pagination, pagination),
    export: mergeDefined<ExportLanguage>(
      d.export,
      button && (warnDeprecated('language.button', 'language.export'), button),
      exportLanguage,
    ),
    aria: mergeDefined<AriaLanguage>(d.aria, aria),
  };
}

/**
 * Merge user config over the defaults. `export` and `language` (with its `pagination`, `export`
 * and `aria`) are deep-merged, `undefined` values are skipped, and 1.x snake_case keys are mapped
 * onto their camelCase replacements (the new name wins when both are set).
 */
export function resolveConfig(user?: TableConfig): ResolvedTableConfig {
  const {
    export: exportConfig,
    language,
    pagination,
    theme,
    density,
    // Legacy keys
    button,
    filename,
    key_column: _keyColumn,
    length_menu,
    show_length_menu,
    show_filter,
    show_pagination,
    show_info,
    show_first,
    show_last,
    page_size: _pageSize,
    sort: _sort,
    sticky_header,
    ...rest
  } = user ?? {};

  const legacyLengthMenu =
    show_length_menu === false
      ? (warnDeprecated('show_length_menu', 'lengthMenu: false'), false as const)
      : pick(undefined, length_menu, 'length_menu', 'lengthMenu');

  const top = mergeDefined(
    {
      lengthMenu: defaultConfig.lengthMenu ? [...defaultConfig.lengthMenu] : false,
      showAllOption: defaultConfig.showAllOption,
      showSearch: defaultConfig.showSearch,
      showInfo: defaultConfig.showInfo,
      showPagination: defaultConfig.showPagination,
      showFirst: defaultConfig.showFirst,
      showLast: defaultConfig.showLast,
      striped: defaultConfig.striped,
      bordered: defaultConfig.bordered,
      hover: defaultConfig.hover,
      stickyHeader: defaultConfig.stickyHeader,
      searchDebounce: defaultConfig.searchDebounce,
    } satisfies Omit<
      ResolvedTableConfig,
      'export' | 'language' | 'pagination' | 'theme' | 'density'
    >,
    {
      lengthMenu: legacyLengthMenu,
      showSearch: pick(undefined, show_filter, 'show_filter', 'showSearch'),
      showPagination: pick(undefined, show_pagination, 'show_pagination', 'showPagination'),
      showInfo: pick(undefined, show_info, 'show_info', 'showInfo'),
      showFirst: pick(undefined, show_first, 'show_first', 'showFirst'),
      showLast: pick(undefined, show_last, 'show_last', 'showLast'),
      stickyHeader: pick(undefined, sticky_header, 'sticky_header', 'stickyHeader'),
    },
    rest,
  );

  if (button) warnDeprecated('button', 'export');
  const resolvedExport = mergeDefined<ExportConfig>(
    defaultConfig.export,
    button && { excel: button.excel, csv: button.csv, print: button.print },
    { filename: pick(undefined, filename, 'filename', 'export.filename') },
    exportConfig,
  );

  return {
    ...top,
    export: resolvedExport,
    language: resolveLanguage(language),
    pagination: normalizePagination(pagination),
    theme: normalizeTheme(theme),
    density: normalizeDensity(density),
  };
}
