import { type MouseEvent, type ReactNode } from 'react';
import { type PaginationLanguage } from '../../types';

export interface BasicPaginationProps {
  language: PaginationLanguage;
  showFirst: boolean;
  showLast: boolean;
  isFirst: boolean;
  isLast: boolean;
  pageNumber: number;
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

interface NavItemProps {
  disabled: boolean;
  onActivate: () => void;
  children: ReactNode;
}

function NavItem({ disabled, onActivate, children }: NavItemProps) {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    if (!disabled) onActivate();
  };
  return (
    <li className={(disabled ? 'disabled ' : '') + 'page-item'}>
      {/* Legacy Bootstrap markup: anchors are kept so existing CSS and consumers keep working. */}
      {/* eslint-disable-next-line jsx-a11y/anchor-is-valid */}
      <a href="#" className="page-link" aria-disabled={disabled || undefined} onClick={handleClick}>
        {children}
      </a>
    </li>
  );
}

export function BasicPagination({
  language,
  showFirst,
  showLast,
  isFirst,
  isLast,
  pageNumber,
  inputValue,
  onFirst,
  onPrevious,
  onNext,
  onLast,
  onInputChange,
  onInputCommit,
}: BasicPaginationProps) {
  return (
    <>
      {showFirst ? (
        <NavItem disabled={isFirst} onActivate={onFirst}>
          {language.first}
        </NavItem>
      ) : null}
      <NavItem disabled={isFirst} onActivate={onPrevious}>
        {language.previous}
      </NavItem>
      <li className="page-item">
        <span className="page-link">
          <input
            style={{
              border: 'none',
              padding: '0',
              maxWidth: '30px',
              textAlign: 'center',
              display: 'inline-block',
            }}
            type="text"
            inputMode="numeric"
            aria-label={`Page ${String(pageNumber)}`}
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
      <NavItem disabled={isLast} onActivate={onNext}>
        {language.next}
      </NavItem>
      {showLast ? (
        <NavItem disabled={isLast} onActivate={onLast}>
          {language.last}
        </NavItem>
      ) : null}
    </>
  );
}

export default BasicPagination;
