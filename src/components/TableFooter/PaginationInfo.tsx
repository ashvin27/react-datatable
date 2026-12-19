export interface PaginationInfoProps {
  text: string;
}

/** Renders the info text as a bare text node (no wrapper), matching the legacy markup. */
export function PaginationInfo({ text }: PaginationInfoProps) {
  return <>{text}</>;
}

export default PaginationInfo;
