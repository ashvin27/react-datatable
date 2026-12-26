import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { type CSSProperties, useCallback, useEffect, useRef, useState } from 'react';
import { type Restaurant, restaurants } from './__fixtures__/restaurants';
import { ReactDatatable } from './ReactDatatable';
import type {
  Column,
  DatatableHandle,
  ReactDatatableProps,
  SortState,
  TableStateSnapshot,
} from './types';

const baseColumns: Column<Restaurant>[] = [
  { key: 'name', header: 'Name', className: 'name', align: 'left', sortable: true },
  { key: 'address', header: 'Address', className: 'address', align: 'left', sortable: true },
  { key: 'postcode', header: 'Postcode', className: 'postcode', sortable: true },
  { key: 'rating', header: 'Rating', className: 'rating', align: 'left', sortable: true },
  {
    key: 'type_of_food',
    header: 'Type of Food',
    className: 'type_of_food',
    align: 'left',
    sortable: true,
  },
];

const meta = {
  title: 'ReactDatatable',
  component: ReactDatatable<Restaurant>,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
  },
  args: {
    columns: baseColumns,
    records: restaurants,
    config: { lengthMenu: [10, 20, 50] },
    onChange: fn(),
    onPageChange: fn(),
    onRowClick: fn(),
  },
  argTypes: {
    columns: {
      description:
        'Column definitions: `key` (dotted paths allowed), `header`, `sortable`, `align`, `width`, `hidden`, `searchable`, `exportable`, `cell`, `sortValue`, `searchValue`, `exportValue`.',
      control: false,
    },
    records: {
      description: 'Rows to display. With `serverSide` these are rendered as-is (one page).',
      control: 'object',
    },
    config: {
      description:
        'Table configuration. Nested `export`, `language` (and its `pagination`, `export`, `aria`) are deep-merged with the defaults.',
      control: 'object',
    },
    serverSide: {
      description:
        'Server-side mode: the table does not filter/sort/paginate locally; use `onChange` to fetch data and `totalRecords` for pagination.',
      control: 'boolean',
    },
    totalRecords: {
      description: 'Total number of records on the server (used only with `serverSide`).',
      control: 'number',
    },
    loading: {
      description: 'Shows the loading row (`config.language.loading`).',
      control: 'boolean',
    },
    extraButtons: { description: 'Extra toolbar buttons.', control: false },
    toolbarActions: { description: 'Free-form content at the end of the toolbar.', control: false },
    id: { description: 'DOM id of the `<table>` (default: a unique `useId()`).', control: 'text' },
    className: { description: 'Class applied to the root container.', control: 'text' },
    onChange: {
      description:
        'Called with the new `{ search, page, pageSize, sort }` and `{ reason }` after any change.',
      table: { category: 'Events' },
    },
    onPageChange: {
      description: 'Called with `{ previousPage, page }` when the page changes.',
      table: { category: 'Events' },
    },
    onRowClick: {
      description:
        'Called with `(event, record, rowIndex)` when a row is clicked or activated with Enter/Space.',
      table: { category: 'Events' },
    },
    sortFn: {
      description: 'Custom client-side sort: `(column, records, order) => sortedRecords`.',
      control: false,
      table: { category: 'Events' },
    },
  },
} satisfies Meta<typeof ReactDatatable<Restaurant>>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Client-side table with sortable columns and the built-in export buttons. */
export const Basic: Story = {
  args: {
    config: {
      lengthMenu: [10, 20, 50],
      export: { excel: true, print: true, csv: true, filename: 'restaurants' },
    },
  },
};

/** Numbered pagination (`pagination: 'advanced'`) with five rows per page. */
export const AdvancedPagination: Story = {
  args: {
    defaultPageSize: 5,
    config: { lengthMenu: [5, 10, 25], pagination: 'advanced' },
  },
};

/** Small icon button for the demo action column. */
const actionButton: CSSProperties = {
  padding: '2px 8px',
  border: '1px solid currentColor',
  borderRadius: 6,
  background: 'transparent',
  color: '#2563eb',
  cursor: 'pointer',
};

const customColumns: Column<Restaurant>[] = [
  ...baseColumns.filter((column) => column.key !== 'rating' && column.key !== 'type_of_food'),
  {
    key: 'rating',
    header: 'Rating',
    sortable: true,
    align: 'left',
    cell: (record) => (
      <span>
        <i className="fa fa-star" style={{ color: '#f59e0b' }} aria-hidden="true" /> {record.rating}{' '}
        · {record.type_of_food}
      </span>
    ),
    exportValue: (record) => `${record.rating} (${record.type_of_food})`,
  },
  {
    key: 'action',
    header: 'Action',
    width: 100,
    align: 'left',
    sortable: false,
    cell: (record) => (
      <>
        <button
          type="button"
          style={{ ...actionButton, marginRight: 5 }}
          title={`Edit ${record.name}`}
          onClick={(event) => {
            event.stopPropagation();
            window.alert(`Edit ${record.name}`);
          }}
        >
          <i className="fa fa-edit" aria-hidden="true" />
        </button>
        <button
          type="button"
          style={{ ...actionButton, color: '#dc2626' }}
          title={`Delete ${record.name}`}
          onClick={(event) => {
            event.stopPropagation();
            window.alert(`Delete ${record.name}`);
          }}
        >
          <i className="fa fa-trash" aria-hidden="true" />
        </button>
      </>
    ),
    exportable: false,
  },
];

/**
 * Custom `cell` renderers: a computed Rating column (with a plain `exportValue` for
 * CSV/Excel/print) and an Action column with edit/delete buttons.
 */
export const CustomCells: Story = {
  args: {
    columns: customColumns,
    config: { export: { excel: true, csv: true, print: true, filename: 'restaurants' } },
  },
};

const LATENCY_MS = 400;

interface ServerResponse {
  records: Restaurant[];
  total: number;
}

/** Simulates a backend: filters, sorts and slices the fixture. */
function queryServer(query: TableStateSnapshot): ServerResponse {
  const needle = query.search.trim().toLowerCase();
  let rows = needle
    ? restaurants.filter((row) =>
        Object.values(row).some((value) => String(value).toLowerCase().includes(needle)),
      )
    : [...restaurants];

  const { sort } = query;
  if (sort) {
    const direction = sort.order === 'desc' ? -1 : 1;
    rows = [...rows].sort((a, b) => {
      const left: unknown = a[sort.column];
      const right: unknown = b[sort.column];
      if (typeof left === 'number' && typeof right === 'number') {
        return (left - right) * direction;
      }
      return String(left).localeCompare(String(right)) * direction;
    });
  }

  const start = (query.page - 1) * query.pageSize;
  return { records: rows.slice(start, start + query.pageSize), total: rows.length };
}

type ServerSideTableProps = Pick<
  ReactDatatableProps<Restaurant>,
  'columns' | 'config' | 'onChange' | 'onPageChange' | 'onRowClick'
>;

function ServerSideTable({ columns, config, onChange, ...rest }: ServerSideTableProps) {
  const [records, setRecords] = useState<Restaurant[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  /** Schedules a "request"; state is only updated when the response arrives. */
  const request = useCallback((query: TableStateSnapshot) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const response = queryServer(query);
      setRecords(response.records);
      setTotal(response.total);
      setLoading(false);
    }, LATENCY_MS);
  }, []);

  // Initial load (`loading` already starts as true).
  useEffect(() => {
    request({ search: '', page: 1, pageSize: 10, sort: false });
    return () => clearTimeout(timer.current);
  }, [request]);

  return (
    <ReactDatatable<Restaurant>
      {...rest}
      columns={columns}
      config={config}
      records={records}
      serverSide
      totalRecords={total}
      loading={loading}
      onChange={(query, meta) => {
        onChange?.(query, meta);
        setLoading(true);
        request(query);
      }}
    />
  );
}

/**
 * Server-side mode (`serverSide`): the wrapper fetches each page from a simulated server
 * (~400ms latency) in `onChange`, and passes `totalRecords` and `loading`. Typing in the search
 * is debounced (300ms by default in server-side mode), so one request is sent per pause.
 */
export const ServerSide: Story = {
  args: {
    config: { lengthMenu: [5, 10, 20] },
  },
  render: (args) => (
    <ServerSideTable
      columns={args.columns}
      config={args.config}
      onChange={args.onChange}
      onPageChange={args.onPageChange}
      onRowClick={args.onRowClick}
    />
  ),
};

/** The loading row shown while data is being fetched. */
export const Loading: Story = {
  args: {
    loading: true,
  },
};

/** No records: shows `language.noData`. */
export const Empty: Story = {
  args: {
    records: [],
  },
};

/**
 * Partial `language` override. Only the keys provided are replaced; the rest (and any
 * missing `pagination` labels) fall back to the defaults via deep merge.
 */
export const CustomLanguage: Story = {
  args: {
    config: {
      language: {
        lengthMenu: 'Mostrar _MENU_ registros por página',
        searchPlaceholder: 'Buscar registros...',
        info: ({ start, end, total }) => `Mostrando ${start} a ${end} de ${total} registros`,
        all: 'Todos',
        noData: 'No se encontraron registros',
        pagination: { previous: 'Anterior', next: 'Siguiente' },
        aria: { search: 'Buscar', pageSize: 'Registros por página', pageInput: 'Página _PAGE_' },
      },
    },
  },
};

/** Custom toolbar buttons via `extraButtons` (shown whenever the array is non-empty). */
export const ExtraButtons: Story = {
  args: {
    config: { export: { csv: true } },
    extraButtons: [
      {
        title: 'Refresh data',
        children: [
          <span key="refresh">
            <i className="fa fa-refresh" aria-hidden="true" /> Refresh
          </span>,
        ],
        onClick: fn(),
      },
      {
        title: 'Add record',
        children: (
          <span>
            <i className="fa fa-plus" aria-hidden="true" /> Add
          </span>
        ),
        onClick: fn(),
      },
    ],
  },
};

/** Table only: filter, length menu and info text hidden. */
export const MinimalUI: Story = {
  args: {
    config: { showSearch: false, lengthMenu: false, showInfo: false },
  },
};

/** Toolbar content via `toolbarActions` (any JSX). */
export const ToolbarActions: Story = {
  args: {
    config: { export: { csv: true } },
    toolbarActions: (
      <button type="button" style={actionButton} onClick={fn()}>
        + New restaurant
      </button>
    ),
  },
};

function ControlledTable(props: Pick<ReactDatatableProps<Restaurant>, 'columns' | 'onChange'>) {
  const ref = useRef<DatatableHandle>(null);
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<SortState | false>({ column: 'rating', order: 'desc' });
  const [search, setSearch] = useState('');
  return (
    <>
      <p style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <code>
          page={page} sort={sort ? `${sort.column} ${sort.order}` : 'none'} search=&quot;{search}
          &quot;
        </code>
        <button type="button" onClick={() => setPage(1)}>
          Page 1
        </button>
        <button type="button" onClick={() => ref.current?.reset()}>
          Reset (ref)
        </button>
        <button type="button" onClick={() => ref.current?.exportCsv()}>
          Export CSV (ref)
        </button>
      </p>
      <ReactDatatable<Restaurant>
        ref={ref}
        columns={props.columns}
        records={restaurants}
        page={page}
        sort={sort}
        search={search}
        defaultSort={{ column: 'rating', order: 'desc' }}
        onChange={(state, meta) => {
          props.onChange?.(state, meta);
          setPage(state.page);
          setSort(state.sort);
          setSearch(state.search);
        }}
      />
    </>
  );
}

/**
 * Controlled `page`, `sort` and `search` held in parent state (as you would for URL sync), plus
 * the `ref` handle (`reset()`, `exportCsv()`).
 */
export const Controlled: Story = {
  render: (args) => <ControlledTable columns={args.columns} onChange={args.onChange} />,
};

/** 1.x snake_case props and config keep working (with one deprecation warning each in dev). */
export const Legacy1xConfig: Story = {
  args: {
    config: {
      page_size: 5,
      length_menu: [5, 10],
      show_filter: true,
      button: { csv: true },
      language: { filter: 'Search (1.x key)...' },
    },
  },
};
