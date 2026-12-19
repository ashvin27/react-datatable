import { useMemo } from 'react';
import { resolveConfig } from './config/defaultConfig';
import { TableBody, TableFooter, TableHead, TableHeader } from './components';
import { getPageItems } from './components/pagination/getPageItems';
import { useExport } from './hooks/useExport';
import { useTableData } from './hooks/useTableData';
import { useTableState } from './hooks/useTableState';
import type { DataRecord, ReactDatatableProps } from './types';
import { formatInfo, splitLengthMenu } from './utils/format';

const EMPTY: never[] = [];

export function ReactDatatable<R extends DataRecord = DataRecord>({
  id = 'as-react-datatable',
  className = 'table table-bordered table-striped',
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
}: ReactDatatableProps<R>) {
  const config = useMemo(() => resolveConfig(userConfig), [userConfig]);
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

  const goPrevious = () => {
    actions.goToPage(page - 1, pages);
  };
  const goNext = () => {
    actions.goToPage(page + 1, pages);
  };

  return (
    <div className="as-react-table" id={id ? `${id}-container` : ''}>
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
      <div className="row table-body asrt-table-body" id={id ? `${id}-table-body` : ''}>
        <div className="col-md-12">
          <table className={className} id={id}>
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
            />
          </table>
        </div>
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
  );
}

export default ReactDatatable;
