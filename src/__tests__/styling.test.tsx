import { describe, it, expect, vi } from 'vitest';
import { screen } from '@testing-library/react';
import { renderTable, records, bodyRows } from './fixtures';
import type { Column, DataRecord } from '../index';

const sel = (container: HTMLElement, selector: string) => container.querySelector(selector)!;

describe('styling', () => {
  describe('config variants', () => {
    it('sets theme and density modifiers on the root', () => {
      const { container, unmount } = renderTable();
      expect(sel(container, '.asrt').className).toBe('asrt asrt--theme-light asrt--density-normal');
      unmount();
      const b = renderTable({ config: { theme: 'dark', density: 'compact' } });
      const root = sel(b.container, '.asrt');
      expect(root).toHaveClass('asrt--theme-dark', 'asrt--density-compact');
      expect(root).not.toHaveAttribute('data-theme');
      expect(root).not.toHaveAttribute('data-density');
    });

    it('maps striped/bordered/hover to asrt-table modifiers', () => {
      const { container, unmount } = renderTable();
      expect(sel(container, 'table').className).toBe(
        'asrt-table asrt-table--bordered asrt-table--striped asrt-table--hover',
      );
      unmount();
      const b = renderTable({
        config: { striped: false, bordered: false, hover: false, density: 'compact' },
      });
      expect(sel(b.container, 'table').className).toBe('asrt-table');
    });

    it('adds asrt--sticky to the root for sticky_header', () => {
      const { container } = renderTable({ config: { sticky_header: true } });
      expect(sel(container, '.asrt')).toHaveClass('asrt--sticky');
    });
  });

  describe('classNames and styles slots', () => {
    it('lands every slot on its element', () => {
      const { container } = renderTable({
        config: { button: { csv: true }, pagination: 'advance' },
        classNames: {
          root: 'c-root',
          toolbar: 'c-toolbar',
          lengthMenu: 'c-length',
          filter: 'c-filter',
          filterInput: 'c-filter-input',
          tools: 'c-tools',
          button: 'c-button',
          tableWrapper: 'c-wrapper',
          table: 'c-table',
          thead: 'c-thead',
          headerRow: 'c-header-row',
          th: 'c-th',
          tbody: 'c-tbody',
          tr: 'c-tr',
          td: 'c-td',
          footer: 'c-footer',
          info: 'c-info',
          pagination: 'c-pagination',
          pageItem: 'c-page-item',
          pageLink: 'c-page-link',
        },
        styles: { root: { maxWidth: '900px' }, td: { color: 'red' }, th: { color: 'blue' } },
      });
      const expectations: [string, string][] = [
        ['.asrt', 'c-root'],
        ['.asrt-toolbar', 'c-toolbar'],
        ['.asrt-length-menu', 'c-length'],
        ['.asrt-filter', 'c-filter'],
        ['.asrt-filter__input', 'c-filter-input'],
        ['.asrt-export', 'c-tools'],
        ['.asrt-export__button--csv', 'c-button'],
        ['.asrt__scroller', 'c-wrapper'],
        ['.asrt-table', 'c-table'],
        ['.asrt-table__head', 'c-thead'],
        ['.asrt-table__head-row', 'c-header-row'],
        ['.asrt-table__header-cell', 'c-th'],
        ['.asrt-table__body', 'c-tbody'],
        ['.asrt-table__row', 'c-tr'],
        ['.asrt-table__cell', 'c-td'],
        ['.asrt-footer', 'c-footer'],
        ['.asrt-info', 'c-info'],
        ['.asrt-pagination', 'c-pagination'],
        ['.asrt-pagination__item', 'c-page-item'],
        ['.asrt-pagination__link', 'c-page-link'],
      ];
      for (const [selector, className] of expectations) {
        expect(sel(container, selector)).toHaveClass(className);
      }
      expect(sel(container, '.asrt')).toHaveStyle({ maxWidth: '900px' });
      expect(sel(container, 'tbody td')).toHaveStyle({ color: 'rgb(255, 0, 0)' });
      expect(sel(container, 'th')).toHaveStyle({ color: 'rgb(0, 0, 255)' });
    });

    it('applies empty and loading slots', () => {
      const a = renderTable({ records: [], classNames: { empty: 'c-empty' } });
      expect(sel(a.container, 'td.asrt-table__cell--empty')).toHaveClass('c-empty');
      a.unmount();
      const b = renderTable({ loading: true, classNames: { loading: 'c-loading' } });
      expect(sel(b.container, 'td.asrt-table__cell--loading')).toHaveClass('c-loading');
    });
  });

  describe('BEM class contract', () => {
    it('renders every part with its BEM class and no CSS-framework classes', () => {
      const { container } = renderTable({
        columns: [{ key: 'name', text: 'Name', sortable: true, align: 'center' }],
        config: { button: { excel: true }, pagination: 'advance' },
      });
      const parts = [
        '.asrt-toolbar',
        '.asrt-toolbar__start',
        '.asrt-toolbar__end',
        '.asrt-length-menu',
        '.asrt-length-menu__label',
        '.asrt-length-menu__select',
        '.asrt-filter',
        '.asrt-filter__input',
        '.asrt-export',
        '.asrt-export__button.asrt-export__button--excel',
        '.asrt__scroller',
        'table.asrt-table',
        'thead.asrt-table__head',
        'tr.asrt-table__head-row',
        'th.asrt-table__header-cell.asrt-table__header-cell--sortable',
        'th.asrt-table__header-cell--align-center',
        '.asrt-table__sort-icon',
        'tbody.asrt-table__body',
        'tr.asrt-table__row',
        'td.asrt-table__cell.asrt-table__cell--align-center',
        '.asrt-footer',
        '.asrt-footer__start',
        '.asrt-footer__end',
        '.asrt-footer__nav',
        '.asrt-info',
        'ul.asrt-pagination.asrt-pagination--advanced',
        'li.asrt-pagination__item.asrt-pagination__item--active',
        'li.asrt-pagination__item.asrt-pagination__item--disabled',
        'a.asrt-pagination__link',
        '.asrt-icon.asrt-icon--excel',
        '.asrt-icon.asrt-icon--sort-none',
      ];
      for (const selector of parts) {
        expect(container.querySelector(selector), selector).not.toBeNull();
      }
      const frameworkClasses = [
        '.row',
        '.col-md-6',
        '.col-md-12',
        '.form-control',
        '.input-group',
        '.input-group-text',
        '.btn',
        '.btn-primary',
        '.page-item',
        '.page-link',
        '.pagination',
        '.table',
        '.table-bordered',
        '.table-striped',
        '.table-hover',
        '.table-sm',
        '.text-center',
        '.pull-right',
        '.float-right',
        '.active',
        '.disabled',
        '.sortable',
      ];
      for (const selector of frameworkClasses) {
        expect(container.querySelector(selector), selector).toBeNull();
      }
    });

    it('marks the basic pagination input item', () => {
      const { container } = renderTable();
      expect(sel(container, '.asrt-pagination')).toHaveClass('asrt-pagination--basic');
      expect(sel(container, '.asrt-pagination__item--input input')).toHaveClass(
        'asrt-pagination__input',
      );
    });

    it('marks the empty and loading message rows', () => {
      const a = renderTable({ records: [] });
      expect(sel(a.container, 'tr.asrt-table__row--message td')).toHaveClass(
        'asrt-table__cell',
        'asrt-table__cell--empty',
      );
      a.unmount();
      const b = renderTable({ loading: true });
      expect(sel(b.container, '.asrt-spinner [aria-hidden]')).toHaveClass('asrt-spinner__icon');
    });
  });

  describe('unstyled', () => {
    it('swaps the root block for asrt-unstyled and keeps every BEM class', () => {
      const { container } = renderTable({
        unstyled: true,
        columns: [{ key: 'name', text: 'Name', sortable: true, align: 'center' }],
        config: { button: { excel: true }, theme: 'dark', sticky_header: true },
      });
      // The bundled theme is scoped to .asrt, so unstyled tables opt out of it.
      expect(container.querySelector('.asrt')).toBeNull();
      expect(container.firstElementChild!.className).toBe('asrt-unstyled');
      expect(sel(container, 'table').className).toBe(
        'asrt-table asrt-table--bordered asrt-table--striped asrt-table--hover',
      );
      expect(sel(container, '.asrt-toolbar')).toBeInTheDocument();
      expect(sel(container, '.asrt-filter__input')).toBeInTheDocument();
      expect(sel(container, '.asrt-export__button')).toHaveClass('asrt-export__button--excel');
      expect(sel(container, '.asrt-pagination__item')).toBeInTheDocument();
      expect(sel(container, 'tbody td')).toHaveClass('asrt-table__cell--align-center');
    });

    it('appends classNames.table to the table BEM classes', () => {
      const { container } = renderTable({ classNames: { table: 'tw-table' } });
      expect(sel(container, 'table').className).toBe(
        'asrt-table asrt-table--bordered asrt-table--striped asrt-table--hover tw-table',
      );
    });
  });

  describe('row and cell styling', () => {
    it('rowClassName / rowStyle receive the record and its original index', () => {
      const rowClassName = vi.fn((record: DataRecord, _index: number) =>
        record.rating === 0 ? 'zero' : undefined,
      );
      const { container } = renderTable({
        rowClassName,
        rowStyle: (_record, index) => (index === 0 ? { fontWeight: 700 } : undefined),
      });
      const rows = bodyRows(container);
      expect(rows[4]).toHaveClass('zero');
      expect(rows.filter((row) => row.classList.contains('zero'))).toHaveLength(1);
      expect(rowClassName).toHaveBeenCalledWith(records[4], 4);
      expect(rows[0]).toHaveStyle({ fontWeight: '700' });
      expect(rows[1]!.getAttribute('style')).toBeNull();
    });

    it('column className / style accept functions; align applies to body cells', () => {
      const columns: Column[] = [
        {
          key: 'rating',
          text: 'Rating',
          align: 'right',
          className: (record) => (record.rating >= 4 ? 'good' : 'meh'),
          style: (_record, index) => (index === 1 ? { color: 'green' } : undefined),
          headerClassName: 'h-rating',
          headerStyle: { minWidth: '80px' },
        },
      ];
      const { container } = renderTable({ columns });
      const cells = Array.from(container.querySelectorAll('tbody td'));
      expect(cells[0]).toHaveClass('asrt-table__cell--align-right', 'meh');
      expect(cells[3]).toHaveClass('good');
      expect(cells[1]).toHaveStyle({ color: 'rgb(0, 128, 0)' });
      const th = sel(container, 'th');
      expect(th).toHaveClass('h-rating', 'asrt-table__header-cell--align-right');
      expect(th).toHaveStyle({ minWidth: '80px' });
    });

    it('marks clickable rows', () => {
      const { container } = renderTable({ onRowClicked: vi.fn() });
      expect(bodyRows(container)[0]).toHaveClass('asrt-table__row--clickable');
    });
  });

  describe('render overrides', () => {
    it('renders the default SVG icons for export and sort', () => {
      const { container } = renderTable({
        config: { button: { excel: true, csv: true, print: true } },
      });
      expect(container.querySelectorAll('.asrt-export svg')).toHaveLength(3);
      expect(container.querySelector('.fa')).toBeNull();
      expect(
        container.querySelectorAll('.asrt-table__header-cell--sortable .asrt-table__sort-icon svg')
          .length,
      ).toBe(3);
    });

    it('uses custom icons', () => {
      renderTable({
        config: { button: { excel: true }, sort: { column: 'name', order: 'asc' } },
        icons: {
          excel: <b>XL</b>,
          sort_asc: <i>up</i>,
          sort_none: <i>-</i>,
          next: <i>›</i>,
          previous: <i>‹</i>,
        },
      });
      expect(screen.getByTitle('Export to Excel')).toHaveTextContent('XL');
      expect(screen.getByText('up')).toBeInTheDocument();
      expect(screen.getAllByText('-')).toHaveLength(2);
      expect(screen.getByLabelText('Next')).toHaveTextContent('›');
      expect(screen.getByLabelText('Previous')).toHaveTextContent('‹');
    });

    it('uses renderEmpty and renderLoading', () => {
      const a = renderTable({ records: [], renderEmpty: () => <em>Nothing here</em> });
      expect(screen.getByText('Nothing here')).toBeInTheDocument();
      a.unmount();
      renderTable({ loading: true, renderLoading: () => <em>Fetching…</em> });
      expect(screen.getByText('Fetching…')).toBeInTheDocument();
    });

    it('uses language.button for export titles and labels', () => {
      renderTable({
        config: { button: { print: true }, language: { button: { print: 'Imprimer' } } },
      });
      expect(screen.getByRole('button', { name: 'Imprimer' })).toHaveAttribute('title', 'Imprimer');
    });
  });
});
