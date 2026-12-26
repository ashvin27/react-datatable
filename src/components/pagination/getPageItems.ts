export type PageItem =
  { type: 'page'; page: number } | { type: 'ellipsis'; position: 'start' | 'end' };

/** Page buttons and ellipses for advanced pagination (no prev/next), same layout as AdvancePagination. */
export function getPageItems(page: number, pages: number, step = 2): PageItem[] {
  const size = pages;
  const items: PageItem[] = [];
  const add = (from: number, to: number) => {
    for (let i = from; i < to; i++) items.push({ type: 'page', page: i });
  };
  const last = () => {
    items.push({ type: 'ellipsis', position: 'end' });
    items.push({ type: 'page', page: size });
  };
  const first = () => {
    items.push({ type: 'page', page: 1 });
    items.push({ type: 'ellipsis', position: 'start' });
  };

  if (size < step * 2 + 6) {
    add(1, size + 1);
  } else if (page < step * 2 + 1) {
    add(1, step * 2 + 4);
    last();
  } else if (page > size - step * 2) {
    first();
    add(size - step * 2 - 2, size + 1);
  } else {
    first();
    add(page - step, page + step + 1);
    last();
  }
  return items;
}
