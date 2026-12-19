# react-datatable

[![npm version](https://img.shields.io/npm/v/@ashvin27/react-datatable.svg)](https://www.npmjs.com/package/@ashvin27/react-datatable)
[![Known Vulnerabilities](https://snyk.io/test/github/ashvin27/react-datatable/badge.svg?targetFile=package.json)](https://snyk.io/test/github/ashvin27/react-datatable?targetFile=package.json)

ReactDatatable is a component which provide ability to create multifunctional table using single component like jQuery Datatable. It's fully customizable and easy to integrate in any react component. Bootstrap compatible.

## Features

- Lightweight, zero runtime dependencies (only `react` / `react-dom` as peers)
- Written in TypeScript, ships its own type definitions
- Fully customizable (JSX cells, language strings, styles, callbacks)
- Client-side & server-side pagination
- Column sorting with accessible, keyboard-operable headers (`aria-sort`, Enter/Space)
- Filtering
- Excel, CSV and print export
- Minimal design, Bootstrap-compatible markup, optional default stylesheet
- Fully controllable via optional props and callbacks

## Example

[http://react-datatable.in/](http://react-datatable.in/)

## Installation

With [npm](https://npmjs.org/) installed, run

```
npm i @ashvin27/react-datatable
```

Requires React 17 or 18 (`react` and `react-dom` are peer dependencies).

## Styles

The component renders Bootstrap-compatible markup (`row`, `col-md-6`, `form-control`, `page-item`, ...) plus `asrt-*` class hooks, so it looks right in a Bootstrap 4/5 app out of the box. A small optional stylesheet adds layout, sort indicators and loading styles, and works with or without Bootstrap:

```ts
import '@ashvin27/react-datatable/styles.css';
```

Theme it by overriding these CSS custom properties on `.as-react-table` (or any ancestor):

| Custom property                          | Default        | Description                            |
| ---------------------------------------- | -------------- | -------------------------------------- |
| `--asrt-accent`                          | `#2196f3`      | Accent color (focus outline, links)    |
| `--asrt-sort-indicator-color`            | `currentColor` | Color of the sort arrows               |
| `--asrt-sort-indicator-inactive-opacity` | `0.35`         | Opacity of the inactive sort arrow     |
| `--asrt-loading-bg`                      | `#fff`         | Background of the loading row          |
| `--asrt-addon-bg`                        | `transparent`  | Background of the length-menu addons   |
| `--asrt-filter-width`                    | `250px`        | Width of the filter input              |
| `--asrt-page-size-width`                 | `70px`         | Width of the page-size `select`        |
| `--asrt-gap`                             | `5px`          | Gap between header controls            |
| `--asrt-body-spacing`                    | `16px`         | Space between the header and the table |

```css
.as-react-table {
  --asrt-accent: #6f42c1;
  --asrt-filter-width: 320px;
}
```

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
  page_size: 10,
  length_menu: [10, 20, 50],
  button: { excel: true, csv: true, print: true, extra: true },
  sort: { column: 'name', order: 'asc' },
};

export function App() {
  const editRecord = (record: Restaurant) => console.log('Edit Record', record);
  const deleteRecord = (record: Restaurant) => console.log('Delete Record', record);

  const columns: Column<Restaurant>[] = [
    { key: 'name', text: 'Name', className: 'name', align: 'left', sortable: true },
    { key: 'address', text: 'Address', className: 'address', align: 'left', sortable: true },
    { key: 'postcode', text: 'Postcode', className: 'postcode', sortable: true },
    {
      key: 'rating',
      text: 'Rating',
      className: 'rating',
      sortable: true,
      cell: (record) => <strong>{record.rating.toFixed(1)}</strong>,
      // JSX cells can't be exported as text; provide a plain value instead.
      exportValue: (record) => record.rating,
    },
    { key: 'type_of_food', text: 'Type of Food', className: 'type_of_food', sortable: true },
    {
      key: 'action',
      text: 'Action',
      className: 'action',
      sortable: false,
      cell: (record) => (
        <>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => editRecord(record)}
            style={{ marginRight: '5px' }}
          >
            Edit
          </button>
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => deleteRecord(record)}
          >
            Delete
          </button>
        </>
      ),
      exportValue: () => '',
    },
  ];

  const extraButtons: ExtraButton[] = [
    {
      className: 'btn btn-primary buttons-pdf',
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
      extraButtons={extraButtons}
      onRowClicked={(event, record, rowIndex) => console.log(record, rowIndex)}
    />
  );
}
```

### Server-side mode

Set `dynamic` to render `records` as-is (no client-side sort, filter or pagination). `total_record` drives the page count and the info text, and `onChange` reports the new table state so you can fetch the matching page:

```tsx
import { useEffect, useState } from 'react';
import ReactDatatable from '@ashvin27/react-datatable';
import type { TableChangeEvent } from '@ashvin27/react-datatable';

// `Restaurant` and `columns` as in the example above.

export function ServerTable() {
  const [query, setQuery] = useState<TableChangeEvent>({
    filter_value: '',
    page_number: 1,
    page_size: 10,
    sort_order: false,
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
      dynamic
      records={rows}
      total_record={total}
      loading={loading}
      columns={columns}
      onChange={setQuery}
    />
  );
}
```

`onChange` is called from the event handler with the state **after** the action (filter typed, page size changed, column sorted, page navigated). Filtering and page-size changes reset `page_number` to 1.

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

Exported types: `ReactDatatableProps`, `Column`, `TableConfig`, `ResolvedTableConfig`, `Language`, `PaginationLanguage`, `ButtonConfig`, `ExtraButton`, `TableChangeEvent`, `PageChangeEvent`, `SortState`, `SortOrder`, `PaginationType`, `Align`, `DataRecord`. The resolved `defaultConfig` object is exported too.

## Props

| Name           | Type                                                     | Default                                | Description                                                                                                                                                                                                                                     |
| -------------- | -------------------------------------------------------- | -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| id             | String                                                   | `"as-react-datatable"`                 | Identifier of the `<table>`; the container and body get `<id>-container` / `<id>-table-body`                                                                                                                                                    |
| className      | String                                                   | `"table table-bordered table-striped"` | Class of the `<table>` element                                                                                                                                                                                                                  |
| tHeadClassName | String                                                   | `""`                                   | Class of the `<thead>` element                                                                                                                                                                                                                  |
| columns        | `Column[]`                                               | `[]`                                   | Column configuration, see [Columns](#columns)                                                                                                                                                                                                   |
| records        | `Object[]`                                               | `[]`                                   | Table records                                                                                                                                                                                                                                   |
| config         | `TableConfig`                                            |                                        | Table configuration, see [Options](#options)                                                                                                                                                                                                    |
| dynamic        | Boolean                                                  | `false`                                | Server-side mode: `records` are rendered as-is and `total_record` drives pagination                                                                                                                                                             |
| total_record   | Number                                                   | `0`                                    | Total number of records on the server (used when `dynamic` is true)                                                                                                                                                                             |
| loading        | Boolean                                                  | `false`                                | Shows `language.loading_text` instead of the rows, e.g. while fetching from the server                                                                                                                                                          |
| extraButtons   | `ExtraButton[]`                                          |                                        | Custom buttons rendered after the export buttons. Each item: `{ className?, title?, children?, onClick?(event), onDoubleClick?(event) }`. Shown only when `config.button.extra` is `true`                                                       |
| onChange       | `(data: TableChangeEvent) => void`                       |                                        | Called on every table action (filter, page size, sort, page change) with the **new** state: `{ filter_value, page_number, page_size, sort_order }`, where `sort_order` is `{ column, order }` or `false`                                        |
| onPageChange   | `(data: PageChangeEvent) => void`                        |                                        | Called after navigating to a different page with `{ previous_page, current_page }`                                                                                                                                                              |
| onRowClicked   | `(event, record, rowIndex) => void`                      |                                        | Called when a row is clicked. `rowIndex` is the record's index in the `records` prop (not its visible position)                                                                                                                                 |
| onSort         | `(column: string, records: Object[], order) => Object[]` |                                        | Custom sort for client-side mode. Receives the sort column key, the records and `"asc"`/`"desc"`, and must return the sorted array. Replaces the built-in sort (which compares numeric strings as numbers and other strings case-insensitively) |

## Options

Pass these in the `config` prop. All are optional. `button`, `language` and `language.pagination` are deep-merged with the defaults, so you can override a single key.

| Name             | Type                           | Default                                                    | Description                                                                                      |
| ---------------- | ------------------------------ | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| key_column       | String                         | `"id"`                                                     | Record property used as the React key of each row                                                |
| button           | Object                         | `{ excel: false, print: false, csv: false, extra: false }` | Enable the Excel, CSV and print export buttons, and `extra` to show `extraButtons`               |
| filename         | String                         | `"table"`                                                  | Export filename (without extension); also the print window title                                 |
| language         | Object                         | see below                                                  | UI strings                                                                                       |
| length_menu      | Number[]                       | `[10, 25, 50, 75, 100]`                                    | Options of the page-size `select` (an "All" option is always appended)                           |
| page_size        | Number                         | `10`                                                       | Initial number of rows per page                                                                  |
| sort             | `{ column, order }` \| `false` | `false` (no initial sort)                                  | Initial sort; `order` is `"asc"` or `"desc"`                                                     |
| pagination       | String                         | `"basic"`                                                  | Pagination type: `"basic"` (first/previous/page input/next/last) or `"advance"` (numbered pages) |
| show_filter      | Boolean                        | `true`                                                     | Show the filter input                                                                            |
| show_first       | Boolean                        | `true`                                                     | Show the "First" button (basic pagination)                                                       |
| show_info        | Boolean                        | `true`                                                     | Show the info text                                                                               |
| show_last        | Boolean                        | `true`                                                     | Show the "Last" button (basic pagination)                                                        |
| show_length_menu | Boolean                        | `true`                                                     | Show the page-size menu                                                                          |
| show_pagination  | Boolean                        | `true`                                                     | Show the pagination                                                                              |

### Language

| Key          | Default                                                                | Description                                                    |
| ------------ | ---------------------------------------------------------------------- | -------------------------------------------------------------- |
| length_menu  | `"Show _MENU_ records per page"`                                       | `_MENU_` is replaced by the page-size `select`                 |
| filter       | `"Search in records..."`                                               | Placeholder of the filter input                                |
| info         | `"Showing _START_ to _END_ of _TOTAL_ entries"`                        | `_START_`, `_END_` and `_TOTAL_` are replaced with the numbers |
| pagination   | `{ first: "First", previous: "Previous", next: "Next", last: "Last" }` | Pagination button labels                                       |
| no_data_text | `"No rows found"`                                                      | Shown when there are no rows                                   |
| loading_text | `"Loading..."`                                                         | Shown while `loading` is true                                  |

```ts
const config: TableConfig = {
  language: {
    filter: 'Search...',
    pagination: { previous: '‹', next: '›' }, // first/last keep their defaults
  },
};
```

## Columns

| Name            | Type                                  | Default | Description                                                                                                                                                                            |
| --------------- | ------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| key             | String                                |         | Record property displayed in the cell; also the sort and filter key                                                                                                                    |
| text            | String                                |         | Header text                                                                                                                                                                            |
| sortable        | Boolean                               | `false` | Whether clicking (or pressing Enter/Space on) the header sorts by this column                                                                                                          |
| align           | String                                |         | Header alignment, applied as a `text-<align>` class (e.g. `left`, `center`, `right`)                                                                                                   |
| width           | String \| Number                      |         | Column width (accepted for backward compatibility; not currently applied to the markup)                                                                                                |
| className       | String                                |         | Class of the body cells (use `TrOnlyClassName` for the header)                                                                                                                         |
| TrOnlyClassName | String                                |         | Class of the header cell only; does not inherit `className`                                                                                                                            |
| cell            | `(record, index) => ReactNode`        |         | Custom cell renderer (any JSX). `index` is the record's index in the `records` prop                                                                                                    |
| exportValue     | `(record, index) => string \| number` |         | Plain value used by Excel/CSV/print export. Without it, export uses a string/number `cell` result (HTML stripped), otherwise `record[key]`. JSX is never exported as `[object Object]` |

Exports include all sorted and filtered records (not only the current page).

## Development

Requires Node.js >= 18.

| Script              | Description                                                  |
| ------------------- | ------------------------------------------------------------ |
| `npm run build`     | Build ESM, CJS and type declarations into `dist/` with tsup  |
| `npm run dev`       | Build in watch mode                                          |
| `npm run typecheck` | Type-check with `tsc --noEmit`                               |
| `npm run lint`      | Lint with ESLint (`lint:fix` to auto-fix)                    |
| `npm run format`    | Format with Prettier (`format:check` to verify)              |
| `npm test`          | Run the test suite once with Vitest (`test:watch` to watch)  |
| `npm run coverage`  | Run the tests with coverage                                  |
| `npm run storybook` | Start Storybook on port 6006 (`build-storybook` to build it) |
