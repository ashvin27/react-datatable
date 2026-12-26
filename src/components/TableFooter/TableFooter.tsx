import type { ResolvedTableConfig } from '../../types';
import { bem } from '../bem';
import { useSlot } from '../styling';
import { AdvancePagination, type AdvancePaginationProps } from './AdvancePagination';
import { BasicPagination, type BasicPaginationProps } from './BasicPagination';
import { paginationBem } from './PageItem';
import { PaginationInfo } from './PaginationInfo';

export interface TableFooterProps {
  id: string;
  config: ResolvedTableConfig;
  /** Already-formatted info text ("Showing 1 to 10 of 25 entries"). */
  info: string;
  basic: BasicPaginationProps;
  advance: AdvancePaginationProps;
}

const b = bem('asrt-footer');

export function TableFooter({ id, config, info, basic, advance }: TableFooterProps) {
  const footer = useSlot('footer', b());
  const pagination = useSlot('pagination', paginationBem(null, config.pagination));
  if (!config.show_info && !config.show_pagination) return null;

  return (
    <div className={footer.className} style={footer.style} id={id ? `${id}-table-foot` : ''}>
      <div className={b('start')}>{config.show_info ? <PaginationInfo text={info} /> : null}</div>
      <div className={b('end')}>
        {config.show_pagination ? (
          <nav aria-label="Page navigation" className={b('nav')}>
            <ul className={pagination.className} style={pagination.style}>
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
