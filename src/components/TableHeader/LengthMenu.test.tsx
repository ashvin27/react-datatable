import { describe, it, expect, vi } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import { LengthMenu, type LengthMenuProps } from './LengthMenu';

const base: LengthMenuProps = {
  label: 'Show _MENU_ records per page',
  options: [10, 25, 50],
  pageSize: 25,
  showAll: true,
  allLabel: 'All',
  allValue: 120,
  ariaLabel: 'Records per page',
  onChange: vi.fn(),
};

const optionPairs = (container: HTMLElement) =>
  Array.from(container.querySelectorAll('option')).map((o) => [o.textContent, o.value]);

describe('LengthMenu', () => {
  it('renders before/after text and options plus All', () => {
    const { container } = render(<LengthMenu {...base} />);
    const spans = container.querySelectorAll('.asrt-length-menu__label');
    expect(spans[0]!.textContent).toBe('Show ');
    expect(spans[1]!.textContent).toBe(' records per page');
    expect(optionPairs(container)).toEqual([
      ['10', '10'],
      ['25', '25'],
      ['50', '50'],
      ['All', '120'],
    ]);
    expect(container.querySelector('select')).toHaveAttribute('aria-label', 'Records per page');
  });

  it('localizes or hides the All option', () => {
    const { container, rerender } = render(<LengthMenu {...base} allLabel="Tous" />);
    expect(optionPairs(container).at(-1)).toEqual(['Tous', '120']);
    rerender(<LengthMenu {...base} showAll={false} />);
    expect(optionPairs(container)).toHaveLength(3);
  });

  it('is controlled by pageSize', () => {
    const { container, rerender } = render(<LengthMenu {...base} />);
    const select = container.querySelector('select')!;
    expect(select.value).toBe('25');
    rerender(<LengthMenu {...base} pageSize={120} />);
    expect(select.value).toBe('120');
  });

  it('emits the chosen size as a number', () => {
    const onChange = vi.fn();
    const { container } = render(<LengthMenu {...base} onChange={onChange} />);
    fireEvent.change(container.querySelector('select')!, { target: { value: '120' } });
    expect(onChange).toHaveBeenCalledWith(120);
  });

  it('hides the select when the template has no _MENU_', () => {
    const { container } = render(<LengthMenu {...base} label="Rows" />);
    expect(container.querySelector('select')).toBeNull();
    expect(container.querySelectorAll('.asrt-length-menu__label')).toHaveLength(1);
  });

  it('a function label places the select', () => {
    const { container } = render(
      <LengthMenu {...base} label={(select) => <label>Rows {select} per page</label>} />,
    );
    expect(container.querySelector('label > select')).not.toBeNull();
    expect(container.querySelector('label')).toHaveTextContent('Rows');
  });
});
