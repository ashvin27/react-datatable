import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { type CSSProperties, useCallback, useEffect, useRef, useState } from 'react';
import { type Restaurant, restaurants } from './__fixtures__/restaurants';
import { ReactDatatable } from './ReactDatatable';
import type { Column, ReactDatatableProps, TableChangeEvent } from './types';

const baseColumns: Column<Restaurant>[] = [
  { key: 'name', text: 'Name', className: 'name', align: 'left', sortable: true },
  { key: 'address', text: 'Address', className: 'address', align: 'left', sortable: true },
  { key: 'postcode', text: 'Postcode', className: 'postcode', sortable: true },
  { key: 'rating', text: 'Rating', className: 'rating', align: 'left', sortable: true },
  {
    key: 'type_of_food',
    text: 'Type of Food',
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
    config: {
      page_size: 10,
      length_menu: [10, 20, 50],
      button: { excel: false, print: false, csv: false },
    },
    onChange: fn(),
    onPageChange: fn(),
    onRowClicked: fn(),
  },
  argTypes: {
    columns: {
      description:
        'Column definitions: `key`, `text`, `sortable`, `align`, `width`, `className`, optional `cell` renderer and `exportValue`.',
      control: false,
    },
    records: {
      description: 'Rows to display. In `dynamic` mode these are rendered as-is (one page).',
      control: 'object',
    },
    config: {
      description:
        'Table configuration. Nested `button`, `language` and `language.pagination` objects are deep-merged with the defaults.',
      control: 'object',
    },
    dynamic: {
      description:
        'Server-side mode: the table does not filter/sort/paginate locally; use `onChange` to fetch data and `total_record` for pagination.',
      control: 'boolean',
    },
    total_record: {
      description: 'Total number of records on the server (used only when `dynamic` is true).',
      control: 'number',
    },
    loading: {
      description: 'Shows the loading row (`config.language.loading_text`).',
      control: 'boolean',
    },
    extraButtons: {
      description: 'Extra toolbar buttons, rendered when `config.button.extra` is true.',
      control: false,
    },
    id: { description: 'DOM id of the `<table>` element.', control: 'text' },
    className: { description: 'Class applied to the `<table>` element.', control: 'text' },
    tHeadClassName: { description: 'Class applied to the `<thead>` element.', control: 'text' },
    onChange: {
      description:
        'Called with the new `{ filter_value, page_number, page_size, sort_order }` after any filter, sort, page or page-size change.',
      table: { category: 'Events' },
    },
    onPageChange: {
      description: 'Called with `{ previous_page, current_page }` when the page changes.',
      table: { category: 'Events' },
    },
    onRowClicked: {
      description: 'Called with `(event, record, rowIndex)` when a body row is clicked.',
      table: { category: 'Events' },
    },
    onSort: {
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
      page_size: 10,
      length_menu: [10, 20, 50],
      filename: 'restaurants',
      button: { excel: true, print: true, csv: true },
    },
  },
};

/** Numbered pagination (`pagination: 'advance'`) with five rows per page. */
export const AdvancePagination: Story = {
  args: {
    config: {
      page_size: 5,
      length_menu: [5, 10, 25],
      pagination: 'advance',
    },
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
    text: 'Rating',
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
    text: 'Action',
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
    exportValue: () => '',
  },
];

/**
 * Custom `cell` renderers: a computed Rating column (with a plain `exportValue` for
 * CSV/Excel/print) and an Action column with edit/delete buttons.
 */
export const CustomCells: Story = {
  args: {
    columns: customColumns,
    config: {
      page_size: 10,
      filename: 'restaurants',
      button: { excel: true, csv: true, print: true },
    },
  },
};

const LATENCY_MS = 400;

interface ServerResponse {
  records: Restaurant[];
  total: number;
}

/** Simulates a backend: filters, sorts and slices the fixture. */
function queryServer(query: TableChangeEvent): ServerResponse {
  const needle = query.filter_value.trim().toLowerCase();
  let rows = needle
    ? restaurants.filter((row) =>
        Object.values(row).some((value) => String(value).toLowerCase().includes(needle)),
      )
    : [...restaurants];

  const sort = query.sort_order;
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

  const start = (query.page_number - 1) * query.page_size;
  return { records: rows.slice(start, start + query.page_size), total: rows.length };
}

type ServerSideTableProps = Pick<
  ReactDatatableProps<Restaurant>,
  'columns' | 'config' | 'onChange' | 'onPageChange' | 'onRowClicked'
>;

function ServerSideTable({ columns, config, onChange, ...rest }: ServerSideTableProps) {
  const [records, setRecords] = useState<Restaurant[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  /** Schedules a "request"; state is only updated when the response arrives. */
  const request = useCallback((query: TableChangeEvent) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const response = queryServer(query);
      setRecords(response.records);
      setTotal(response.total);
      setLoading(false);
    }, LATENCY_MS);
  }, []);

  // Initial load (`loading` already starts as true).
  const initialPageSize = config?.page_size ?? 10;
  useEffect(() => {
    request({ filter_value: '', page_number: 1, page_size: initialPageSize, sort_order: false });
    return () => clearTimeout(timer.current);
  }, [request, initialPageSize]);

  return (
    <ReactDatatable<Restaurant>
      {...rest}
      columns={columns}
      config={config}
      records={records}
      dynamic
      total_record={total}
      loading={loading}
      onChange={(query) => {
        onChange?.(query);
        setLoading(true);
        request(query);
      }}
    />
  );
}

/**
 * Server-side mode (`dynamic`): the wrapper fetches each page from a simulated server
 * (~400ms latency) in `onChange`, and passes `total_record` and `loading`.
 */
export const ServerSide: Story = {
  args: {
    config: { page_size: 10, length_menu: [5, 10, 20] },
  },
  render: (args) => (
    <ServerSideTable
      columns={args.columns}
      config={args.config}
      onChange={args.onChange}
      onPageChange={args.onPageChange}
      onRowClicked={args.onRowClicked}
    />
  ),
};

/** The loading row shown while data is being fetched. */
export const Loading: Story = {
  args: {
    loading: true,
  },
};

/** No records: shows `language.no_data_text`. */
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
      page_size: 10,
      language: {
        length_menu: 'Mostrar _MENU_ registros por página',
        filter: 'Buscar registros...',
        info: 'Mostrando _START_ a _END_ de _TOTAL_ registros',
        no_data_text: 'No se encontraron registros',
        pagination: { previous: 'Anterior', next: 'Siguiente' },
      },
    },
  },
};

/** Custom toolbar buttons via `extraButtons` (requires `config.button.extra: true`). */
export const ExtraButtons: Story = {
  args: {
    config: {
      page_size: 10,
      button: { extra: true, csv: true },
    },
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
    config: {
      page_size: 10,
      show_filter: false,
      show_length_menu: false,
      show_info: false,
    },
  },
};
