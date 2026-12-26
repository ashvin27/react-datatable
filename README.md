# react-datatable

[![npm version](https://img.shields.io/npm/v/@ashvin27/react-datatable.svg)](https://www.npmjs.com/package/@ashvin27/react-datatable)
[![Known Vulnerabilities](https://snyk.io/test/github/ashvin27/react-datatable/badge.svg?targetFile=package.json)](https://snyk.io/test/github/ashvin27/react-datatable?targetFile=package.json)

ReactDatatable is a component which provide ability to create multifunctional table using single component like jQuery Datatable. It's fully customizable and easy to integrate in any react component.

## Features

- Lightweight, zero runtime dependencies (only `react` / `react-dom` as peers)
- Written in TypeScript, ships its own type definitions
- Fully customizable (JSX cells, language strings, styles, callbacks)
- Client-side & server-side pagination
- Column sorting with accessible, keyboard-operable headers (`aria-sort`, Enter/Space)
- Filtering
- Excel, CSV and print export
- Optional built-in theme (light/dark/auto, densities, sticky header), one CSS file per component
- BEM class names on every part, global and per-component theme tokens, `classNames` / `styles` slots, `unstyled` mode, per-row and per-cell classes, custom icons and empty/loading renderers
- Fully controllable via optional props and callbacks

## Example

[http://react-datatable.in/](http://react-datatable.in/)

## Installation

With [npm](https://npmjs.org/) installed, run

```
npm i @ashvin27/react-datatable
```

Requires React 18 (`react` and `react-dom` are peer dependencies).

## Styling

There are two ways to style the table. You can mix them.

| You want                               | Do this                                                                                        |
| -------------------------------------- | ---------------------------------------------------------------------------------------------- |
| A finished look, no CSS work           | `import '@ashvin27/react-datatable/styles.css'`, then tune it with tokens and `config` options |
| Your own design system (Tailwind etc.) | `unstyled` plus `classNames` (and optionally `styles`), or your own CSS on the BEM classes     |

### Built-in theme

```ts
import '@ashvin27/react-datatable/styles.css';
```

The stylesheet styles the toolbar, table, sort icons, pagination, loading and empty states. It inherits your page's font. Variants come from `config`:

```tsx
<ReactDatatable
  config={{
    theme: 'auto', // 'light' (default) | 'dark' | 'auto' (follows prefers-color-scheme)
    density: 'compact', // 'compact' | 'normal' (default) | 'comfortable'
    striped: true,
    bordered: false, // vertical cell borders
    hover: true,
    stickyHeader: true, // header stays visible; height from --asrt-sticky-max-height
  }}
  {...props}
/>
```

#### Class names (BEM)

Every element has a [BEM](https://getbem.com/naming/) class: one block per component, prefixed with `asrt-`. These classes are the public styling contract, and they are present whether or not you load `styles.css`.

| Block              | Elements and modifiers                                                                                                                                                                                                                                                                            |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `asrt` (root)      | `--theme-light` / `--theme-dark` / `--theme-auto`, `--density-compact` / `--density-normal` / `--density-comfortable`, `--sticky`; `__scroller` (scroll container around the table). Unstyled tables render `asrt-unstyled` instead                                                               |
| `asrt-toolbar`     | `__start`, `__end`                                                                                                                                                                                                                                                                                |
| `asrt-length-menu` | `__label`, `__select`                                                                                                                                                                                                                                                                             |
| `asrt-filter`      | `__input`                                                                                                                                                                                                                                                                                         |
| `asrt-export`      | `__button` with `--excel` / `--csv` / `--print` / `--extra`                                                                                                                                                                                                                                       |
| `asrt-table`       | `--bordered`, `--striped`, `--hover`; `__head`, `__head-row`, `__header-cell` (`--sortable`, `--sorted-asc`, `--sorted-desc`, `--align-left` / `--align-center` / `--align-right`), `__sort-icon`, `__body`, `__row` (`--clickable`, `--message`), `__cell` (`--align-*`, `--empty`, `--loading`) |
| `asrt-spinner`     | `__icon`, `__text` (default loading content)                                                                                                                                                                                                                                                      |
| `asrt-footer`      | `__start`, `__end`, `__nav`                                                                                                                                                                                                                                                                       |
| `asrt-info`        | Info text                                                                                                                                                                                                                                                                                         |
| `asrt-pagination`  | `--basic` / `--advanced`; `__item` (`--active`, `--disabled`, `--input`), `__link`, `__input`                                                                                                                                                                                                     |
| `asrt-icon`        | `--excel`, `--csv`, `--print`, `--sort-none` / `--sort-asc` / `--sort-desc`; `__up`, `__down` (sort chevrons)                                                                                                                                                                                     |

For example, the active page link is `li.asrt-pagination__item.asrt-pagination__item--active > a.asrt-pagination__link`.

#### Theme tokens

Global tokens are declared on the root (`.asrt`), and the theme and density modifiers re-set them. Override them on `.asrt` with your own rule, or inline via `styles.root`:

| Custom property                     | Default (light)                  | Description                                    |
| ----------------------------------- | -------------------------------- | ---------------------------------------------- |
| `--asrt-font-family`                | `inherit`                        | Font of the whole table                        |
| `--asrt-font-size`                  | `0.875rem`                       | Base font size                                 |
| `--asrt-color`                      | `#1f2937`                        | Text color                                     |
| `--asrt-muted`                      | `#6b7280`                        | Secondary text (info, placeholders, empty row) |
| `--asrt-bg`                         | `transparent`                    | Background behind the whole component          |
| `--asrt-surface`                    | `#fff`                           | Cell, input, button and page-link background   |
| `--asrt-header-bg`                  | `#f8fafc`                        | Header row background                          |
| `--asrt-header-color`               | `#374151`                        | Header row text                                |
| `--asrt-border-color`               | `#e5e7eb`                        | All borders                                    |
| `--asrt-border-width`               | `1px`                            | All borders                                    |
| `--asrt-stripe-bg`                  | `#fafbfc`                        | Background of striped rows                     |
| `--asrt-hover-bg`                   | `#f1f5fd`                        | Row / button hover background                  |
| `--asrt-accent`                     | `#2563eb`                        | Active page, focus border, active sort icon    |
| `--asrt-accent-contrast`            | `#fff`                           | Text on the accent color                       |
| `--asrt-focus-ring`                 | `rgb(37 99 235 / 35%)`           | Focus ring of inputs, buttons and page links   |
| `--asrt-radius`                     | `8px`                            | Corner radius of the table                     |
| `--asrt-control-radius`             | `calc(var(--asrt-radius) * .75)` | Corner radius of inputs, buttons, page links   |
| `--asrt-shadow`                     | `0 1px 2px rgb(...)`             | Shadow of the table and controls               |
| `--asrt-cell-py` / `--asrt-cell-px` | `0.625rem` / `0.875rem`          | Cell padding                                   |
| `--asrt-control-height`             | `2.25rem`                        | Height of inputs, buttons and page links       |
| `--asrt-gap`                        | `0.5rem`                         | Gap between toolbar controls                   |
| `--asrt-body-spacing`               | `1rem`                           | Space between toolbar, table and footer        |

```css
.asrt {
  --asrt-accent: #7c3aed;
  --asrt-focus-ring: rgb(124 58 237 / 30%);
  --asrt-radius: 12px;
}
```

Tokens also work inline, per table or per row (for example via `styles.root` or `rowStyle`).

#### Component tokens

Each component reads its own optional tokens, which fall back to the global ones above. They have no default declaration, so you can set them on `.asrt` or on any ancestor, and theme one part without touching the rest:

| Component   | Custom properties (fallback)                                                                                                                                                                                                                                                                                  |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Root        | `--asrt-scroller-radius` (`--asrt-radius`), `--asrt-scroller-shadow` (`--asrt-shadow`), `--asrt-sticky-max-height` (`70vh`)                                                                                                                                                                                   |
| Toolbar     | `--asrt-toolbar-gap` (`--asrt-gap`), `--asrt-toolbar-spacing` (`--asrt-body-spacing`)                                                                                                                                                                                                                         |
| Length menu | `--asrt-length-menu-color` (`--asrt-muted`), `--asrt-length-menu-select-width` (`4.75rem`)                                                                                                                                                                                                                    |
| Filter      | `--asrt-filter-width` (`260px`), `--asrt-filter-bg` (`--asrt-surface`), `--asrt-filter-radius` (`--asrt-control-radius`)                                                                                                                                                                                      |
| Export      | `--asrt-export-button-bg` (`--asrt-surface`), `--asrt-export-button-color` (`--asrt-color`), `--asrt-export-button-radius` (`--asrt-control-radius`)                                                                                                                                                          |
| Table head  | `--asrt-table-header-bg` (`--asrt-header-bg`), `--asrt-table-header-color` (`--asrt-header-color`), `--asrt-table-header-font-weight` (`600`), `--asrt-table-sort-color` (`--asrt-accent`), `--asrt-table-sort-inactive-opacity` (`0.35`)                                                                     |
| Table body  | `--asrt-table-cell-bg` (`--asrt-surface`), `--asrt-table-stripe-bg` (`--asrt-stripe-bg`), `--asrt-table-hover-bg` (`--asrt-hover-bg`), `--asrt-table-message-color` (`--asrt-muted`), `--asrt-table-loading-bg` (`--asrt-surface`)                                                                            |
| Footer      | `--asrt-footer-spacing` (`--asrt-body-spacing`), `--asrt-info-color` (`--asrt-muted`)                                                                                                                                                                                                                         |
| Pagination  | `--asrt-pagination-gap` (`0.25rem`), `--asrt-pagination-item-bg` (`--asrt-surface`), `--asrt-pagination-item-color` (`--asrt-color`), `--asrt-pagination-item-radius` (`--asrt-control-radius`), `--asrt-pagination-active-bg` (`--asrt-accent`), `--asrt-pagination-active-color` (`--asrt-accent-contrast`) |

```css
.orders-page {
  --asrt-table-header-bg: #0f172a;
  --asrt-table-header-color: #f8fafc;
  --asrt-pagination-active-bg: #16a34a;
}
```

#### Overriding the theme with your own CSS

Theme rules are scoped to the root block with two classes (`.asrt .asrt-*`). That beats global element resets (such as Tailwind preflight) without `@layer`. To override a rule, use a selector at least that specific:

```css
.asrt .asrt-table__header-cell {
  text-transform: uppercase;
  letter-spacing: 0.04em;
}
```

The source is one CSS file per component (`src/components/**/*.css`), bundled into `styles.css` with PostCSS.

### `classNames` and `styles`

Both props take an object keyed by table part. `classNames` appends your classes to the BEM ones; `styles` sets inline styles.

| Slot           | Element                                | BEM class                   |
| -------------- | -------------------------------------- | --------------------------- |
| `root`         | Outer container                        | `asrt` (or `asrt-unstyled`) |
| `toolbar`      | Top bar (length menu, search, buttons) | `asrt-toolbar`              |
| `lengthMenu`   | "Show [n] records per page" group      | `asrt-length-menu`          |
| `filter`       | Search wrapper                         | `asrt-filter`               |
| `filterInput`  | Search `<input>`                       | `asrt-filter__input`        |
| `tools`        | Export / extra buttons wrapper         | `asrt-export`               |
| `button`       | Each built-in export button            | `asrt-export__button`       |
| `tableWrapper` | Scroll container around the `<table>`  | `asrt__scroller`            |
| `table`        | `<table>`                              | `asrt-table`                |
| `thead`        | `<thead>`                              | `asrt-table__head`          |
| `headerRow`    | Header `<tr>`                          | `asrt-table__head-row`      |
| `th`           | Each header cell                       | `asrt-table__header-cell`   |
| `tbody`        | `<tbody>`                              | `asrt-table__body`          |
| `tr`           | Each body row                          | `asrt-table__row`           |
| `td`           | Each body cell                         | `asrt-table__cell`          |
| `empty`        | Cell of the "no rows" row              | `asrt-table__cell--empty`   |
| `loading`      | Cell of the loading row                | `asrt-table__cell--loading` |
| `footer`       | Bottom bar (info, pagination)          | `asrt-footer`               |
| `info`         | "Showing 1 to 10 of 25 entries"        | `asrt-info`                 |
| `pagination`   | Pagination `<ul>`                      | `asrt-pagination`           |
| `pageItem`     | Each pagination `<li>`                 | `asrt-pagination__item`     |
| `pageLink`     | Each pagination link                   | `asrt-pagination__link`     |

### `unstyled` (bring your own CSS)

`unstyled` renders the BEM classes with no theme applied, even when `styles.css` is loaded: the root gets `asrt-unstyled` instead of `asrt`, and every theme rule is scoped to `.asrt`. Target the BEM classes with your own CSS, or add classes per part with `classNames`, for example with Tailwind:

```tsx
<ReactDatatable
  unstyled
  classNames={{
    table: 'w-full text-sm',
    toolbar: 'flex justify-between mb-3',
    filterInput: 'rounded-md border px-3 py-1.5',
    button: 'rounded-md bg-slate-900 px-3 py-1.5 text-white',
    th: 'bg-slate-50 px-3 py-2 text-left font-semibold',
    td: 'border-t px-3 py-2',
    footer: 'flex justify-between items-center mt-3',
    pagination: 'flex gap-1',
    pageLink: 'rounded px-2 py-1 hover:bg-slate-100',
  }}
  {...props}
/>
```

### Per-row and per-cell styling

```tsx
const columns: Column<Order>[] = [
  {
    key: 'total',
    text: 'Total',
    align: 'right', // applied to the header and body cells
    className: (record) => (record.total < 0 ? 'negative' : undefined),
    style: (record) => ({ fontWeight: record.total > 1000 ? 600 : undefined }),
    headerClassName: 'th-total',
    headerStyle: { minWidth: 120 },
  },
];

<ReactDatatable
  columns={columns}
  rowClassName={(record) => (record.overdue ? 'row-overdue' : undefined)}
  rowStyle={(record) => (record.flagged ? { '--asrt-surface': '#fef2f2' } : undefined)}
  {...props}
/>;
```

Functions receive `(record, index)`, where `index` is the record's position in the `records` prop.

### Icons and renderers

Export and sort icons are inline SVGs (no icon font needed). Replace any icon with `icons`. Pagination icons replace the text labels, which then become the accessible names.

```tsx
<ReactDatatable
  icons={{
    excel: <FileSpreadsheet size={16} />,
    sortAsc: '▲',
    sortDesc: '▼',
    sortNone: '↕',
    previous: '‹',
    next: '›',
  }}
  renderEmpty={() => <EmptyState title="No orders yet" />}
  renderLoading={() => <Spinner />}
  {...props}
/>
```

Available icon keys: `excel`, `csv`, `print`, `sortAsc`, `sortDesc`, `sortNone`, `first`, `previous`, `next`, `last`.

## Usage

```tsx
import ReactDatatable from '@ashvin27/react-datatable';
import type { Column, ExtraButton, TableConfig } from '@ashvin27/react-datatable';
import '@ashvin27/react-datatable/styles.css';

interface Restaurant {
  id: string;
  name: string;
  address: string;
  postcode: string;
  rating: number;
  type_of_food: string;
}

const records: Restaurant[] = [
  {
    id: '55f14312c7447c3da7051b26',
    address: '228 City Road',
    name: '.CN Chinese',
    postcode: '3JH',
    rating: 5,
    type_of_food: 'Chinese',
  },
  {
    id: '55f14312c7447c3da7051b27',
    address: '376 Rayleigh Road',
    name: '@ Thai',
    postcode: '5PT',
    rating: 5.5,
    type_of_food: 'Thai',
  },
  {
    id: '55f14312c7447c3da7051b28',
    address: '30 Greyhound Road Hammersmith',
    name: '@ Thai Restaurant',
    postcode: '8NX',
    rating: 4.5,
    type_of_food: 'Thai',
  },
];

const config: TableConfig = {
  lengthMenu: [10, 20, 50],
  export: { excel: true, csv: true, print: true, filename: 'restaurants' },
};

export function App() {
  const editRecord = (record: Restaurant) => console.log('Edit Record', record);
  const deleteRecord = (record: Restaurant) => console.log('Delete Record', record);

  const columns: Column<Restaurant>[] = [
    { key: 'name', header: 'Name', className: 'name', align: 'left', sortable: true },
    { key: 'address', header: 'Address', className: 'address', align: 'left', sortable: true },
    { key: 'postcode', header: 'Postcode', className: 'postcode', sortable: true },
    {
      key: 'rating',
      header: 'Rating',
      className: 'rating',
      sortable: true,
      cell: (record) => <strong>{record.rating.toFixed(1)}</strong>,
      // JSX cells can't be exported as text; provide a plain value instead.
      exportValue: (record) => record.rating,
    },
    { key: 'type_of_food', header: 'Type of Food', className: 'type_of_food', sortable: true },
    {
      key: 'action',
      header: 'Action',
      className: 'action',
      sortable: false,
      cell: (record) => (
        <>
          <button
            type="button"
            className="edit-button"
            onClick={() => editRecord(record)}
            style={{ marginRight: '5px' }}
          >
            Edit
          </button>
          <button type="button" className="delete-button" onClick={() => deleteRecord(record)}>
            Delete
          </button>
        </>
      ),
      exportable: false, // leave the action column out of CSV/Excel/print
    },
  ];

  const extraButtons: ExtraButton[] = [
    {
      // Omit className to get the built-in `asrt-export__button asrt-export__button--extra` look.
      title: 'Custom action',
      children: <i className="fa fa-star" aria-hidden="true"></i>,
      onClick: (event) => console.log(event),
      onDoubleClick: () => console.log('doubleClick'),
    },
  ];

  return (
    <ReactDatatable
      config={config}
      records={records}
      columns={columns}
      defaultSort={{ column: 'name', order: 'asc' }}
      extraButtons={extraButtons}
      onRowClick={(event, record, rowIndex) => console.log(record, rowIndex)}
    />
  );
}
```

### Server-side mode

Set `serverSide` to render `records` as-is (no client-side sort, filter or pagination). `totalRecords` drives the page count and the info text, and `onChange` reports the new table state so you can fetch the matching page. Search typing is debounced (300 ms by default in server-side mode, `config.searchDebounce` to change it; Enter applies immediately), so you get one request per pause, not per keystroke:

```tsx
import { useEffect, useState } from 'react';
import ReactDatatable from '@ashvin27/react-datatable';
import type { TableStateSnapshot } from '@ashvin27/react-datatable';

// `Restaurant` and `columns` as in the example above.

export function ServerTable() {
  const [query, setQuery] = useState<TableStateSnapshot>({
    search: '',
    page: 1,
    pageSize: 10,
    sort: false,
  });
  const [rows, setRows] = useState<Restaurant[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetchRestaurants(query) // your API call
      .then(({ data, total }) => {
        setRows(data);
        setTotal(total);
      })
      .finally(() => setLoading(false));
  }, [query]);

  return (
    <ReactDatatable
      serverSide
      records={rows}
      totalRecords={total}
      loading={loading}
      columns={columns}
      onChange={({ search, page, pageSize, sort }) => setQuery({ search, page, pageSize, sort })}
    />
  );
}
```

`onChange(state, meta)` is called from the event handler with the state **after** the action, and `meta.reason` says what happened (`'search' | 'page' | 'pageSize' | 'sort' | 'reset'`). Searching and page-size changes reset `page` to 1. The finer-grained `onSearchChange`, `onPageSizeChange`, `onSortChange` and `onPageChange` fire alongside it.

### Controlled and uncontrolled state

Every piece of table state works both ways. Leave it alone and the table keeps it (`default*` props set the initial value, once). Pass the controlled prop and the table renders your value and only _requests_ changes through the callbacks, for example to sync with the URL:

| Controlled | Initial value only | Callback           |
| ---------- | ------------------ | ------------------ |
| `page`     | `defaultPage`      | `onPageChange`     |
| `pageSize` | `defaultPageSize`  | `onPageSizeChange` |
| `sort`     | `defaultSort`      | `onSortChange`     |
| `search`   | `defaultSearch`    | `onSearchChange`   |

```tsx
const [sort, setSort] = useState<SortState | false>({ column: 'name', order: 'asc' });
const [page, setPage] = useState(1);

<ReactDatatable
  columns={columns}
  records={records}
  sort={sort}
  onSortChange={setSort}
  page={page}
  onPageChange={({ page }) => setPage(page)}
/>;
```

Changing a `default*` value after mount has no effect (a development warning says so); use the controlled prop instead.

### Ref

Pass a `ref` to drive the table imperatively:

```tsx
const table = useRef<DatatableHandle>(null);

<button onClick={() => table.current?.reset()}>Clear filters</button>
<button onClick={() => table.current?.exportCsv()}>Download</button>
<ReactDatatable ref={table} columns={columns} records={records} />
```

| Method                                       | Description                                                   |
| -------------------------------------------- | ------------------------------------------------------------- |
| `getState()`                                 | `{ search, page, pageSize, sort }` (page clamped to the data) |
| `reset()`                                    | Back to the `default*` state (`onChange` reason `'reset'`)    |
| `setPage(n)` / `setPageSize(n)`              | Navigate / change the page size                               |
| `setSearch(text)` / `setSort(sort \| false)` | Search / sort                                                 |
| `exportCsv()` / `exportExcel()` / `print()`  | Export, also when the export buttons are hidden               |

# API

```ts
// ES modules
import ReactDatatable from '@ashvin27/react-datatable';
// or the named export
import { ReactDatatable } from '@ashvin27/react-datatable';

// CommonJS
const { ReactDatatable } = require('@ashvin27/react-datatable');
// (the default export is also available as require('@ashvin27/react-datatable').default)

// Types
import type { Column, TableConfig } from '@ashvin27/react-datatable';
```

Exported types: `ReactDatatableProps`, `Column`, `ColumnKey`, `TableConfig`, `ResolvedTableConfig`, `ExportConfig`, `Language`, `PaginationLanguage`, `ExportLanguage`, `AriaLanguage`, `InfoParts`, `TableClassNames`, `TableStyles`, `TableSlot`, `TableIcons`, `TableTheme`, `TableDensity`, `PerRecord`, `ExtraButton`, `TableStateSnapshot`, `TableChangeEvent`, `ChangeMeta`, `ChangeReason`, `PageChangeEvent`, `RowClickEvent`, `RowClickHandler`, `DatatableHandle`, `SortState`, `SortOrder`, `PaginationType`, `Align`, `DataRecord`, plus the deprecated `ButtonConfig`, `ButtonLanguage`, `LegacyTableConfig` and `LegacyLanguage`. The frozen `defaultConfig` object is exported too.

## Props

| Name             | Type                                         | Default            | Description                                                                                                                                             |
| ---------------- | -------------------------------------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| columns          | `Column[]`                                   | `[]`               | Column configuration, see [Columns](#columns)                                                                                                           |
| records          | `Object[]`                                   | `[]`               | Table records                                                                                                                                           |
| config           | `TableConfig`                                |                    | Table configuration, see [Options](#options)                                                                                                            |
| rowKey           | String \| `(record, index) => Key`           | `"id"`             | Unique key of each row: a record property (dotted paths allowed) or a function. Missing or duplicate keys get a development warning and a fallback key  |
| id               | String                                       | unique (`useId()`) | Id of the `<table>`; the container, toolbar, body and footer get `<id>-container`, `<id>-table-head`, `<id>-table-body`, `<id>-table-foot`              |
| className        | String                                       |                    | Extra class of the root container (use `classNames.table` for the `<table>`)                                                                            |
| serverSide       | Boolean                                      | `false`            | Server-side mode: `records` are rendered as-is and `totalRecords` drives pagination                                                                     |
| totalRecords     | Number                                       | `0`                | Total number of records on the server (with `serverSide`)                                                                                               |
| loading          | Boolean                                      | `false`            | Shows `language.loading` instead of the rows                                                                                                            |
| page             | Number                                       |                    | Controlled 1-based page, see [Controlled and uncontrolled state](#controlled-and-uncontrolled-state)                                                    |
| defaultPage      | Number                                       | `1`                | Initial page                                                                                                                                            |
| pageSize         | Number                                       |                    | Controlled page size                                                                                                                                    |
| defaultPageSize  | Number                                       | `10`               | Initial page size                                                                                                                                       |
| sort             | `{ column, order }` \| `false`               |                    | Controlled sort (`false` = unsorted)                                                                                                                    |
| defaultSort      | `{ column, order }` \| `false`               | `false`            | Initial sort                                                                                                                                            |
| search           | String                                       |                    | Controlled search text                                                                                                                                  |
| defaultSearch    | String                                       | `""`               | Initial search text                                                                                                                                     |
| onChange         | `(state, meta) => void`                      |                    | Called on every change with the **new** `{ search, page, pageSize, sort }` and `{ reason }`                                                             |
| onPageChange     | `({ previousPage, page }) => void`           |                    | Called after navigating to a different page                                                                                                             |
| onPageSizeChange | `(pageSize) => void`                         |                    | Called after the page size changes                                                                                                                      |
| onSortChange     | `(sort) => void`                             |                    | Called after the sort changes                                                                                                                           |
| onSearchChange   | `(search) => void`                           |                    | Called after the (debounced) search text changes                                                                                                        |
| onRowClick       | `(event, record, rowIndex) => void`          |                    | Called when a row is clicked, or focused and activated with Enter/Space (rows become focusable). `rowIndex` is the record's index in the `records` prop |
| sortFn           | `(column, records, order) => Object[]`       |                    | Custom sort for client-side mode; must return the sorted array. Replaces the built-in sort (numeric strings as numbers, other strings case-insensitive) |
| toolbarActions   | `ReactNode`                                  |                    | Content rendered at the end of the toolbar                                                                                                              |
| extraButtons     | `ExtraButton[]`                              |                    | Buttons rendered after the export buttons: `{ className?, title?, children?, onClick?(event), onDoubleClick?(event) }`                                  |
| classNames       | `TableClassNames`                            | `{}`               | Extra classes per table part, see [`classNames` and `styles`](#classnames-and-styles)                                                                   |
| styles           | `TableStyles`                                | `{}`               | Inline styles per table part                                                                                                                            |
| unstyled         | Boolean                                      | `false`            | Render the BEM classes with no theme applied: the root gets `asrt-unstyled` instead of `asrt`                                                           |
| icons            | `Partial<TableIcons>`                        |                    | Replace the export, sort and pagination icons                                                                                                           |
| rowClassName     | String \| `(record, index) => string`        |                    | Class of each body row                                                                                                                                  |
| rowStyle         | Object \| `(record, index) => CSSProperties` |                    | Inline style of each body row                                                                                                                           |
| renderEmpty      | `() => ReactNode`                            |                    | Replaces the "no rows" content (`language.noData`)                                                                                                      |
| renderLoading    | `() => ReactNode`                            |                    | Replaces the loading content (spinner + `language.loading`)                                                                                             |
| ref              | `Ref<DatatableHandle>`                       |                    | Imperative handle, see [Ref](#ref)                                                                                                                      |

## Options

Pass these in the `config` prop. All are optional. `export` and `language` (with its `pagination`, `export` and `aria`) are deep-merged with the defaults, so you can override a single key.

| Name           | Type                | Default                                                         | Description                                                                                     |
| -------------- | ------------------- | --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| export         | Object              | `{ excel: false, csv: false, print: false, filename: "table" }` | Show the Excel, CSV and print buttons; `filename` (no extension) is also the print window title |
| language       | Object              | see below                                                       | UI strings                                                                                      |
| lengthMenu     | Number[] \| `false` | `[10, 25, 50, 75, 100]`                                         | Options of the page-size `select`; `false` hides it                                             |
| showAllOption  | Boolean             | `true`                                                          | Append an "All" option (`language.all`) to the page-size `select`                               |
| showSearch     | Boolean             | `true`                                                          | Show the search input                                                                           |
| searchDebounce | Number (ms)         | `0`, or `300` with `serverSide`                                 | Delay before typing in the search applies; Enter applies immediately                            |
| showInfo       | Boolean             | `true`                                                          | Show the info text                                                                              |
| showPagination | Boolean             | `true`                                                          | Show the pagination                                                                             |
| showFirst      | Boolean             | `true`                                                          | Show the "First" button (basic pagination)                                                      |
| showLast       | Boolean             | `true`                                                          | Show the "Last" button (basic pagination)                                                       |
| pagination     | String              | `"basic"`                                                       | `"basic"` (first/previous/page input/next/last) or `"advanced"` (numbered pages)                |
| theme          | String              | `"light"`                                                       | Bundled theme palette: `"light"`, `"dark"` or `"auto"` (root modifier `asrt--theme-*`)          |
| density        | String              | `"normal"`                                                      | `"compact"`, `"normal"` or `"comfortable"` (root modifier `asrt--density-*`)                    |
| striped        | Boolean             | `true`                                                          | Striped rows (`asrt-table--striped`)                                                            |
| bordered       | Boolean             | `true`                                                          | Vertical cell borders (`asrt-table--bordered`)                                                  |
| hover          | Boolean             | `true`                                                          | Row hover highlight (`asrt-table--hover`)                                                       |
| stickyHeader   | Boolean             | `false`                                                         | Keep the header visible while the table scrolls (root modifier `asrt--sticky`)                  |

### Language

| Key               | Default                                                                                                       | Description                                                                           |
| ----------------- | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| lengthMenu        | `"Show _MENU_ records per page"`                                                                              | `_MENU_` is replaced by the page-size `select`; or `(select) => ReactNode`            |
| searchPlaceholder | `"Search in records..."`                                                                                      | Placeholder of the search input                                                       |
| info              | `"Showing _START_ to _END_ of _TOTAL_ entries"`                                                               | `_START_`, `_END_`, `_TOTAL_` are replaced; or `({ start, end, total }) => ReactNode` |
| all               | `"All"`                                                                                                       | Label of the "All" page-size option                                                   |
| pagination        | `{ first: "First", previous: "Previous", next: "Next", last: "Last" }`                                        | Pagination button labels                                                              |
| noData            | `"No rows found"`                                                                                             | Shown when there are no rows                                                          |
| loading           | `"Loading..."`                                                                                                | Shown while `loading` is true                                                         |
| export            | `{ excel: "Export to Excel", csv: "Export to CSV", print: "Print" }`                                          | Titles and accessible labels of the export buttons                                    |
| aria              | `{ search: "Search", pageSize: "Records per page", pageInput: "Page _PAGE_", pagination: "Page navigation" }` | Accessible labels of controls without visible text                                    |

```ts
const config: TableConfig = {
  language: {
    searchPlaceholder: 'Search...',
    info: ({ start, end, total }) => `${start}–${end} of ${total}`,
    pagination: { previous: '‹', next: '›' }, // first/last keep their defaults
  },
};
```

## Columns

| Name            | Type                                         | Default | Description                                                                                                                                                                 |
| --------------- | -------------------------------------------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| key             | String                                       |         | Column id and default value: the record property shown, sorted, searched and exported. Autocompletes the record's keys; a dotted path (`"author.name"`) reads nested values |
| header          | `ReactNode`                                  |         | Header content (any JSX)                                                                                                                                                    |
| sortable        | Boolean                                      | `false` | Whether clicking (or pressing Enter/Space on) the header sorts by this column                                                                                               |
| align           | String                                       |         | Alignment of the header and body cells (`left`, `center`, `right`), applied as `--align-<align>` modifiers                                                                  |
| width           | String \| Number                             |         | Header cell width; numbers are pixels, strings are used as-is (e.g. `"30%"`)                                                                                                |
| minWidth        | String \| Number                             |         | Header cell minimum width                                                                                                                                                   |
| hidden          | Boolean                                      | `false` | Leave the column out of rendering, search and export (it can still be the sort column)                                                                                      |
| searchable      | Boolean                                      | `true`  | Include the column in the search                                                                                                                                            |
| exportable      | Boolean                                      | `true`  | Include the column in CSV/Excel/print export                                                                                                                                |
| cell            | `(record, index) => ReactNode`               |         | Custom cell renderer (any JSX). `index` is the record's index in the `records` prop                                                                                         |
| sortValue       | `(record) => unknown`                        |         | Value compared when sorting (e.g. for computed columns)                                                                                                                     |
| searchValue     | `(record) => unknown`                        |         | Value matched by the search                                                                                                                                                 |
| exportValue     | `(record, index) => string \| number`        |         | Plain export value. Without it, export uses a string/number `cell` result (HTML stripped), otherwise the `key` value. JSX is never exported as `[object Object]`            |
| exportHeader    | String                                       |         | Export header text; defaults to `header` when it is a string, otherwise `key`                                                                                               |
| className       | String \| `(record, index) => string`        |         | Class of the body cells (use `headerClassName` for the header)                                                                                                              |
| style           | Object \| `(record, index) => CSSProperties` |         | Inline style of the body cells                                                                                                                                              |
| headerClassName | String                                       |         | Class of the header cell                                                                                                                                                    |
| headerStyle     | Object                                       |         | Inline style of the header cell (merged after `width` / `minWidth`)                                                                                                         |

Exports include all sorted and filtered records (not only the current page).

## Upgrading to 2.0

### Renamed props and options

2.0 has one camelCase API. **Every 1.x name still works** as a deprecated alias (it logs one `console.warn` per name in development builds) and will be removed in 3.0. When both names are set, the new one wins.

| 1.x                                                                        | 2.0                                                                                             |
| -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `dynamic`, `total_record`                                                  | `serverSide`, `totalRecords`                                                                    |
| `onRowClicked`, `onSort`                                                   | `onRowClick`, `sortFn`                                                                          |
| `tHeadClassName`                                                           | `classNames.thead`                                                                              |
| `config.key_column`                                                        | `rowKey` prop (also accepts a function)                                                         |
| `config.page_size`, `config.sort`                                          | `defaultPageSize`, `defaultSort` props (or controlled `pageSize` / `sort`)                      |
| `config.button: { excel, csv, print }`, `config.filename`                  | `config.export: { excel, csv, print, filename }`                                                |
| `config.button.extra`                                                      | not needed: `extraButtons` show whenever the array is non-empty                                 |
| `config.length_menu`, `config.show_length_menu: false`                     | `config.lengthMenu`, `config.lengthMenu: false`                                                 |
| `show_filter`, `show_info`, `show_pagination`, `show_first`, `show_last`   | `showSearch`, `showInfo`, `showPagination`, `showFirst`, `showLast`                             |
| `sticky_header`                                                            | `stickyHeader`                                                                                  |
| `pagination: 'advance'`                                                    | `pagination: 'advanced'`                                                                        |
| `language.length_menu`, `filter`, `no_data_text`, `loading_text`, `button` | `language.lengthMenu`, `searchPlaceholder`, `noData`, `loading`, `export`                       |
| `column.text`, `column.TrOnlyClassName`                                    | `column.header`, `column.headerClassName`                                                       |
| `icons.sort_asc` / `sort_desc` / `sort_none`                               | `icons.sortAsc` / `sortDesc` / `sortNone`                                                       |
| `onChange({ filter_value, page_number, page_size, sort_order })`           | `onChange({ search, page, pageSize, sort }, { reason })` (the old keys are still on the object) |
| `onPageChange({ previous_page, current_page })`                            | `onPageChange({ previousPage, page })` (the old keys are still on the object)                   |

### Behavior changes

- **`className`** now goes on the root container. Use `classNames.table` for the `<table>`.
- **The default `id`** is a unique `useId()` value instead of `"as-react-datatable"`, so two tables on one page no longer share ids. Pass `id` to keep a fixed one.
- **`extraButtons`** render without `button.extra: true`. An explicit legacy `button: { extra: false }` still hides them. They no longer get the made-up title "Export to PDF".
- **Server-side search** is debounced by 300 ms (`config.searchDebounce: 0` restores per-keystroke `onChange`).
- **Clickable rows** (`onRowClick`) are focusable and activate with Enter/Space, so the handler's event can be a `KeyboardEvent`.
- **`defaultConfig`** is deeply frozen and uses the 2.0 shape.
- **`exportValue`** receives the record's index in the `records` prop (it used to get its position in the sorted list).
- The advanced pagination modifier is `asrt-pagination--advanced` (was `--advance`).

### Markup and styling changes

- **BEM class names only.** 2.0 no longer emits Bootstrap classes; import `styles.css` for the default look. Every element has a BEM class instead (see [Class names (BEM)](#class-names-bem)), and the old `asrt-*` / legacy hooks were renamed:

  | 1.x                                                              | 2.0                                                                     |
  | ---------------------------------------------------------------- | ----------------------------------------------------------------------- |
  | `.as-react-table` root, `data-theme` / `data-density` attributes | `.asrt` with `asrt--theme-*` / `asrt--density-*` modifiers              |
  | `asrt-sticky`                                                    | `asrt--sticky`                                                          |
  | `table-head` toolbar                                             | `asrt-toolbar` (`__start`, `__end`)                                     |
  | `table_filter`, search input                                     | `asrt-filter`, `asrt-filter__input`                                     |
  | `table_tools`, `buttons-excel` / `buttons-csv` / `buttons-print` | `asrt-export`, `asrt-export__button--excel` / `--csv` / `--print`       |
  | `table-body` wrapper                                             | `asrt__scroller`                                                        |
  | `table` + flag classes on `<table>`                              | `asrt-table` + `--bordered` / `--striped` / `--hover`                   |
  | `sortable`, `asc`, `desc` on `<th>`                              | `asrt-table__header-cell--sortable` / `--sorted-asc` / `--sorted-desc`  |
  | `table-foot`                                                     | `asrt-footer` (`__start`, `__end`, `__nav`)                             |
  | `page-item active` / `disabled`, `page-link`                     | `asrt-pagination__item--active` / `--disabled`, `asrt-pagination__link` |

- **Stylesheet.** `styles.css` is a complete theme, split into one file per component. Global `--asrt-*` tokens keep their names; the part-specific ones became component tokens (`--asrt-page-size-width` → `--asrt-length-menu-select-width`, `--asrt-sort-indicator-color` → `--asrt-table-sort-color`, `--asrt-sort-indicator-inactive-opacity` → `--asrt-table-sort-inactive-opacity`, `--asrt-loading-bg` → `--asrt-table-loading-bg`; `--asrt-addon-bg` was removed).
- **`className`** is appended to the `<table>` BEM classes instead of replacing a default.
- **Icons.** Export buttons render inline SVGs instead of Font Awesome `<i class="fa ...">` tags. Sort indicators are a `<span class="asrt-table__sort-icon">` inside sortable headers instead of a CSS `::after`.
- **Export buttons.** The print button is titled "Print" (was "Export to PDF"). Titles come from `language.button`; `aria-controls="configuration_tbl"` was removed.
- **Info text** is wrapped in `<span class="asrt-info">`, and ellipsis pagination items are marked disabled.
- **`column.align`** now also aligns body cells.
- **Loading / empty rows** use classes instead of the deprecated `align="center"` attribute.

## Development

Requires Node.js >= 18.

| Script              | Description                                                  |
| ------------------- | ------------------------------------------------------------ |
| `npm run build`     | Build ESM, CJS and type declarations into `dist/` with tsup  |
| `npm run dev`       | Build in watch mode                                          |
| `npm run typecheck` | Type-check with `tsc --noEmit`                               |
| `npm run lint`      | Lint with ESLint and Stylelint (`lint:fix` to auto-fix)      |
| `npm run format`    | Format with Prettier (`format:check` to verify)              |
| `npm test`          | Run the test suite once with Vitest (`test:watch` to watch)  |
| `npm run coverage`  | Run the tests with coverage                                  |
| `npm run storybook` | Start Storybook on port 6006 (`build-storybook` to build it) |
