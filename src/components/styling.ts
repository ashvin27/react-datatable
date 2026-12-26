import { createContext, useContext, type CSSProperties } from 'react';
import type { PerRecord, TableClassNames, TableIcons, TableSlot, TableStyles } from '../types';
import { cx } from './cx';

export interface StylingValue {
  /** When true, the root opts out of the bundled theme (`asrt-unstyled` replaces `asrt`). */
  unstyled: boolean;
  classNames: TableClassNames;
  styles: TableStyles;
  icons: Partial<TableIcons>;
}

export const defaultStyling: StylingValue = {
  unstyled: false,
  classNames: {},
  styles: {},
  icons: {},
};

export const StylingContext = createContext<StylingValue>(defaultStyling);

export function useStyling(): StylingValue {
  return useContext(StylingContext);
}

type ClassPart = string | false | null | undefined;

export interface SlotProps {
  className: string | undefined;
  style: CSSProperties | undefined;
}

/**
 * Class name and style for a table part: the BEM `classes` plus the user's `classNames[slot]`,
 * and `styles[slot]`.
 */
export function useSlot(slot: TableSlot, classes: ClassPart | ClassPart[]): SlotProps {
  const styling = useStyling();
  const parts = Array.isArray(classes) ? classes : [classes];
  const className = cx(...parts, styling.classNames[slot]);
  return { className: className || undefined, style: styling.styles[slot] };
}

export function resolvePerRecord<R, T>(
  value: PerRecord<R, T> | undefined,
  record: R,
  index: number,
): T | undefined {
  if (typeof value === 'function') {
    return (value as (record: R, index: number) => T)(record, index);
  }
  return value;
}

/** Shallow-merges styles, returning `undefined` when nothing is set. */
export function mergeStyles(...styles: (CSSProperties | undefined)[]): CSSProperties | undefined {
  const present = styles.filter((style): style is CSSProperties => Boolean(style));
  if (present.length === 0) return undefined;
  if (present.length === 1) return present[0];
  return Object.assign({}, ...present) as CSSProperties;
}
