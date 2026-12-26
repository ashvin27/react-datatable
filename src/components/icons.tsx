import type { ReactNode, SVGProps } from 'react';
import { bem } from './bem';

const b = bem('asrt-icon');

function Svg({
  kind,
  children,
  ...props
}: SVGProps<SVGSVGElement> & { kind: string; children: ReactNode }) {
  return (
    <svg
      className={b(null, kind)}
      width="1em"
      height="1em"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  );
}

/** Spreadsheet (Excel export). */
export function ExcelIcon() {
  return (
    <Svg kind="excel">
      <path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" />
      <path d="M14 3v6h6" />
      <path d="m9 13 4 5M13 13l-4 5" />
    </Svg>
  );
}

/** Text file (CSV export). */
export function CsvIcon() {
  return (
    <Svg kind="csv">
      <path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" />
      <path d="M14 3v6h6" />
      <path d="M8 13h8M8 17h6" />
    </Svg>
  );
}

/** Printer. */
export function PrintIcon() {
  return (
    <Svg kind="print">
      <path d="M6 9V3h12v6" />
      <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
      <path d="M6 14h12v7H6z" />
    </Svg>
  );
}

/** Up/down chevrons; the inactive direction is dimmed. */
export function SortIcon({ order }: { order?: 'asc' | 'desc' }) {
  return (
    <Svg kind={`sort-${order ?? 'none'}`} viewBox="0 0 16 16" stroke="none" fill="currentColor">
      <path className={b('up')} d="M8 2.5 12 7H4z" opacity={order === 'desc' ? 0.3 : 1} />
      <path className={b('down')} d="M8 13.5 4 9h8z" opacity={order === 'asc' ? 0.3 : 1} />
    </Svg>
  );
}
