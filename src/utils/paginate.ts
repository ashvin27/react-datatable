/** The records on 1-based page `pageNumber`. */
export function paginate<R>(records: readonly R[], pageNumber: number, pageSize: number): R[] {
  if (!(pageSize > 0)) return [];
  const page = Number.isFinite(pageNumber) && pageNumber >= 1 ? Math.floor(pageNumber) : 1;
  const start = (page - 1) * pageSize;
  return records.slice(start, start + pageSize);
}

/** Number of pages needed for `total` records; 0 when there are none or pageSize is invalid. */
export function pageCount(total: number, pageSize: number): number {
  if (!(total > 0) || !(pageSize > 0)) return 0;
  return Math.ceil(total / pageSize);
}

/** Clamp `page` into 1..max(pages, 1). NaN becomes 1. */
export function clampPage(page: number, pages: number): number {
  const max = Math.max(Number.isFinite(pages) ? Math.floor(pages) : 1, 1);
  if (Number.isNaN(page)) return 1;
  return Math.min(Math.max(Math.floor(page), 1), max);
}

/** 1-based inclusive start/end of the records shown on a page; start is 0 when total is 0. */
export function pageRange(
  pageNumber: number,
  pageSize: number,
  total: number,
): { start: number; end: number } {
  if (!(total > 0) || !(pageSize > 0)) return { start: 0, end: 0 };
  const start = (pageNumber - 1) * pageSize + 1;
  const end = Math.min(pageNumber * pageSize, total);
  return { start, end };
}
