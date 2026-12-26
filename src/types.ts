import type { CSSProperties, MouseEvent, ReactNode } from 'react';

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

export interface Column<R extends DataRecord = DataRecord> {
  /** Record property shown in the cell (also the sort/filter key). */
  key: string;
  /** Header text. */
  text: string;
  sortable?: boolean;
  width?: string | number;
  align?: Align;
  /** Custom cell renderer. `index` is the record's index in the original `records` array. */
  cell?: (record: R, index: number) => ReactNode;
  /** Plain value used for CSV/Excel/print export. Falls back to `record[key]`. */
  exportValue?: (record: R, index: number) => string | number | null | undefined;
  /** Class applied to body cells; a function receives `(record, index)`. */
  className?: PerRecord<R, string | undefined>;
  /** Inline style applied to body cells; a function receives `(record, index)`. */
  style?: PerRecord<R, CSSProperties | undefined>;
  /** Class applied to the header cell only. */
  headerClassName?: string;
  /** Inline style applied to the header cell only. */
  headerStyle?: CSSProperties;
  /** Legacy alias of `headerClassName` (both are applied when set). */
  TrOnlyClassName?: string;
}

export interface PaginationLanguage {
  first: string;
  previous: string;
  next: string;
  last: string;
}

export interface ButtonLanguage {
  excel: string;
  csv: string;
  print: string;
}

export interface Language {
  /** `_MENU_` is replaced by the page-size select. */
  length_menu: string;
  filter: string;
  /** Supports `_START_`, `_END_`, `_TOTAL_`. */
  info: string;
  pagination: PaginationLanguage;
  no_data_text: string;
  loading_text: string;
  /** Titles / accessible labels of the export buttons. */
  button: ButtonLanguage;
}

export interface ButtonConfig {
  excel: boolean;
  print: boolean;
  csv: boolean;
  extra: boolean;
}

export type PaginationType = 'basic' | 'advance';

export type TableTheme = 'light' | 'dark' | 'auto';

export type TableDensity = 'compact' | 'normal' | 'comfortable';

/** Fully resolved config (all defaults applied). */
export interface ResolvedTableConfig {
  button: ButtonConfig;
  filename: string;
  key_column: string;
  language: Language;
  length_menu: number[];
  show_length_menu: boolean;
  show_filter: boolean;
  show_pagination: boolean;
  show_info: boolean;
  show_first: boolean;
  show_last: boolean;
  pagination: PaginationType;
  page_size: number;
  sort: SortState | false;
  /** Color scheme of the bundled stylesheet; `auto` follows `prefers-color-scheme`. */
  theme: TableTheme;
  /** Cell padding / control size of the bundled stylesheet. */
  density: TableDensity;
  striped: boolean;
  bordered: boolean;
  hover: boolean;
  /** Keep the header row visible while the table body scrolls. */
  sticky_header: boolean;
}

/** Config accepted from users: everything optional, nested objects deep-merged with defaults. */
export interface TableConfig extends Partial<
  Omit<ResolvedTableConfig, 'button' | 'language' | 'sort' | 'pagination' | 'theme' | 'density'>
> {
  button?: Partial<ButtonConfig>;
  language?: Partial<Omit<Language, 'pagination' | 'button'>> & {
    pagination?: Partial<PaginationLanguage>;
    button?: Partial<ButtonLanguage>;
  };
  sort?: { column: string; order: SortOrder | (string & {}) } | false;
  pagination?: PaginationType | (string & {});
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
  sort_asc: ReactNode;
  sort_desc: ReactNode;
  sort_none: ReactNode;
  first: ReactNode;
  previous: ReactNode;
  next: ReactNode;
  last: ReactNode;
}

export interface ExtraButton {
  className?: string;
  title?: string;
  children?: ReactNode;
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  onDoubleClick?: (event: MouseEvent<HTMLButtonElement>) => void;
}

/** Payload passed to `onChange`, always reflecting the NEW state. */
export interface TableChangeEvent {
  filter_value: string;
  page_number: number;
  page_size: number;
  sort_order: SortState | false;
}

export interface PageChangeEvent {
  previous_page: number;
  current_page: number;
}

export interface ReactDatatableProps<R extends DataRecord = DataRecord> {
  id?: string;
  /** Extra class for the `<table>`, appended to its `asrt-table` BEM classes. */
  className?: string;
  /** Extra class for the `<thead>`. */
  tHeadClassName?: string;
  columns: Column<R>[];
  records: R[];
  config?: TableConfig;
  /** Server-side mode: records are rendered as-is, `total_record` drives pagination. */
  dynamic?: boolean;
  total_record?: number;
  loading?: boolean;
  extraButtons?: ExtraButton[];
  onChange?: (data: TableChangeEvent) => void;
  onPageChange?: (data: PageChangeEvent) => void;
  onRowClicked?: (event: MouseEvent<HTMLTableRowElement>, record: R, rowIndex: number) => void;
  /** Custom sort for client-side mode. */
  onSort?: (column: string, records: R[], order: SortOrder) => R[];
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
}
