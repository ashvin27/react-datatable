import type { ReactNode } from 'react';
import { useSlot } from '../styling';

export interface PaginationInfoProps {
  children: ReactNode;
}

/** Renders the info content ("Showing 1 to 10 of 25 entries"). */
export function PaginationInfo({ children }: PaginationInfoProps) {
  const info = useSlot('info', 'asrt-info');
  return (
    <span className={info.className} style={info.style} aria-live="polite">
      {children}
    </span>
  );
}

export default PaginationInfo;
