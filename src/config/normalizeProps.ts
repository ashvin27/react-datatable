import type { Key, ReactNode } from 'react';
import type {
  Column,
  ColumnKey,
  DataRecord,
  ReactDatatableProps,
  RowClickHandler,
  SortOrder,
  SortState,
  TableClassNames,
  TableConfig,
  TableIcons,
} from '../types';
import { getValue } from '../utils/cellValue';
import { warnDeprecated } from '../utils/warn';
import { normalizeSort } from './defaultConfig';

/** A column with every alias resolved: `header` is set, `TrOnlyClassName` is folded in. */
export interface ResolvedColumn<R extends DataRecord = DataRecord> extends Column<R> {
  header: ReactNode;
}

export type RowKey<R> = ColumnKey<R> | ((record: R, index: number) => Key);

/** Props after mapping every deprecated name onto its replacement. */
export interface NormalizedProps<R extends DataRecord> {
  serverSide: boolean;
  totalRecords: number;
  rowKey: RowKey<R>;
  onRowClick: RowClickHandler<R> | undefined;
  sortFn: ((column: string, records: R[], order: SortOrder) => R[]) | undefined;
  defaultPageSize: number;
  defaultSort: SortState | false;
  /** `false` only when the 1.x config explicitly set `button.extra: false`. */
  showExtraButtons: boolean;
  classNames: TableClassNames;
}

function aliased<T>(value: T | undefined, legacy: T | undefined, legacyName: string, name: string) {
  if (legacy !== undefined) warnDeprecated(legacyName, name);
  return value ?? legacy;
}

export function normalizeProps<R extends DataRecord>(
  props: ReactDatatableProps<R>,
  config: TableConfig | undefined,
): NormalizedProps<R> {
  const legacyExtra = config?.button?.extra;
  if (legacyExtra !== undefined) {
    warnDeprecated('button.extra', 'extraButtons (they show whenever the array is non-empty)');
  }
  const thead = aliased(undefined, props.tHeadClassName, 'tHeadClassName', 'classNames.thead');
  const classNames = props.classNames ?? {};

  return {
    serverSide: aliased(props.serverSide, props.dynamic, 'dynamic', 'serverSide') ?? false,
    totalRecords:
      aliased(props.totalRecords, props.total_record, 'total_record', 'totalRecords') ?? 0,
    rowKey: aliased<RowKey<R>>(props.rowKey, config?.key_column, 'key_column', 'rowKey') ?? 'id',
    onRowClick: aliased(props.onRowClick, props.onRowClicked, 'onRowClicked', 'onRowClick'),
    sortFn: aliased(props.sortFn, props.onSort, 'onSort', 'sortFn'),
    defaultPageSize:
      aliased(props.defaultPageSize, config?.page_size, 'page_size', 'defaultPageSize') ?? 10,
    defaultSort:
      aliased(
        props.defaultSort,
        config?.sort === undefined ? undefined : normalizeSort(config.sort),
        'sort',
        'defaultSort',
      ) ?? false,
    showExtraButtons: legacyExtra !== false,
    classNames: thead
      ? { ...classNames, thead: [thead, classNames.thead].filter(Boolean).join(' ') }
      : classNames,
  };
}

export function normalizeColumns<R extends DataRecord>(columns: Column<R>[]): ResolvedColumn<R>[] {
  return columns.map((column) => {
    if (column.text !== undefined) warnDeprecated('column.text', 'column.header');
    if (column.TrOnlyClassName !== undefined) {
      warnDeprecated('column.TrOnlyClassName', 'column.headerClassName');
    }
    const headerClassName =
      [column.headerClassName, column.TrOnlyClassName].filter(Boolean).join(' ') || undefined;
    return { ...column, header: column.header ?? column.text, headerClassName };
  });
}

export function normalizeIcons(icons: Partial<TableIcons>): Partial<TableIcons> {
  const { sort_asc, sort_desc, sort_none } = icons;
  if (sort_asc === undefined && sort_desc === undefined && sort_none === undefined) return icons;
  return {
    ...icons,
    sortAsc: aliased(icons.sortAsc, sort_asc, 'icons.sort_asc', 'icons.sortAsc'),
    sortDesc: aliased(icons.sortDesc, sort_desc, 'icons.sort_desc', 'icons.sortDesc'),
    sortNone: aliased(icons.sortNone, sort_none, 'icons.sort_none', 'icons.sortNone'),
  };
}

/** Resolve the React key of a row; `undefined` when the record has no usable key. */
export function resolveRowKey<R extends DataRecord>(
  rowKey: RowKey<R>,
  record: R,
  index: number,
): Key | undefined {
  const value: unknown =
    typeof rowKey === 'function' ? rowKey(record, index) : getValue(record, rowKey);
  if (typeof value === 'string' || typeof value === 'number') return value;
  if (typeof value === 'bigint') return String(value);
  return undefined;
}
