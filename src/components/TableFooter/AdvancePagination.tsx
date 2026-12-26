import type { PaginationLanguage } from '../../types';
import type { PageItem as PageEntry } from '../pagination/getPageItems';
import { useStyling } from '../styling';
import { PageItem, pageLabel } from './PageItem';

export interface AdvancePaginationProps {
  /** Page numbers and ellipses to render between Previous and Next. */
  items: PageEntry[];
  pageNumber: number;
  isFirst: boolean;
  isLast: boolean;
  language: PaginationLanguage;
  onPrevious: () => void;
  onNext: () => void;
  onGoTo: (page: number) => void;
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
  const { icons } = useStyling();
  const previous = pageLabel(icons.previous, language.previous, <span>&#9668;</span>);
  const next = pageLabel(icons.next, language.next, <span>&#9658;</span>);
  return (
    <>
      <PageItem key="p0" disabled={isFirst} label={previous.label} onActivate={onPrevious}>
        {previous.content}
      </PageItem>
      {items.map((item) => {
        if (item.type === 'ellipsis') {
          return (
            <PageItem key={item.position === 'start' ? 'f...' : 'l...'} disabled>
              ...
            </PageItem>
          );
        }
        const active = item.page === pageNumber;
        return (
          <PageItem
            key={item.page}
            active={active}
            onActivate={() => {
              onGoTo(item.page);
            }}
          >
            {item.page}
          </PageItem>
        );
      })}
      <PageItem key="n0" disabled={isLast} label={next.label} onActivate={onNext}>
        {next.content}
      </PageItem>
    </>
  );
}

export default AdvancePagination;
