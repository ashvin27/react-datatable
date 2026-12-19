import { describe, it, expect, vi } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import { LengthMenu, type LengthMenuProps } from './LengthMenu';

const base: LengthMenuProps = {
  before: 'Show ',
  after: ' records per page',
  hasMenu: true,
  options: [10, 25, 50],
  pageSize: 25,
  allValue: 120,
  onChange: vi.fn(),
};

describe('LengthMenu', () => {
  it('renders before/after text and options plus All', () => {
    const { container } = render(<LengthMenu {...base} />);
    const spans = container.querySelectorAll('.asrt-page-length .input-group-text');
    expect(spans[0]!.textContent).toBe('Show ');
    expect(spans[1]!.textContent).toBe(' records per page');
    const opts = Array.from(container.querySelectorAll('option')).map((o) => [
      o.textContent,
      o.value,
    ]);
    expect(opts).toEqual([
      ['10', '10'],
      ['25', '25'],
      ['50', '50'],
      ['All', '120'],
    ]);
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

  it('hides the select when hasMenu is false', () => {
    const { container } = render(<LengthMenu {...base} hasMenu={false} />);
    expect(container.querySelector('select')).toBeNull();
    expect(container.querySelectorAll('.input-group-text')).toHaveLength(2);
  });
});
