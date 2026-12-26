import { describe, it, expect, vi } from 'vitest';
import { screen, fireEvent } from '@testing-library/react';
import { renderTable, columnTexts, infoText, bodyRows } from './fixtures';

const li = (text: string) => screen.getByText(text).closest('li')!;
const pageInput = (c: HTMLElement) => c.querySelector<HTMLInputElement>('.asrt-pagination input')!;

describe('basic pagination', () => {
  it('renders First/Previous/input/Next/Last', () => {
    const { container } = renderTable();
    const items = Array.from(container.querySelectorAll('.asrt-pagination li'));
    expect(items.map((i) => i.textContent)).toEqual(['First', 'Previous', '', 'Next', 'Last']);
    expect(pageInput(container).value).toBe('1');
  });

  it('disables First/Previous on page 1 only', () => {
    renderTable();
    expect(li('First').className).toBe('asrt-pagination__item asrt-pagination__item--disabled');
    expect(li('Previous').className).toBe('asrt-pagination__item asrt-pagination__item--disabled');
    expect(li('Next').className).toBe('asrt-pagination__item');
    expect(li('Last').className).toBe('asrt-pagination__item');
  });

  it('Next / Previous navigate', () => {
    const { container } = renderTable();
    fireEvent.click(screen.getByText('Next'));
    expect(infoText(container)).toBe('Showing 11 to 20 of 25 entries');
    expect(columnTexts(container, 0)[0]).toBe('kilo');
    expect(pageInput(container).value).toBe('2');
    expect(li('First').className).toBe('asrt-pagination__item');
    fireEvent.click(screen.getByText('Previous'));
    expect(infoText(container)).toBe('Showing 1 to 10 of 25 entries');
  });

  it('Last / First navigate and disable at the end', () => {
    const { container } = renderTable();
    fireEvent.click(screen.getByText('Last'));
    expect(infoText(container)).toBe('Showing 21 to 25 of 25 entries');
    expect(bodyRows(container)).toHaveLength(5);
    expect(li('Next').className).toBe('asrt-pagination__item asrt-pagination__item--disabled');
    expect(li('Last').className).toBe('asrt-pagination__item asrt-pagination__item--disabled');
    fireEvent.click(screen.getByText('First'));
    expect(infoText(container)).toBe('Showing 1 to 10 of 25 entries');
  });

  it('clicks at bounds are no-ops and do not fire onPageChange', () => {
    const onPageChange = vi.fn();
    const { container } = renderTable({ onPageChange });
    fireEvent.click(screen.getByText('Previous'));
    fireEvent.click(screen.getByText('First'));
    expect(onPageChange).not.toHaveBeenCalled();
    fireEvent.click(screen.getByText('Last'));
    onPageChange.mockClear();
    fireEvent.click(screen.getByText('Next'));
    fireEvent.click(screen.getByText('Last'));
    expect(onPageChange).not.toHaveBeenCalled();
    expect(infoText(container)).toBe('Showing 21 to 25 of 25 entries');
  });

  it('onPageChange receives { previous_page, current_page }', () => {
    const onPageChange = vi.fn();
    renderTable({ onPageChange });
    fireEvent.click(screen.getByText('Next'));
    expect(onPageChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ previous_page: 1, current_page: 2 }),
    );
    fireEvent.click(screen.getByText('Last'));
    expect(onPageChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ previous_page: 2, current_page: 3 }),
    );
    fireEvent.click(screen.getByText('First'));
    expect(onPageChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ previous_page: 3, current_page: 1 }),
    );
  });

  it('typing in the page input is temporary until Enter', () => {
    const { container } = renderTable();
    const input = pageInput(container);
    fireEvent.change(input, { target: { value: '3' } });
    expect(input.value).toBe('3');
    expect(infoText(container)).toBe('Showing 1 to 10 of 25 entries');
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(infoText(container)).toBe('Showing 21 to 25 of 25 entries');
    expect(input.value).toBe('3');
  });

  it('other keys do not navigate', () => {
    const { container } = renderTable();
    const input = pageInput(container);
    fireEvent.change(input, { target: { value: '2' } });
    fireEvent.keyDown(input, { key: 'a' });
    expect(infoText(container)).toBe('Showing 1 to 10 of 25 entries');
  });

  it('blur navigates to the typed page', () => {
    const onPageChange = vi.fn();
    const { container } = renderTable({ onPageChange });
    const input = pageInput(container);
    fireEvent.change(input, { target: { value: '2' } });
    fireEvent.blur(input);
    expect(infoText(container)).toBe('Showing 11 to 20 of 25 entries');
    expect(onPageChange).toHaveBeenCalledWith(
      expect.objectContaining({ previous_page: 1, current_page: 2 }),
    );
  });

  it('blur on the current page is a no-op', () => {
    const onPageChange = vi.fn();
    const { container } = renderTable({ onPageChange });
    fireEvent.blur(pageInput(container));
    expect(onPageChange).not.toHaveBeenCalled();
  });

  it('out-of-range page input is clamped to the last / first page', () => {
    const onPageChange = vi.fn();
    const { container } = renderTable({ onPageChange });
    const input = pageInput(container);
    fireEvent.change(input, { target: { value: '9' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(infoText(container)).toBe('Showing 21 to 25 of 25 entries');
    expect(input.value).toBe('3');
    expect(onPageChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ previous_page: 1, current_page: 3 }),
    );
    fireEvent.change(input, { target: { value: '-4' } });
    fireEvent.blur(input);
    expect(infoText(container)).toBe('Showing 1 to 10 of 25 entries');
    expect(input.value).toBe('1');
  });

  it('non-numeric page input is ignored and the input resets', () => {
    const onPageChange = vi.fn();
    const onChange = vi.fn();
    const { container } = renderTable({ onPageChange, onChange });
    const input = pageInput(container);
    fireEvent.click(screen.getByText('Next'));
    onPageChange.mockClear();
    onChange.mockClear();
    fireEvent.change(input, { target: { value: 'abc' } });
    expect(input.value).toBe('abc');
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(input.value).toBe('2');
    fireEvent.change(input, { target: { value: '' } });
    fireEvent.blur(input);
    expect(input.value).toBe('2');
    expect(infoText(container)).toBe('Showing 11 to 20 of 25 entries');
    expect(onPageChange).not.toHaveBeenCalled();
    expect(onChange).not.toHaveBeenCalled();
  });

  it('show_first / show_last false hide those items', () => {
    const { container } = renderTable({ config: { show_first: false, show_last: false } });
    const items = Array.from(container.querySelectorAll('.asrt-pagination li'));
    expect(items.map((i) => i.textContent)).toEqual(['Previous', '', 'Next']);
    expect(screen.queryByText('First')).toBeNull();
    expect(screen.queryByText('Last')).toBeNull();
  });
});
