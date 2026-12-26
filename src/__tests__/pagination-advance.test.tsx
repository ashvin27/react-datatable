import { describe, it, expect, vi } from 'vitest';
import { fireEvent } from '@testing-library/react';
import { renderTable, makeRecords, infoText, columnTexts } from './fixtures';

const items = (c: HTMLElement) =>
  Array.from(c.querySelectorAll('.asrt-pagination li')).map((li) => li.textContent);
const item = (c: HTMLElement, text: string) =>
  Array.from(c.querySelectorAll('.asrt-pagination li')).find((li) => li.textContent === text)!;
const click = (c: HTMLElement, text: string) => fireEvent.click(item(c, text).querySelector('a')!);

const advance = { pagination: 'advance' };

describe('advance pagination', () => {
  it('renders all page numbers when few pages', () => {
    const { container } = renderTable({ config: advance });
    expect(items(container)).toEqual(['Previous', '1', '2', '3', 'Next']);
    expect(container.querySelector('.asrt-pagination input')).toBeNull();
  });

  it('marks the active page and disables previous on page 1', () => {
    const { container } = renderTable({ config: advance });
    expect(item(container, '1').className).toBe(
      'asrt-pagination__item asrt-pagination__item--active',
    );
    expect(item(container, '2').className).toBe('asrt-pagination__item');
    expect(item(container, 'Previous').className).toBe(
      'asrt-pagination__item asrt-pagination__item--disabled',
    );
    expect(item(container, 'Next').className).toBe('asrt-pagination__item');
  });

  it('clicking a number navigates and moves the active class', () => {
    const onPageChange = vi.fn();
    const { container } = renderTable({ config: advance, onPageChange });
    click(container, '3');
    expect(infoText(container)).toBe('Showing 21 to 25 of 25 entries');
    expect(item(container, '3').className).toBe(
      'asrt-pagination__item asrt-pagination__item--active',
    );
    expect(item(container, '1').className).toBe('asrt-pagination__item');
    expect(item(container, 'Next').className).toBe(
      'asrt-pagination__item asrt-pagination__item--disabled',
    );
    expect(onPageChange).toHaveBeenCalledWith({
      previousPage: 1,
      page: 3,
      previous_page: 1,
      current_page: 3,
    });
  });

  it('clicking the active page is a no-op', () => {
    const onPageChange = vi.fn();
    const { container } = renderTable({ config: advance, onPageChange });
    click(container, '1');
    expect(onPageChange).not.toHaveBeenCalled();
  });

  it('Previous / Next navigate', () => {
    const { container } = renderTable({ config: advance });
    click(container, 'Next');
    expect(infoText(container)).toBe('Showing 11 to 20 of 25 entries');
    click(container, 'Previous');
    expect(infoText(container)).toBe('Showing 1 to 10 of 25 entries');
  });

  describe('with 200 records (20 pages)', () => {
    const records = makeRecords(200);

    it('page 1: 1..7, ellipsis, last', () => {
      const { container } = renderTable({ records, config: advance });
      expect(items(container)).toEqual([
        'Previous',
        '1',
        '2',
        '3',
        '4',
        '5',
        '6',
        '7',
        '...',
        '20',
        'Next',
      ]);
    });

    it('middle page: first, ellipsis, window of 5, ellipsis, last', () => {
      const { container } = renderTable({ records, config: advance });
      click(container, '7');
      expect(items(container)).toEqual([
        'Previous',
        '1',
        '...',
        '5',
        '6',
        '7',
        '8',
        '9',
        '...',
        '20',
        'Next',
      ]);
      expect(item(container, '7').className).toBe(
        'asrt-pagination__item asrt-pagination__item--active',
      );
      expect(columnTexts(container, 0)[0]).toBe('Name 61');
    });

    it('page 4 still uses the leading layout', () => {
      const { container } = renderTable({ records, config: advance });
      click(container, '4');
      expect(items(container)).toEqual([
        'Previous',
        '1',
        '2',
        '3',
        '4',
        '5',
        '6',
        '7',
        '...',
        '20',
        'Next',
      ]);
    });

    it('page 5 switches to the middle layout', () => {
      const { container } = renderTable({ records, config: advance });
      click(container, '5');
      expect(items(container)).toEqual([
        'Previous',
        '1',
        '...',
        '3',
        '4',
        '5',
        '6',
        '7',
        '...',
        '20',
        'Next',
      ]);
    });

    it('last page: first, ellipsis, 14..20', () => {
      const { container } = renderTable({ records, config: advance });
      click(container, '20');
      expect(items(container)).toEqual([
        'Previous',
        '1',
        '...',
        '14',
        '15',
        '16',
        '17',
        '18',
        '19',
        '20',
        'Next',
      ]);
      expect(infoText(container)).toBe('Showing 191 to 200 of 200 entries');
    });

    it('clicking an ellipsis does nothing', () => {
      const onPageChange = vi.fn();
      const { container } = renderTable({ records, config: advance, onPageChange });
      click(container, '...');
      expect(onPageChange).not.toHaveBeenCalled();
      expect(infoText(container)).toBe('Showing 1 to 10 of 200 entries');
    });
  });

  it('falls back to arrow glyphs when previous/next labels are empty', () => {
    const { container } = renderTable({
      config: {
        pagination: 'advance',
        language: {
          length_menu: 'Show _MENU_ records per page',
          filter: 'Search in records...',
          info: 'Showing _START_ to _END_ of _TOTAL_ entries',
          pagination: { first: 'First', previous: '', next: '', last: 'Last' },
          no_data_text: 'No rows found',
          loading_text: 'Loading...',
        },
      },
    });
    const labels = items(container);
    expect(labels[0]).toBe('◄');
    expect(labels[labels.length - 1]).toBe('►');
  });
});
