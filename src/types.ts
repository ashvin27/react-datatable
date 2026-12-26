import type { CSSProperties, Key, KeyboardEvent, MouseEvent, ReactNode } from 'react';

/** A single table row. Kept loose on purpose: records are user data. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type DataRecord = Record<string, any>;

export type SortOrder = 'asc' | 'desc';

export interface SortState {
  column: string;
  order: SortOrder;
}

export type Align = 'left' | 'center' | 'right' | (string & {});

/** A static value, or a function of the record and its index in the original `records` array. */
export type PerRecord<R, T> = T | ((record: R, index: number) => T);

/**
 * A column key: autocompletes the record's own keys but accepts any string, including dotted
 * paths into nested objects (`'author.name'`) and ids of computed columns.
 */
export type ColumnKey<R> = Extract<keyof R, string> | (string & {});

export interface Column<R extends DataRecord = DataRecord> {
  /**
   * Column id and default accessor: the record property shown in the cell, sorted, searched and
   * exported. A dotted path (`'author.name'`) reads nested values when the record has no property
   * with that exact name.
   */
  key: ColumnKey<R>;
  /** Header content (any JSX). */
  header?: ReactNode;
  /** @deprecated Use `header`. */
  text?: string;
  sortable?: boolean;
  width?: string | number;
  minWidth?: string | number;
  align?: Align;
  /** Leave the column out of rendering, searching and export (it can still be the sort column). */
  hidden?: boolean;
  /** Include the column in the search. Default `true`. */
  searchable?: boolean;
  /** Include the column in CSV/Excel/print export. Default `true`. */
  exportable?: boolean;
  /** Custom cell renderer. `index` is the record's index in the original `records` array. */
  cell?: (record: R, index: number) => ReactNode;
  /** Value compared when sorting by this column. Defaults to the `key` value. */
  sortValue?: (record: R) => unknown;
  /** Value matched by the search. Defaults to the `key` value. */
  searchValue?: (record: R) => unknown;
  /** Plain value used for CSV/Excel/print export. Falls back to `record[key]`. */
  exportValue?: (record: R, index: number) => string | number | null | undefined;
  /** Export header text. Defaults to `header` when it is a string, otherwise `key`. */
  exportHeader?: string;
  /** Class applied to body cells; a function receives `(record, index)`. */
  className?: PerRecord<R, string | undefined>;
  /** Inline style applied to body cells; a function receives `(record, index)`. */
  style?: PerRecord<R, CSSProperties | undefined>;
  /** Class applied to the header cell only. */
  headerClassName?: string;
  /** Inline style applied to the header cell only. */
  headerStyle?: CSSProperties;
  /** @deprecated Use `headerClassName`. */
  TrOnlyClassName?: string;
}

export interface PaginationLanguage {
  first: string;
  previous: string;
  next: string;
  last: string;
}

export interface ExportLanguage {
  excel: string;
  csv: string;
  print: string;
}

/** @deprecated Use `ExportLanguage`. */
export type ButtonLanguage = ExportLanguage;

/** Accessible labels of controls that have no visible text. */
export interface AriaLanguage {
  /** Search input label when `searchPlaceholder` is empty. */
  search: string;
  /** Page-size select. */
  pageSize: string;
  /** Page input of the basic pagination; `_PAGE_` is replaced by the current page. */
  pageInput: string;
  /** Pagination `<nav>`. */
  pagination: string;
}

export interface InfoParts {
  start: number;
  end: number;
  total: number;
}

export interface Language {
  /** `_MENU_` is replaced by the page-size select; a function receives the select element. */
  lengthMenu: string | ((select: ReactNode) => ReactNode);
  searchPlaceholder: string;
  /** Supports `_START_`, `_END_`, `_TOTAL_`; a function receives the numbers. */
  info: string | ((parts: InfoParts) => ReactNode);
  /** Label of the "show every record" page-size option. */
  all: string;
  pagination: PaginationLanguage;
  noData: string;
  loading: string;
  /** Titles / accessible labels of the export buttons. */
  export: ExportLanguage;
  aria: AriaLanguage;
}

export interface ExportConfig {
  excel: boolean;
  csv: boolean;
  print: boolean;
  /** Export filename without extension; also the print window title. */
  filename: string;
}

/** @deprecated Use `config.export`. */
export interface ButtonConfig {
  excel: boolean;
  print: boolean;
  csv: boolean;
  extra: boolean;
}

export type PaginationType = 'basic' | 'advanced';

export type TableTheme = 'light' | 'dark' | 'auto';

export type TableDensity = 'compact' | 'normal' | 'comfortable';

/** Fully resolved config (all defaults applied). */
export interface ResolvedTableConfig {
  export: ExportConfig;
  language: Language;
  /** Page-size options, or `false` to hide the page-size menu. */
  lengthMenu: number[] | false;
  /** Append an "All" option to the page-size menu. */
  showAllOption: boolean;
  showSearch: boolean;
  showInfo: boolean;
  showPagination: boolean;
  /** "First" button of the basic pagination. */
  showFirst: boolean;
  /** "Last" button of the basic pagination. */
  showLast: boolean;
  pagination: PaginationType;
  /** Delay in ms before typing in the search applies. Unset: 0, or 300 with `serverSide`. */
  searchDebounce: number | undefined;
  /** Color scheme of the bundled stylesheet; `auto` follows `prefers-color-scheme`. */
  theme: TableTheme;
  /** Cell padding / control size of the bundled stylesheet. */
  density: TableDensity;
  striped: boolean;
  bordered: boolean;
  hover: boolean;
  /** Keep the header row visible while the table body scrolls. */
  stickyHeader: boolean;
}

/** 1.x language keys, still accepted. */
export interface LegacyLanguage {
  /** @deprecated Use `lengthMenu`. */
  length_menu?: string;
  /** @deprecated Use `searchPlaceholder`. */
  filter?: string;
  /** @deprecated Use `noData`. */
  no_data_text?: string;
  /** @deprecated Use `loading`. */
  loading_text?: string;
  /** @deprecated Use `export`. */
  button?: Partial<ExportLanguage>;
}

/** 1.x config keys, still accepted. */
export interface LegacyTableConfig {
  /** @deprecated Use `export`; `extra` is no longer needed to show `extraButtons`. */
  button?: Partial<ButtonConfig>;
  /** @deprecated Use `export.filename`. */
  filename?: string;
  /** @deprecated Use the `rowKey` prop. */
  key_column?: string;
  /** @deprecated Use `lengthMenu`. */
  length_menu?: number[];
  /** @deprecated Use `lengthMenu: false`. */
  show_length_menu?: boolean;
  /** @deprecated Use `showSearch`. */
  show_filter?: boolean;
  /** @deprecated Use `showPagination`. */
  show_pagination?: boolean;
  /** @deprecated Use `showInfo`. */
  show_info?: boolean;
  /** @deprecated Use `showFirst`. */
  show_first?: boolean;
  /** @deprecated Use `showLast`. */
  show_last?: boolean;
  /** @deprecated Use the `defaultPageSize` (or controlled `pageSize`) prop. */
  page_size?: number;
  /** @deprecated Use the `defaultSort` (or controlled `sort`) prop. */
  sort?: { column: string; order: SortOrder | (string & {}) } | false;
  /** @deprecated Use `stickyHeader`. */
  sticky_header?: boolean;
}

/** Config accepted from users: everything optional, nested objects deep-merged with defaults. */
export interface TableConfig
  extends
    Partial<
      Omit<
        ResolvedTableConfig,
        'export' | 'language' | 'pagination' | 'theme' | 'density' | 'searchDebounce'
      >
    >,
    LegacyTableConfig {
  export?: Partial<ExportConfig>;
  language?: Partial<Omit<Language, 'pagination' | 'export' | 'aria'>> & {
    pagination?: Partial<PaginationLanguage>;
    export?: Partial<ExportLanguage>;
    aria?: Partial<AriaLanguage>;
  } & LegacyLanguage;
  /** `'advance'` is accepted as a deprecated alias of `'advanced'`. */
  pagination?: PaginationType | 'advance' | (string & {});
  searchDebounce?: number;
  theme?: TableTheme | (string & {});
  density?: TableDensity | (string & {});
}

/** Named parts of the table that accept a class name (`classNames`) and inline style (`styles`). */
export type TableSlot =
  | 'root'
  | 'toolbar'
  | 'lengthMenu'
  | 'filter'
  | 'filterInput'
  | 'tools'
  | 'button'
  | 'tableWrapper'
  | 'table'
  | 'thead'
  | 'headerRow'
  | 'th'
  | 'tbody'
  | 'tr'
  | 'td'
  | 'empty'
  | 'loading'
  | 'footer'
  | 'info'
  | 'pagination'
  | 'pageItem'
  | 'pageLink';

export type TableClassNames = Partial<Record<TableSlot, string>>;

export type TableStyles = Partial<Record<TableSlot, CSSProperties>>;

/** Icons used by the table. Export and sort icons default to inline SVG; pagination defaults to the language text. */
export interface TableIcons {
  excel: ReactNode;
  csv: ReactNode;
  print: ReactNode;
  sortAsc: ReactNode;
  sortDesc: ReactNode;
  sortNone: ReactNode;
  first: ReactNode;
  previous: ReactNode;
  next: ReactNode;
  last: ReactNode;
  /** @deprecated Use `sortAsc`. */
  sort_asc?: ReactNode;
  /** @deprecated Use `sortDesc`. */
  sort_desc?: ReactNode;
  /** @deprecated Use `sortNone`. */
  sort_none?: ReactNode;
}

export interface ExtraButton {
  className?: string;
  title?: string;
  children?: ReactNode;
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  onDoubleClick?: (event: MouseEvent<HTMLButtonElement>) => void;
}

/** The user-facing table state. */
export interface TableStateSnapshot {
  search: string;
  /** 1-based page. */
  page: number;
  pageSize: number;
  sort: SortState | false;
}

export type ChangeReason = 'search' | 'page' | 'pageSize' | 'sort' | 'reset';

export interface ChangeMeta {
  /** What caused the change. */
  reason: ChangeReason;
}

/** Payload passed to `onChange`, always reflecting the NEW state. */
export interface TableChangeEvent extends TableStateSnapshot {
  /** @deprecated Use `search`. */
  filter_value: string;
  /** @deprecated Use `page`. */
  page_number: number;
  /** @deprecated Use `pageSize`. */
  page_size: number;
  /** @deprecated Use `sort`. */
  sort_order: SortState | false;
}

export interface PageChangeEvent {
  previousPage: number;
  page: number;
  /** @deprecated Use `previousPage`. */
  previous_page: number;
  /** @deprecated Use `page`. */
  current_page: number;
}

export type RowClickEvent = MouseEvent<HTMLTableRowElement> | KeyboardEvent<HTMLTableRowElement>;

export type RowClickHandler<R extends DataRecord = DataRecord> = (
  event: RowClickEvent,
  record: R,
  rowIndex: number,
) => void;

/** Methods exposed through `ref`. */
export interface DatatableHandle {
  /** Current state (the page is clamped to the existing pages). */
  getState: () => TableStateSnapshot;
  /** Back to the initial (`default*`) state. */
  reset: () => void;
  setPage: (page: number) => void;
  setPageSize: (pageSize: number) => void;
  setSearch: (search: string) => void;
  setSort: (sort: SortState | false) => void;
  exportCsv: () => void;
  exportExcel: () => void;
  print: () => void;
}

export interface ReactDatatableProps<R extends DataRecord = DataRecord> {
  /** Id of the `<table>`; other parts get `<id>-container` etc. Defaults to a unique `useId()`. */
  id?: string;
  /** Extra class for the root container (use `classNames.table` for the `<table>`). */
  className?: string;
  columns: Column<R>[];
  records: R[];
  config?: TableConfig;
  /** Unique key of each row: a record property or a function. Default `'id'`. */
  rowKey?: ColumnKey<R> | ((record: R, index: number) => Key);
  /** Server-side mode: records are rendered as-is, `totalRecords` drives pagination. */
  serverSide?: boolean;
  /** Total number of records on the server (with `serverSide`). */
  totalRecords?: number;
  loading?: boolean;

  /** Controlled 1-based page. */
  page?: number;
  defaultPage?: number;
  /** Controlled page size. */
  pageSize?: number;
  /** Initial page size. Default 10. */
  defaultPageSize?: number;
  /** Controlled sort (`false` = unsorted). */
  sort?: SortState | false;
  defaultSort?: SortState | false;
  /** Controlled search text. */
  search?: string;
  defaultSearch?: string;

  /** Called on every state change with the NEW state and the reason. */
  onChange?: (state: TableChangeEvent, meta: ChangeMeta) => void;
  onPageChange?: (event: PageChangeEvent) => void;
  onPageSizeChange?: (pageSize: number) => void;
  onSortChange?: (sort: SortState | false) => void;
  onSearchChange?: (search: string) => void;
  /** Called when a row is clicked, or activated with Enter/Space. */
  onRowClick?: RowClickHandler<R>;
  /** Custom sort for client-side mode. */
  sortFn?: (column: string, records: R[], order: SortOrder) => R[];

  /** Content rendered at the end of the toolbar, after the export buttons. */
  toolbarActions?: ReactNode;
  /** Buttons rendered after the export buttons. */
  extraButtons?: ExtraButton[];

  /** Extra class names per table part, appended to the built-in ones. */
  classNames?: TableClassNames;
  /** Inline styles per table part. */
  styles?: TableStyles;
  /** Render the BEM classes with no theme applied: the root gets `asrt-unstyled` instead of `asrt`. */
  unstyled?: boolean;
  /** Replace the built-in icons. */
  icons?: Partial<TableIcons>;
  /** Class for each body row; a function receives `(record, index)`. */
  rowClassName?: PerRecord<R, string | undefined>;
  /** Inline style for each body row; a function receives `(record, index)`. */
  rowStyle?: PerRecord<R, CSSProperties | undefined>;
  /** Replaces the "no rows" content. */
  renderEmpty?: () => ReactNode;
  /** Replaces the loading content. */
  renderLoading?: () => ReactNode;

  /** @deprecated Use `serverSide`. */
  dynamic?: boolean;
  /** @deprecated Use `totalRecords`. */
  total_record?: number;
  /** @deprecated Use `onRowClick`. */
  onRowClicked?: RowClickHandler<R>;
  /** @deprecated Use `sortFn`. */
  onSort?: (column: string, records: R[], order: SortOrder) => R[];
  /** @deprecated Use `classNames.thead`. */
  tHeadClassName?: string;
}
