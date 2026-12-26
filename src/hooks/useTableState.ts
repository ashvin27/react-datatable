import { useEffect, useReducer, useRef } from 'react';
import type {
  ChangeMeta,
  ChangeReason,
  PageChangeEvent,
  SortState,
  TableChangeEvent,
} from '../types';
import { clampPage } from '../utils/paginate';
import { warnOnce } from '../utils/warn';

export interface TableState {
  filter: string;
  pageSize: number;
  /** Requested 1-based page (may exceed the page count until clamped by `useTableData`). */
  pageNumber: number;
  sort: SortState | false;
  /** Pending text typed in the page input; null when the input shows the current page. */
  tempPage: string | null;
}

export type TableAction =
  | { type: 'filter'; value: string }
  | { type: 'pageSize'; size: number }
  | { type: 'sort'; column: string }
  | { type: 'setSort'; sort: SortState | false }
  | { type: 'goTo'; page: number; pages: number }
  | { type: 'tempPage'; value: string | null }
  | { type: 'replace'; state: TableState };

/** Initial values of the uncontrolled state. */
export interface TableStateDefaults {
  search?: string;
  page?: number;
  pageSize: number;
  sort: SortState | false;
}

/** Controlled values; `undefined` means "uncontrolled". */
export interface TableStateControl {
  search?: string;
  page?: number;
  pageSize?: number;
  sort?: SortState | false;
}

export function initTableState(defaults: TableStateDefaults): TableState {
  return {
    filter: defaults.search ?? '',
    pageSize: defaults.pageSize,
    pageNumber: defaults.page ?? 1,
    sort: defaults.sort,
    tempPage: null,
  };
}

/** Pure transition. `goTo` clamps to 1..pages and ignores NaN. */
export function tableReducer(state: TableState, action: TableAction): TableState {
  switch (action.type) {
    case 'filter':
      return { ...state, filter: action.value, pageNumber: 1, tempPage: null };
    case 'pageSize':
      return { ...state, pageSize: action.size, pageNumber: 1, tempPage: null };
    case 'sort': {
      const current = state.sort && state.sort.column === action.column ? state.sort.order : null;
      return {
        ...state,
        sort: { column: action.column, order: current === 'asc' ? 'desc' : 'asc' },
      };
    }
    case 'setSort':
      return { ...state, sort: action.sort };
    case 'goTo': {
      if (Number.isNaN(action.page)) return { ...state, tempPage: null };
      return { ...state, pageNumber: clampPage(action.page, action.pages), tempPage: null };
    }
    case 'tempPage':
      return { ...state, tempPage: action.value };
    case 'replace':
      return action.state;
  }
}

export interface TableStateCallbacks {
  onChange?: (data: TableChangeEvent, meta: ChangeMeta) => void;
  onPageChange?: (data: PageChangeEvent) => void;
  onPageSizeChange?: (pageSize: number) => void;
  onSortChange?: (sort: SortState | false) => void;
  onSearchChange?: (search: string) => void;
}

export interface TableStateActions {
  setFilter: (value: string) => void;
  setPageSize: (size: number) => void;
  /** Toggle sort on `column`: an unsorted column starts asc, then asc ⇄ desc. */
  toggleSort: (column: string, pages?: number) => void;
  setSort: (sort: SortState | false, pages?: number) => void;
  /** Go to `page` (clamped to 1..pages); NaN and the current page are ignored. */
  goToPage: (page: number, pages: number) => void;
  setTempPage: (value: string) => void;
  /** Commit the page input: numeric text navigates (clamped), anything else resets it. */
  commitTempPage: (value: string, pages: number) => void;
  /** Back to the defaults. */
  reset: () => void;
}

export function toChangeEvent(state: TableState, pages?: number): TableChangeEvent {
  const page = pages === undefined ? state.pageNumber : clampPage(state.pageNumber, pages);
  return {
    search: state.filter,
    page,
    pageSize: state.pageSize,
    sort: state.sort,
    filter_value: state.filter,
    page_number: page,
    page_size: state.pageSize,
    sort_order: state.sort,
  };
}

const sameSort = (a: SortState | false, b: SortState | false) =>
  a === b || (!!a && !!b && a.column === b.column && a.order === b.order);

/** Warn when a `default*` value changes after mount: it only sets the initial state. */
function useDefaultsWarning(defaults: TableStateDefaults, control: TableStateControl) {
  const initial = useRef(defaults);
  useEffect(() => {
    const { search, page, pageSize, sort } = initial.current;
    const changed =
      (control.search === undefined && defaults.search !== search) ||
      (control.page === undefined && defaults.page !== page) ||
      (control.pageSize === undefined && defaults.pageSize !== pageSize) ||
      (control.sort === undefined && !sameSort(defaults.sort, sort));
    if (!changed) return;
    warnOnce(
      'default-changed',
      'A default value (defaultPage / defaultPageSize / defaultSort / defaultSearch, or config ' +
        'page_size / sort) changed after mount; it only sets the initial state. Use the ' +
        'controlled props (page, pageSize, sort, search) to drive the state.',
    );
  });
}

/**
 * Table UI state. Each slice is controlled when its prop is defined, otherwise kept internally.
 * Every action computes the next state and reports it synchronously from the event handler to
 * `onChange` (and the matching fine-grained callback). Controlled slices only change when the
 * parent passes the new value back.
 */
export function useTableState(
  defaults: TableStateDefaults,
  control: TableStateControl = {},
  callbacks: TableStateCallbacks = {},
): { state: TableState; actions: TableStateActions } {
  const [internal, dispatch] = useReducer(tableReducer, defaults, initTableState);
  const callbacksRef = useRef(callbacks);
  useEffect(() => {
    callbacksRef.current = callbacks;
  });
  useDefaultsWarning(defaults, control);

  const state: TableState = {
    filter: control.search ?? internal.filter,
    pageSize: control.pageSize ?? internal.pageSize,
    pageNumber: control.page ?? internal.pageNumber,
    sort: control.sort ?? internal.sort,
    tempPage: internal.tempPage,
  };

  const commit = (next: TableState, reason: ChangeReason, pages?: number): TableState => {
    dispatch({ type: 'replace', state: next });
    const cb = callbacksRef.current;
    cb.onChange?.(toChangeEvent(next, pages), { reason });
    if (reason === 'search') cb.onSearchChange?.(next.filter);
    if (reason === 'pageSize') cb.onPageSizeChange?.(next.pageSize);
    if (reason === 'sort') cb.onSortChange?.(next.sort);
    return next;
  };

  const apply = (action: TableAction, reason: ChangeReason, pages?: number) =>
    commit(tableReducer(state, action), reason, pages);

  const goToPage = (page: number, pages: number) => {
    const current = clampPage(state.pageNumber, pages);
    if (Number.isNaN(page) || clampPage(page, pages) === current) {
      if (state.tempPage !== null) dispatch({ type: 'tempPage', value: null });
      return;
    }
    const next = apply({ type: 'goTo', page, pages }, 'page', pages);
    callbacksRef.current.onPageChange?.({
      previousPage: current,
      page: next.pageNumber,
      previous_page: current,
      current_page: next.pageNumber,
    });
  };

  const actions: TableStateActions = {
    setFilter: (value) => {
      apply({ type: 'filter', value }, 'search');
    },
    setPageSize: (size) => {
      apply({ type: 'pageSize', size }, 'pageSize');
    },
    toggleSort: (column, pages) => {
      apply({ type: 'sort', column }, 'sort', pages);
    },
    setSort: (sort, pages) => {
      apply({ type: 'setSort', sort }, 'sort', pages);
    },
    goToPage,
    setTempPage: (value) => {
      dispatch({ type: 'tempPage', value });
    },
    commitTempPage: (value, pages) => {
      goToPage(value.trim() === '' ? NaN : Number(value), pages);
    },
    reset: () => {
      commit(initTableState(defaults), 'reset');
    },
  };

  return { state, actions };
}
