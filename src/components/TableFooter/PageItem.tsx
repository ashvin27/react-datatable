import { type MouseEvent, type ReactNode } from 'react';
import { bem } from '../bem';
import { cx } from '../cx';
import { useStyling } from '../styling';

export interface PageItemProps {
  active?: boolean;
  disabled?: boolean;
  /** Accessible label, used when the visible content is an icon. */
  label?: string;
  onActivate?: () => void;
  children: ReactNode;
}

export const paginationBem = bem('asrt-pagination');
const b = paginationBem;

/** One `<li class="asrt-pagination__item"><a class="asrt-pagination__link">` pagination entry. */
export function PageItem({ active, disabled, label, onActivate, children }: PageItemProps) {
  const { classNames, styles } = useStyling();
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    if (!disabled) onActivate?.();
  };
  return (
    <li
      className={cx(b('item', { active, disabled }), classNames.pageItem)}
      style={styles.pageItem}
    >
      {/* Anchors are kept for backward compatibility with consumers that target `a` elements. */}
      {/* eslint-disable-next-line jsx-a11y/anchor-is-valid */}
      <a
        href="#"
        className={cx(b('link'), classNames.pageLink)}
        style={styles.pageLink}
        aria-current={active ? 'page' : undefined}
        aria-disabled={disabled ? true : undefined}
        aria-label={label}
        onClick={handleClick}
      >
        {children}
      </a>
    </li>
  );
}

/** Shows `icon` (labelled with `text`) when given, otherwise `text`, otherwise `fallback`. */
export function pageLabel(icon: ReactNode, text: string, fallback?: ReactNode) {
  if (icon != null) return { content: icon, label: text || undefined };
  return { content: text || fallback, label: undefined };
}
