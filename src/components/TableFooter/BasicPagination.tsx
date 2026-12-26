import { type PaginationLanguage } from '../../types';
import { cx } from '../cx';
import { useStyling } from '../styling';
import { PageItem, pageLabel, paginationBem as b } from './PageItem';

export interface BasicPaginationProps {
  language: PaginationLanguage;
  showFirst: boolean;
  showLast: boolean;
  isFirst: boolean;
  isLast: boolean;
  pageNumber: number;
  /** Accessible label of the page input; `_PAGE_` is replaced by the current page. */
  inputLabel: string;
  /** Value shown in the page input (the pending typed value, or the current page). */
  inputValue: string | number;
  onFirst: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onLast: () => void;
  onInputChange: (value: string) => void;
  /** Called on Enter and on blur with the input's current value. */
  onInputCommit: (value: string) => void;
}

export function BasicPagination({
  language,
  showFirst,
  showLast,
  isFirst,
  isLast,
  pageNumber,
  inputLabel,
  inputValue,
  onFirst,
  onPrevious,
  onNext,
  onLast,
  onInputChange,
  onInputCommit,
}: BasicPaginationProps) {
  const { classNames, styles, icons } = useStyling();
  const first = pageLabel(icons.first, language.first);
  const previous = pageLabel(icons.previous, language.previous);
  const next = pageLabel(icons.next, language.next);
  const last = pageLabel(icons.last, language.last);
  return (
    <>
      {showFirst ? (
        <PageItem disabled={isFirst} label={first.label} onActivate={onFirst}>
          {first.content}
        </PageItem>
      ) : null}
      <PageItem disabled={isFirst} label={previous.label} onActivate={onPrevious}>
        {previous.content}
      </PageItem>
      <li className={cx(b('item', 'input'), classNames.pageItem)} style={styles.pageItem}>
        <span className={cx(b('link'), classNames.pageLink)} style={styles.pageLink}>
          <input
            className={b('input')}
            type="text"
            inputMode="numeric"
            aria-label={inputLabel.replace(/_PAGE_/g, String(pageNumber))}
            value={inputValue}
            onChange={(event) => {
              onInputChange(event.target.value);
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter') onInputCommit(event.currentTarget.value);
            }}
            onBlur={(event) => {
              onInputCommit(event.target.value);
            }}
          />
        </span>
      </li>
      <PageItem disabled={isLast} label={next.label} onActivate={onNext}>
        {next.content}
      </PageItem>
      {showLast ? (
        <PageItem disabled={isLast} label={last.label} onActivate={onLast}>
          {last.content}
        </PageItem>
      ) : null}
    </>
  );
}

export default BasicPagination;
