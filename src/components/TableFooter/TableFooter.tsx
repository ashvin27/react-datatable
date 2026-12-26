import type { ReactNode } from 'react';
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
  /** Already-formatted info content ("Showing 1 to 10 of 25 entries"). */
  info: ReactNode;
  basic: BasicPaginationProps;
  advance: AdvancePaginationProps;
}

const b = bem('asrt-footer');

export function TableFooter({ id, config, info, basic, advance }: TableFooterProps) {
  const footer = useSlot('footer', b());
  const pagination = useSlot('pagination', paginationBem(null, config.pagination));
  if (!config.showInfo && !config.showPagination) return null;

  return (
    <div className={footer.className} style={footer.style} id={id ? `${id}-table-foot` : ''}>
      <div className={b('start')}>
        {config.showInfo ? <PaginationInfo>{info}</PaginationInfo> : null}
      </div>
      <div className={b('end')}>
        {config.showPagination ? (
          <nav aria-label={config.language.aria.pagination} className={b('nav')}>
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
