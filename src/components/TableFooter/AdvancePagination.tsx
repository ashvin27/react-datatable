import type { MouseEvent, ReactNode } from 'react';
import type { PaginationLanguage } from '../../types';
import type { PageItem } from '../pagination/getPageItems';

export interface AdvancePaginationProps {
  /** Page numbers and ellipses to render between Previous and Next. */
  items: PageItem[];
  pageNumber: number;
  isFirst: boolean;
  isLast: boolean;
  language: PaginationLanguage;
  onPrevious: () => void;
  onNext: () => void;
  onGoTo: (page: number) => void;
}

interface ItemProps {
  /** Legacy suffix appended to "page-item " ('' | 'active' | 'disabled '). */
  className?: string;
  active?: boolean;
  disabled?: boolean;
  onActivate?: () => void;
  children: ReactNode;
}

function Item({ className = '', active, disabled, onActivate, children }: ItemProps) {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    if (!disabled) onActivate?.();
  };
  return (
    <li className={'page-item ' + className}>
      {/* Legacy Bootstrap markup: anchors are kept so existing CSS and consumers keep working. */}
      {/* eslint-disable-next-line jsx-a11y/anchor-is-valid */}
      <a
        href="#"
        className="page-link"
        aria-current={active ? 'page' : undefined}
        aria-disabled={disabled ? true : undefined}
        onClick={handleClick}
      >
        {children}
      </a>
    </li>
  );
}

export function AdvancePagination({
  items,
  pageNumber,
  isFirst,
  isLast,
  language,
  onPrevious,
  onNext,
  onGoTo,
}: AdvancePaginationProps) {
  return (
    <>
      <Item
        key="p0"
        className={isFirst ? 'disabled ' : ''}
        disabled={isFirst}
        onActivate={onPrevious}
      >
        {language.previous ? language.previous : <span>&#9668;</span>}
      </Item>
      {items.map((item) => {
        if (item.type === 'ellipsis') {
          return (
            <Item key={item.position === 'start' ? 'f...' : 'l...'} disabled>
              ...
            </Item>
          );
        }
        const active = item.page === pageNumber;
        return (
          <Item
            key={item.page}
            className={active ? 'active' : ''}
            active={active}
            onActivate={() => {
              onGoTo(item.page);
            }}
          >
            {item.page}
          </Item>
        );
      })}
      <Item key="n0" className={isLast ? 'disabled ' : ''} disabled={isLast} onActivate={onNext}>
        {language.next ? language.next : <span>&#9658;</span>}
      </Item>
    </>
  );
}

export default AdvancePagination;
