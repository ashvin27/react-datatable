import { useSlot } from '../styling';

export interface PaginationInfoProps {
  text: string;
}

/** Renders the info text ("Showing 1 to 10 of 25 entries"). */
export function PaginationInfo({ text }: PaginationInfoProps) {
  const info = useSlot('info', 'asrt-info');
  return (
    <span className={info.className} style={info.style} aria-live="polite">
      {text}
    </span>
  );
}

export default PaginationInfo;
