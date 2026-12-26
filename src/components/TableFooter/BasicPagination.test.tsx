import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { BasicPagination, type BasicPaginationProps } from './BasicPagination';

function setup(props: Partial<BasicPaginationProps> = {}) {
  const handlers = {
    onFirst: vi.fn(),
    onPrevious: vi.fn(),
    onNext: vi.fn(),
    onLast: vi.fn(),
    onInputChange: vi.fn(),
    onInputCommit: vi.fn(),
  };
  const utils = render(
    <ul>
      <BasicPagination
        language={{ first: 'First', previous: 'Previous', next: 'Next', last: 'Last' }}
        showFirst
        showLast
        isFirst
        isLast={false}
        pageNumber={1}
        inputLabel="Page _PAGE_"
        inputValue={1}
        {...handlers}
        {...props}
      />
    </ul>,
  );
  const li = (text: string) => screen.getByText(text).closest('li')!;
  const input = utils.container.querySelector('input')!;
  return { ...utils, ...handlers, li, input };
}

describe('BasicPagination', () => {
  it('renders the same items and classes', () => {
    const { container, li, input } = setup();
    expect(Array.from(container.querySelectorAll('li')).map((l) => l.textContent)).toEqual([
      'First',
      'Previous',
      '',
      'Next',
      'Last',
    ]);
    expect(li('First').className).toBe('asrt-pagination__item asrt-pagination__item--disabled');
    expect(li('Previous').className).toBe('asrt-pagination__item asrt-pagination__item--disabled');
    expect(li('Next').className).toBe('asrt-pagination__item');
    expect(screen.getByText('First')).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByText('Next')).not.toHaveAttribute('aria-disabled');
    expect(input.closest('span.asrt-pagination__link')).not.toBeNull();
    expect(input.value).toBe('1');
  });

  it('does not call handlers for disabled items', () => {
    const { onFirst, onPrevious, onNext } = setup();
    fireEvent.click(screen.getByText('First'));
    fireEvent.click(screen.getByText('Previous'));
    fireEvent.click(screen.getByText('Next'));
    expect(onFirst).not.toHaveBeenCalled();
    expect(onPrevious).not.toHaveBeenCalled();
    expect(onNext).toHaveBeenCalledTimes(1);
  });

  it('typing calls onInputChange; Enter commits', () => {
    const { input, onInputChange, onInputCommit } = setup({ inputValue: '3' });
    fireEvent.change(input, { target: { value: '4' } });
    expect(onInputChange).toHaveBeenCalledWith('4');
    fireEvent.keyDown(input, { key: 'a' });
    expect(onInputCommit).not.toHaveBeenCalled();
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(onInputCommit).toHaveBeenCalledWith('3');
  });

  it('blur commits', () => {
    const { input, onInputCommit } = setup({ inputValue: '2' });
    fireEvent.blur(input);
    expect(onInputCommit).toHaveBeenCalledWith('2');
  });

  it('showFirst / showLast false hide those items', () => {
    const { container } = setup({ showFirst: false, showLast: false });
    expect(Array.from(container.querySelectorAll('li')).map((l) => l.textContent)).toEqual([
      'Previous',
      '',
      'Next',
    ]);
  });
});
