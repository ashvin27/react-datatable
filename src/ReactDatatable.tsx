import {
  forwardRef,
  useId,
  useImperativeHandle,
  useMemo,
  type ForwardedRef,
  type ReactElement,
  type Ref,
} from 'react';
import { resolveConfig } from './config/defaultConfig';
import { normalizeColumns, normalizeIcons, normalizeProps } from './config/normalizeProps';
import { TableBody, TableFooter, TableHead, TableHeader } from './components';
import { bem } from './components/bem';
import { cx } from './components/cx';
import { StylingContext, type StylingValue } from './components/styling';
import { getPageItems } from './components/pagination/getPageItems';
import { useExport } from './hooks/useExport';
import { useTableData } from './hooks/useTableData';
import { useTableState } from './hooks/useTableState';
import type {
  DataRecord,
  DatatableHandle,
  ReactDatatableProps,
  TableIcons,
  TableStyles,
} from './types';
import { formatInfo } from './utils/format';
import { warnOnce } from './utils/warn';

const EMPTY: never[] = [];
const NO_ICONS: Partial<TableIcons> = {};
const NO_STYLES: TableStyles = {};

const root = bem('asrt');
const table = bem('asrt-table');

function ReactDatatableInner<R extends DataRecord = DataRecord>(
  props: ReactDatatableProps<R>,
  ref: ForwardedRef<DatatableHandle>,
) {
  const {
    id: idProp,
    className,
    columns: userColumns = EMPTY,
    records = EMPTY,
    config: userConfig,
    loading = false,
    extraButtons,
    toolbarActions,
    styles = NO_STYLES,
    unstyled = false,
    icons: userIcons = NO_ICONS,
    rowClassName,
    rowStyle,
    renderEmpty,
    renderLoading,
  } = props;

  const autoId = useId();
  const id = idProp ?? autoId;
  const config = useMemo(() => resolveConfig(userConfig), [userConfig]);
  const p = normalizeProps(props, userConfig);
  const allColumns = useMemo(() => normalizeColumns(userColumns), [userColumns]);
  const columns = useMemo(() => allColumns.filter((column) => !column.hidden), [allColumns]);
  const icons = useMemo(() => normalizeIcons(userIcons), [userIcons]);
  const { classNames } = p;
  const styling = useMemo<StylingValue>(
    () => ({ unstyled, classNames, styles, icons }),
    [unstyled, classNames, styles, icons],
  );

  const { state, actions } = useTableState(
    {
      search: props.defaultSearch,
      page: props.defaultPage,
      pageSize: p.defaultPageSize,
      sort: p.defaultSort,
    },
    { search: props.search, page: props.page, pageSize: props.pageSize, sort: props.sort },
    {
      onChange: props.onChange,
      onPageChange: props.onPageChange,
      onPageSizeChange: props.onPageSizeChange,
      onSortChange: props.onSortChange,
      onSearchChange: props.onSearchChange,
    },
  );

  const data = useTableData({
    records,
    columns: allColumns,
    dynamic: p.serverSide,
    totalRecord: p.totalRecords,
    filter: state.filter,
    sort: state.sort,
    pageSize: state.pageSize,
    pageNumber: state.pageNumber,
    onSort: p.sortFn,
  });
  const { pages, page } = data;

  const rowIndexOf = useMemo(() => {
    const indexes = new Map<R, number>();
    records.forEach((record, index) => {
      if (!indexes.has(record)) indexes.set(record, index);
    });
    return (record: R) => indexes.get(record) ?? -1;
  }, [records]);

  const exporter = useExport({
    records: data.processedRecords,
    columns,
    filename: config.export.filename,
    indexOf: rowIndexOf,
  });

  useImperativeHandle(ref, () => ({
    getState: () => ({ search: state.filter, page, pageSize: state.pageSize, sort: state.sort }),
    reset: actions.reset,
    setPage: (target) => {
      actions.goToPage(target, pages);
    },
    setPageSize: actions.setPageSize,
    setSearch: actions.setFilter,
    setSort: (sort) => {
      actions.setSort(sort, pages);
    },
    exportCsv: exporter.exportCsv,
    exportExcel: exporter.exportExcel,
    print: exporter.exportPrint,
  }));

  const allValue = p.serverSide ? p.totalRecords : records.length;
  if (
    config.lengthMenu &&
    !config.lengthMenu.includes(state.pageSize) &&
    !(config.showAllOption && state.pageSize === allValue)
  ) {
    warnOnce(
      'page-size-not-in-menu',
      `Page size ${String(state.pageSize)} is not one of the \`lengthMenu\` options.`,
    );
  }

  const isFirst = page === 1;
  const isLast = pages === 0 || page === pages;
  const infoParts = { start: data.start, end: data.end, total: data.total };
  const { info: infoLanguage } = config.language;
  const info =
    typeof infoLanguage === 'function'
      ? infoLanguage(infoParts)
      : formatInfo(infoLanguage, infoParts);
  const searchDebounce = config.searchDebounce ?? (p.serverSide ? 300 : 0);

  // Every theme rule is scoped to `.asrt`; unstyled tables render `asrt-unstyled` instead.
  const rootClass = cx(
    unstyled
      ? 'asrt-unstyled'
      : root(null, [
          `theme-${config.theme}`,
          `density-${config.density}`,
          config.stickyHeader && 'sticky',
        ]),
    className,
    classNames.root,
  );
  const scrollerClass = cx(root('scroller'), classNames.tableWrapper);
  const tableClass = cx(
    table(null, [
      config.bordered && 'bordered',
      config.striped && 'striped',
      config.hover && 'hover',
    ]),
    classNames.table,
  );

  const goPrevious = () => {
    actions.goToPage(page - 1, pages);
  };
  const goNext = () => {
    actions.goToPage(page + 1, pages);
  };

  return (
    <StylingContext.Provider value={styling}>
      <div className={rootClass} style={styles.root} id={id ? `${id}-container` : ''}>
        <TableHeader
          id={id}
          config={config}
          lengthMenu={{
            label: config.language.lengthMenu,
            pageSize: state.pageSize,
            showAll: config.showAllOption,
            allLabel: config.language.all,
            allValue,
            ariaLabel: config.language.aria.pageSize,
            onChange: actions.setPageSize,
          }}
          filter={{
            placeholder: config.language.searchPlaceholder,
            label: config.language.aria.search,
            value: state.filter,
            onChange: actions.setFilter,
            debounce: searchDebounce,
          }}
          exportButtons={{
            extraButtons: p.showExtraButtons ? extraButtons : undefined,
            actions: toolbarActions,
            onExcel: exporter.exportExcel,
            onCsv: exporter.exportCsv,
            onPrint: exporter.exportPrint,
          }}
        />
        <div
          className={scrollerClass}
          style={styles.tableWrapper}
          id={id ? `${id}-table-body` : ''}
        >
          <table className={tableClass} style={styles.table} id={id || undefined}>
            <TableHead
              columns={columns}
              sort={state.sort}
              onSort={(column) => {
                actions.toggleSort(column.key, pages);
              }}
            />
            <TableBody
              columns={columns}
              records={data.pageRecords}
              rowIndexOf={rowIndexOf}
              rowKey={p.rowKey}
              loading={loading}
              loadingText={config.language.loading}
              noDataText={config.language.noData}
              onRowClick={p.onRowClick}
              rowClassName={rowClassName}
              rowStyle={rowStyle}
              renderEmpty={renderEmpty}
              renderLoading={renderLoading}
            />
          </table>
        </div>
        <TableFooter
          id={id}
          config={config}
          info={info}
          basic={{
            language: config.language.pagination,
            showFirst: config.showFirst,
            showLast: config.showLast,
            isFirst,
            isLast,
            pageNumber: page,
            inputLabel: config.language.aria.pageInput,
            inputValue: state.tempPage ?? page,
            onFirst: () => {
              actions.goToPage(1, pages);
            },
            onPrevious: goPrevious,
            onNext: goNext,
            onLast: () => {
              actions.goToPage(pages, pages);
            },
            onInputChange: actions.setTempPage,
            onInputCommit: (value) => {
              actions.commitTempPage(value, pages);
            },
          }}
          advance={{
            items: getPageItems(page, pages),
            pageNumber: page,
            isFirst,
            isLast,
            language: config.language.pagination,
            onPrevious: goPrevious,
            onNext: goNext,
            onGoTo: (target) => {
              actions.goToPage(target, pages);
            },
          }}
        />
      </div>
    </StylingContext.Provider>
  );
}

/**
 * jQuery-DataTables-style table: pagination, sorting, search and export from one component.
 * Pass a `ref` to get a `DatatableHandle` (reset, setPage, exportCsv, ...).
 */
export const ReactDatatable = forwardRef(ReactDatatableInner) as (<
  R extends DataRecord = DataRecord,
>(
  props: ReactDatatableProps<R> & { ref?: Ref<DatatableHandle> },
) => ReactElement) & { displayName?: string };

ReactDatatable.displayName = 'ReactDatatable';

export default ReactDatatable;
