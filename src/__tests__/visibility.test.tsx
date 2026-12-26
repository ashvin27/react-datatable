import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { renderTable, infoText } from './fixtures';

describe('visibility flags', () => {
  it('show_filter false hides the search input', () => {
    const { container } = renderTable({ config: { show_filter: false } });
    expect(screen.queryByPlaceholderText('Search in records...')).toBeNull();
    expect(container.querySelector('.asrt-filter')).toBeNull();
    expect(container.querySelector('.asrt-length-menu')).not.toBeNull();
  });

  it('show_length_menu false hides the length menu', () => {
    const { container } = renderTable({ config: { show_length_menu: false } });
    expect(container.querySelector('.asrt-length-menu')).toBeNull();
    expect(container.querySelector('.asrt-filter')).not.toBeNull();
  });

  it('show_pagination false hides pagination but keeps info', () => {
    const { container } = renderTable({ config: { show_pagination: false } });
    expect(container.querySelector('.asrt-pagination')).toBeNull();
    expect(infoText(container)).toBe('Showing 1 to 10 of 25 entries');
  });

  it('show_info false hides info but keeps pagination', () => {
    const { container } = renderTable({ config: { show_info: false } });
    expect(screen.queryByText(/Showing/)).toBeNull();
    expect(container.querySelector('.asrt-pagination')).not.toBeNull();
  });

  it('header renders nothing when length menu, filter and buttons are all hidden', () => {
    const { container } = renderTable({ config: { show_length_menu: false, show_filter: false } });
    expect(container.querySelector('.asrt-toolbar')).toBeNull();
    expect(container.querySelector('#as-react-datatable-table-head')).toBeNull();
  });

  it('header still renders when only a button is enabled', () => {
    const { container } = renderTable({
      config: { show_length_menu: false, show_filter: false, button: { csv: true } },
    });
    expect(container.querySelector('.asrt-toolbar')).not.toBeNull();
    expect(container.querySelector('.asrt-export__button--csv')).not.toBeNull();
  });

  it('footer renders nothing when info and pagination are hidden', () => {
    const { container } = renderTable({ config: { show_info: false, show_pagination: false } });
    expect(container.querySelector('.asrt-footer')).toBeNull();
  });

  it('everything hidden leaves only the table body', () => {
    const { container } = renderTable({
      config: {
        show_length_menu: false,
        show_filter: false,
        show_info: false,
        show_pagination: false,
      },
    });
    const root = container.querySelector('.asrt')!;
    expect(root.children).toHaveLength(1);
    expect(root.children[0]).toHaveClass('asrt__scroller');
    expect(container.querySelectorAll('tbody tr')).toHaveLength(10);
  });
});
