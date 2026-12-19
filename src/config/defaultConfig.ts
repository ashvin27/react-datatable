import type {
  ButtonConfig,
  Language,
  PaginationLanguage,
  PaginationType,
  ResolvedTableConfig,
  SortState,
  TableConfig,
} from '../types';

export const defaultConfig: ResolvedTableConfig = {
  button: { excel: false, print: false, csv: false, extra: false },
  filename: 'table',
  key_column: 'id',
  language: {
    length_menu: 'Show _MENU_ records per page',
    filter: 'Search in records...',
    info: 'Showing _START_ to _END_ of _TOTAL_ entries',
    pagination: { first: 'First', previous: 'Previous', next: 'Next', last: 'Last' },
    no_data_text: 'No rows found',
    loading_text: 'Loading...',
  },
  length_menu: [10, 25, 50, 75, 100],
  show_length_menu: true,
  show_filter: true,
  show_pagination: true,
  show_info: true,
  show_first: true,
  show_last: true,
  pagination: 'basic',
  page_size: 10,
  sort: false,
};

/** Shallow merge that skips `undefined` values in `override`. */
function mergeDefined<T extends object>(base: T, override: Partial<T> | undefined): T {
  const result: T = { ...base };
  if (!override) return result;
  for (const key of Object.keys(override) as (keyof T)[]) {
    const value = override[key];
    if (value !== undefined) {
      result[key] = value;
    }
  }
  return result;
}

function normalizeSort(sort: TableConfig['sort']): SortState | false {
  if (!sort || typeof sort !== 'object' || !sort.column) return false;
  return { column: sort.column, order: sort.order === 'desc' ? 'desc' : 'asc' };
}

function normalizePagination(pagination: TableConfig['pagination']): PaginationType {
  return pagination === 'advance' ? 'advance' : 'basic';
}

/** Merge user config over the defaults; `button`, `language` and `language.pagination` are deep-merged. */
export function resolveConfig(user?: TableConfig): ResolvedTableConfig {
  if (!user) {
    return {
      ...defaultConfig,
      button: { ...defaultConfig.button },
      language: {
        ...defaultConfig.language,
        pagination: { ...defaultConfig.language.pagination },
      },
      length_menu: [...defaultConfig.length_menu],
    };
  }

  const { button, language, sort, pagination, ...rest } = user;
  const { pagination: languagePagination, ...languageRest } = language ?? {};

  const top = mergeDefined<
    Omit<ResolvedTableConfig, 'button' | 'language' | 'sort' | 'pagination'>
  >(
    {
      filename: defaultConfig.filename,
      key_column: defaultConfig.key_column,
      length_menu: [...defaultConfig.length_menu],
      show_length_menu: defaultConfig.show_length_menu,
      show_filter: defaultConfig.show_filter,
      show_pagination: defaultConfig.show_pagination,
      show_info: defaultConfig.show_info,
      show_first: defaultConfig.show_first,
      show_last: defaultConfig.show_last,
      page_size: defaultConfig.page_size,
    },
    rest,
  );

  const resolvedButton = mergeDefined<ButtonConfig>(defaultConfig.button, button);
  const resolvedPagination = mergeDefined<PaginationLanguage>(
    defaultConfig.language.pagination,
    languagePagination,
  );
  const resolvedLanguage: Language = {
    ...mergeDefined<Omit<Language, 'pagination'>>(defaultConfig.language, languageRest),
    pagination: resolvedPagination,
  };

  return {
    ...top,
    button: resolvedButton,
    language: resolvedLanguage,
    sort: sort === undefined ? defaultConfig.sort : normalizeSort(sort),
    pagination: normalizePagination(pagination),
  };
}
