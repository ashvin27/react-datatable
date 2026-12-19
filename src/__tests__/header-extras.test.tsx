import { describe, it, expect, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderTable, columns } from './fixtures';

const hiddenControls = {
  show_filter: false,
  show_length_menu: false,
  button: { excel: false, csv: false, print: false },
};

describe('header with only extra buttons', () => {
  it('renders extra buttons when every other header control is hidden', async () => {
    const onClick = vi.fn();
    const { container } = renderTable({
      config: { ...hiddenControls, button: { ...hiddenControls.button, extra: true } },
      extraButtons: [{ title: 'Refresh', children: 'Refresh', onClick }],
    });
    expect(container.querySelector('.asrt-table-head')).not.toBeNull();
    await userEvent.click(screen.getByTitle('Refresh'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('still renders nothing when extra is enabled but no buttons are given', () => {
    const { container } = renderTable({
      config: { ...hiddenControls, button: { ...hiddenControls.button, extra: true } },
    });
    expect(container.querySelector('.asrt-table-head')).toBeNull();
  });
});

describe('column width', () => {
  it('applies width to the header cell, numbers as px', () => {
    const first = columns[0];
    if (!first) throw new Error('fixture has no columns');
    const { container } = renderTable({
      columns: [
        { ...first, width: 120 },
        { key: 'address', text: 'Address', width: '30%', sortable: true },
      ],
    });
    const ths = container.querySelectorAll('thead th');
    expect((ths[0] as HTMLElement).style.width).toBe('120px');
    expect((ths[1] as HTMLElement).style.width).toBe('30%');
  });

  it('sets no inline style when width is not given', () => {
    const { container } = renderTable();
    const th = container.querySelector('thead th');
    expect(th?.getAttribute('style')).toBeNull();
  });
});
