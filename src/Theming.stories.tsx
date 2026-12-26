import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import type { CSSProperties } from 'react';
import { type Restaurant, restaurants } from './__fixtures__/restaurants';
import { ReactDatatable } from './ReactDatatable';
import type { Column, TableConfig } from './types';

const columns: Column<Restaurant>[] = [
  { key: 'name', header: 'Name', sortable: true },
  { key: 'address', header: 'Address', sortable: true },
  { key: 'postcode', header: 'Postcode', sortable: true },
  { key: 'rating', header: 'Rating', sortable: true, align: 'right' },
  { key: 'type_of_food', header: 'Type of Food', sortable: true },
];

/**
 * Styling options: the bundled theme (`styles.css`) with its tokens and variants,
 * `classNames` / `styles` slots, `unstyled` mode, per-row / per-cell styling and
 * render overrides.
 */
const baseConfig = {
  lengthMenu: [8, 16, 32],
  export: { excel: true, csv: true, print: true },
} satisfies TableConfig;

const meta = {
  title: 'ReactDatatable/Theming',
  component: ReactDatatable<Restaurant>,
  parameters: { layout: 'padded' },
  args: {
    columns,
    records: restaurants,
    config: baseConfig,
    defaultPageSize: 8,
    onChange: fn(),
    onRowClick: fn(),
  },
} satisfies Meta<typeof ReactDatatable<Restaurant>>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The default theme: striped, bordered, hover. */
export const Default: Story = {};

/** `config.theme: 'dark'`. */
export const Dark: Story = {
  args: {
    config: { ...baseConfig, theme: 'dark' },
  },
  decorators: [
    (Story) => (
      <div style={{ background: '#0b1220', padding: 24, borderRadius: 12 }}>
        <Story />
      </div>
    ),
  ],
};

/** `config.theme: 'auto'` follows the OS color scheme (`prefers-color-scheme`). */
export const Auto: Story = {
  args: { config: { ...baseConfig, theme: 'auto' } },
};

/** `config.density: 'compact'`, without stripes. */
export const Compact: Story = {
  args: { defaultPageSize: 16, config: { ...baseConfig, density: 'compact', striped: false } },
};

/** `config.density: 'comfortable'`, no vertical borders. */
export const Comfortable: Story = {
  args: { config: { ...baseConfig, density: 'comfortable', bordered: false } },
};

/** `config.stickyHeader`: the header stays visible while the table scrolls (height from `--asrt-sticky-max-height`). */
export const StickyHeader: Story = {
  args: {
    defaultPageSize: 50,
    config: { lengthMenu: [25, 50], stickyHeader: true },
    styles: { root: { ['--asrt-sticky-max-height' as string]: '360px' } },
  },
};

/** Global tokens: override `--asrt-*` custom properties on the root (`.asrt`), here via `styles.root`. */
export const CustomTokens: Story = {
  args: {
    styles: {
      root: {
        '--asrt-accent': '#7c3aed',
        '--asrt-focus-ring': 'rgba(124, 58, 237, 0.3)',
        '--asrt-header-bg': '#f5f3ff',
        '--asrt-header-color': '#4c1d95',
        '--asrt-hover-bg': '#faf5ff',
        '--asrt-radius': '14px',
        '--asrt-font-family': 'Georgia, serif',
      } as CSSProperties,
    },
  },
};

/**
 * Per-component tokens (`--asrt-<block>-*`) theme one part without touching the rest.
 * They have no default declaration, so they also work when set on an ancestor, as here.
 */
export const ComponentTokens: Story = {
  args: { config: { ...baseConfig, pagination: 'advanced' } },
  decorators: [
    (Story) => (
      <div
        style={
          {
            '--asrt-table-header-bg': '#0f172a',
            '--asrt-table-header-color': '#f8fafc',
            '--asrt-table-sort-color': '#facc15',
            '--asrt-pagination-active-bg': '#16a34a',
            '--asrt-pagination-item-radius': '999px',
            '--asrt-export-button-bg': '#eff6ff',
            '--asrt-export-button-color': '#1d4ed8',
            '--asrt-filter-radius': '999px',
          } as CSSProperties
        }
      >
        <Story />
      </div>
    ),
  ],
};

const utilityCss = `
.demo-root { font-family: system-ui, sans-serif; }
.demo-toolbar { display: flex; justify-content: space-between; gap: 12px; margin-bottom: 12px; }
.demo-toolbar > div { display: flex; gap: 8px; align-items: center; }
.demo-input { border: 2px solid #0f766e; border-radius: 999px; padding: 6px 14px; }
.demo-button { background: #0f766e; color: #fff; border: 0; border-radius: 999px; padding: 6px 12px; cursor: pointer; }
.demo-table { width: 100%; border-collapse: collapse; }
.demo-th { text-align: left; padding: 10px; background: #ccfbf1; color: #134e4a; cursor: default; }
.demo-th.asrt-table__header-cell--sortable { cursor: pointer; }
.demo-td { padding: 10px; border-bottom: 1px solid #99f6e4; }
.demo-footer { display: flex; justify-content: space-between; align-items: center; margin-top: 12px; }
.demo-pagination { display: flex; gap: 6px; list-style: none; margin: 0; padding: 0; }
.demo-page-link { display: inline-block; padding: 4px 10px; border-radius: 6px; color: #0f766e; text-decoration: none; }
.asrt-pagination__item--active > .demo-page-link { background: #0f766e; color: #fff; }
.asrt-pagination__item--disabled > .demo-page-link { opacity: 0.4; }
.asrt-table__sort-icon { margin-left: 6px; }
`;

/**
 * `unstyled` renders the BEM classes with no theme applied: the root gets `asrt-unstyled`
 * instead of `asrt`, and every theme rule is scoped to `.asrt`. Target the BEM classes, or
 * add your own per part with `classNames`; Tailwind utilities work the same way.
 * Here they come from the inline stylesheet below.
 */
export const UnstyledWithClassNames: Story = {
  args: {
    unstyled: true,
    config: { ...baseConfig, pagination: 'advanced', export: { csv: true } },
    classNames: {
      root: 'demo-root',
      table: 'demo-table',
      toolbar: 'demo-toolbar',
      filterInput: 'demo-input',
      button: 'demo-button',
      th: 'demo-th',
      td: 'demo-td',
      footer: 'demo-footer',
      pagination: 'demo-pagination',
      pageLink: 'demo-page-link',
    },
  },
  decorators: [
    (Story) => (
      <>
        <style>{utilityCss}</style>
        <Story />
      </>
    ),
  ],
};

/** `rowStyle` tints rows rated below 4 (via the `--asrt-surface` token), and per-column `className` / `style` functions. */
export const ConditionalStyling: Story = {
  args: {
    columns: columns.map((column) =>
      column.key === 'rating'
        ? {
            ...column,
            style: (record: Restaurant) => ({
              color: record.rating >= 5 ? '#15803d' : record.rating < 4 ? '#b91c1c' : undefined,
              fontWeight: 600,
            }),
          }
        : column,
    ),
    rowStyle: (record: Restaurant) =>
      record.rating < 4
        ? ({ '--asrt-surface': '#fef2f2', '--asrt-stripe-bg': '#fde8e8' } as CSSProperties)
        : undefined,
    rowClassName: (record: Restaurant) => (record.rating < 4 ? 'low-rating' : undefined),
  },
};

/** Custom `icons` plus `renderEmpty` (try filtering for something that does not exist). */
export const CustomIconsAndRenderers: Story = {
  args: {
    config: {
      ...baseConfig,
      export: { excel: true, csv: true },
      language: { export: { excel: 'Download .xls', csv: 'Download .csv' } },
    },
    icons: {
      excel: <span>XLS</span>,
      csv: <span>CSV</span>,
      sortAsc: <span>↑</span>,
      sortDesc: <span>↓</span>,
      sortNone: <span>↕</span>,
      first: <span>«</span>,
      previous: <span>‹</span>,
      next: <span>›</span>,
      last: <span>»</span>,
    },
    renderEmpty: () => (
      <div style={{ padding: '1rem 0' }}>
        <div style={{ fontSize: '2rem' }} aria-hidden="true">
          🍽️
        </div>
        <strong>No restaurants match your search.</strong>
      </div>
    ),
    renderLoading: () => <em>Fetching restaurants…</em>,
  },
};
