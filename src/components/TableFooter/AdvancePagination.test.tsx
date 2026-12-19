import { describe, it, expect, vi } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import { AdvancePagination, type AdvancePaginationProps } from './AdvancePagination';
import type { PageItem } from '../pagination/getPageItems';

const items: PageItem[] = [
  { type: 'page', page: 1 },
  { type: 'ellipsis', position: 'start' },
  { type: 'page', page: 4 },
  { type: 'page', page: 5 },
  { type: 'page', page: 6 },
  { type: 'ellipsis', position: 'end' },
  { type: 'page', page: 10 },
];

function setup(props: Partial<AdvancePaginationProps> = {}) {
  const handlers = { onPrevious: vi.fn(), onNext: vi.fn(), onGoTo: vi.fn() };
  const utils = render(
    <ul>
      <AdvancePagination
        items={items}
        pageNumber={5}
        isFirst={false}
        isLast={false}
        language={{ first: 'First', previous: 'Previous', next: 'Next', last: 'Last' }}
        {...handlers}
        {...props}
      />
    </ul>,
  );
  const lis = () => Array.from(utils.container.querySelectorAll('li'));
  const li = (text: string) => lis().find((l) => l.textContent === text)!;
  return { ...utils, ...handlers, lis, li };
}

describe('AdvancePagination', () => {
  it('renders Previous, the given items, and Next', () => {
    const { lis } = setup();
    expect(lis().map((l) => l.textContent)).toEqual([
      'Previous',
      '1',
      '...',
      '4',
      '5',
      '6',
      '...',
      '10',
      'Next',
    ]);
  });

  it('keeps legacy class strings and marks the active page', () => {
    const { li } = setup({ isFirst: true });
    expect(li('5').className).toBe('page-item active');
    expect(li('5').querySelector('a')).toHaveAttribute('aria-current', 'page');
    expect(li('4').className).toBe('page-item ');
    expect(li('4').querySelector('a')).not.toHaveAttribute('aria-current');
    expect(li('Previous').className).toBe('page-item disabled ');
    expect(li('Next').className).toBe('page-item ');
  });

  it('clicking a page calls onGoTo; disabled prev does nothing', () => {
    const { li, onGoTo, onPrevious, onNext } = setup({ isFirst: true });
    fireEvent.click(li('10').querySelector('a')!);
    expect(onGoTo).toHaveBeenCalledWith(10);
    fireEvent.click(li('Previous').querySelector('a')!);
    expect(onPrevious).not.toHaveBeenCalled();
    fireEvent.click(li('Next').querySelector('a')!);
    expect(onNext).toHaveBeenCalledTimes(1);
  });

  it('falls back to arrow glyphs when previous/next labels are empty', () => {
    const { lis } = setup({
      items: [{ type: 'page', page: 1 }],
      language: { first: '', previous: '', next: '', last: '' },
    });
    expect(lis().map((l) => l.textContent)).toEqual(['◄', '1', '►']);
  });
});
