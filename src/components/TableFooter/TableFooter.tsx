import type { ResolvedTableConfig } from '../../types';
import { AdvancePagination, type AdvancePaginationProps } from './AdvancePagination';
import { BasicPagination, type BasicPaginationProps } from './BasicPagination';
import { PaginationInfo } from './PaginationInfo';

export interface TableFooterProps {
  id: string;
  config: ResolvedTableConfig;
  /** Already-formatted info text ("Showing 1 to 10 of 25 entries"). */
  info: string;
  basic: BasicPaginationProps;
  advance: AdvancePaginationProps;
}

export function TableFooter({ id, config, info, basic, advance }: TableFooterProps) {
  if (!config.show_info && !config.show_pagination) return null;

  return (
    <div className="row table-foot asrt-table-foot" id={id ? `${id}-table-foot` : ''}>
      <div className="col-md-6">{config.show_info ? <PaginationInfo text={info} /> : null}</div>
      <div className="col-md-6 pull-right text-right">
        {config.show_pagination ? (
          <nav aria-label="Page navigation" className="pull-right">
            <ul className="pagination justify-content-end asrt-pagination">
              {config.pagination === 'basic' ? (
                <BasicPagination {...basic} />
              ) : (
                <AdvancePagination {...advance} />
              )}
            </ul>
          </nav>
        ) : null}
      </div>
    </div>
  );
}

export default TableFooter;
