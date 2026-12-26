import { useMemo } from 'react';
import { resolveConfig } from './config/defaultConfig';
import { TableBody, TableFooter, TableHead, TableHeader } from './components';
import { bem } from './components/bem';
import { cx } from './components/cx';
import { StylingContext, type StylingValue } from './components/styling';
import { getPageItems } from './components/pagination/getPageItems';
import { useExport } from './hooks/useExport';
import { useTableData } from './hooks/useTableData';
import { useTableState } from './hooks/useTableState';
import type { DataRecord, ReactDatatableProps } from './types';
import { formatInfo, splitLengthMenu } from './utils/format';

const EMPTY: never[] = [];
const NO_SLOTS = {};

const root = bem('asrt');
const table = bem('asrt-table');

export function ReactDatatable<R extends DataRecord = DataRecord>({
  id = 'as-react-datatable',
  className,
  tHeadClassName = '',
  columns = EMPTY,
  records = EMPTY,
  config: userConfig,
  dynamic = false,
  total_record = 0,
  loading = false,
  extraButtons,
  onChange,
  onPageChange,
  onRowClicked,
  onSort,
  classNames = NO_SLOTS,
  styles = NO_SLOTS,
  unstyled = false,
  icons = NO_SLOTS,
  rowClassName,
  rowStyle,
  renderEmpty,
  renderLoading,
}: ReactDatatableProps<R>) {
  const config = useMemo(() => resolveConfig(userConfig), [userConfig]);
  const styling = useMemo<StylingValue>(
    () => ({ unstyled, classNames, styles, icons }),
    [unstyled, classNames, styles, icons],
  );
  const { state, actions } = useTableState(config, { onChange, onPageChange });

  const data = useTableData({
    records,
    columns,
    dynamic,
    totalRecord: total_record,
    filter: state.filter,
    sort: state.sort,
    pageSize: state.pageSize,
    pageNumber: state.pageNumber,
    onSort,
  });
  const { pages, page } = data;

  const exporter = useExport({
    records: data.processedRecords,
    columns,
    filename: config.filename,
  });

  const rowIndexOf = useMemo(() => {
    const indexes = new Map<R, number>();
    records.forEach((record, index) => {
      if (!indexes.has(record)) indexes.set(record, index);
    });
    return (record: R) => indexes.get(record) ?? -1;
  }, [records]);

  const [menuBefore, menuAfter, hasMenu] = splitLengthMenu(config.language.length_menu);
  const isFirst = page === 1;
  const isLast = pages === 0 || page === pages;
  const info = formatInfo(config.language.info, {
    start: data.start,
    end: data.end,
    total: data.total,
  });

  // Every theme rule is scoped to `.asrt`; unstyled tables render `asrt-unstyled` instead.
  const rootClass = cx(
    unstyled
      ? 'asrt-unstyled'
      : root(null, [
          `theme-${config.theme}`,
          `density-${config.density}`,
          config.sticky_header && 'sticky',
        ]),
    classNames.root,
  );
  const scrollerClass = cx(root('scroller'), classNames.tableWrapper);
  const tableClass = cx(
    className,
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
            before: menuBefore,
            after: menuAfter,
            hasMenu,
            options: config.length_menu,
            pageSize: state.pageSize,
            allValue: dynamic ? total_record : records.length,
            onChange: actions.setPageSize,
          }}
          filter={{
            placeholder: config.language.filter,
            value: state.filter,
            onChange: actions.setFilter,
          }}
          exportButtons={{
            extraButtons,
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
          <table className={tableClass} style={styles.table} id={id}>
            <TableHead
              columns={columns}
              sort={state.sort}
              className={tHeadClassName}
              onSort={(column) => {
                actions.toggleSort(column.key, pages);
              }}
            />
            <TableBody
              columns={columns}
              records={data.pageRecords}
              rowIndexOf={rowIndexOf}
              keyColumn={config.key_column}
              loading={loading}
              loadingText={config.language.loading_text}
              noDataText={config.language.no_data_text}
              onRowClicked={onRowClicked}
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
            showFirst: config.show_first,
            showLast: config.show_last,
            isFirst,
            isLast,
            pageNumber: page,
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

export default ReactDatatable;
