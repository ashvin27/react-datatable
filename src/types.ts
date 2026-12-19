import type { MouseEvent, ReactNode } from 'react';

/** A single table row. Kept loose on purpose: records are user data. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type DataRecord = Record<string, any>;

export type SortOrder = 'asc' | 'desc';

export interface SortState {
  column: string;
  order: SortOrder;
}

export type Align = 'left' | 'center' | 'right' | (string & {});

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
  /** Class applied to body cells. */
  className?: string;
  /** Class applied to the header cell only. */
  TrOnlyClassName?: string;
}

export interface PaginationLanguage {
  first: string;
  previous: string;
  next: string;
  last: string;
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
}

export interface ButtonConfig {
  excel: boolean;
  print: boolean;
  csv: boolean;
  extra: boolean;
}

export type PaginationType = 'basic' | 'advance';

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
}

/** Config accepted from users: everything optional, nested objects deep-merged with defaults. */
export interface TableConfig extends Partial<
  Omit<ResolvedTableConfig, 'button' | 'language' | 'sort' | 'pagination'>
> {
  button?: Partial<ButtonConfig>;
  language?: Partial<Omit<Language, 'pagination'>> & { pagination?: Partial<PaginationLanguage> };
  sort?: { column: string; order: SortOrder | (string & {}) } | false;
  pagination?: PaginationType | (string & {});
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
  className?: string;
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
}
