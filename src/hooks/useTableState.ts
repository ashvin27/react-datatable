import { useEffect, useReducer, useRef } from 'react';
import type { PageChangeEvent, ResolvedTableConfig, SortState, TableChangeEvent } from '../types';
import { clampPage } from '../utils/paginate';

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
  | { type: 'goTo'; page: number; pages: number }
  | { type: 'tempPage'; value: string | null };

export function initTableState(
  config: Pick<ResolvedTableConfig, 'page_size' | 'sort'>,
): TableState {
  return {
    filter: '',
    pageSize: config.page_size,
    pageNumber: 1,
    sort: config.sort,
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
    case 'goTo': {
      if (Number.isNaN(action.page)) return { ...state, tempPage: null };
      return { ...state, pageNumber: clampPage(action.page, action.pages), tempPage: null };
    }
    case 'tempPage':
      return { ...state, tempPage: action.value };
  }
}

export interface TableStateCallbacks {
  onChange?: (data: TableChangeEvent) => void;
  onPageChange?: (data: PageChangeEvent) => void;
}

export interface TableStateActions {
  setFilter: (value: string) => void;
  setPageSize: (size: number) => void;
  /** Toggle sort on `column`: an unsorted column starts asc, then asc ⇄ desc. */
  toggleSort: (column: string, pages?: number) => void;
  /** Go to `page` (clamped to 1..pages); NaN and the current page are ignored. */
  goToPage: (page: number, pages: number) => void;
  setTempPage: (value: string) => void;
  /** Commit the page input: numeric text navigates (clamped), anything else resets it. */
  commitTempPage: (value: string, pages: number) => void;
}

const toChangeEvent = (state: TableState, pages?: number): TableChangeEvent => ({
  filter_value: state.filter,
  page_number: pages === undefined ? state.pageNumber : clampPage(state.pageNumber, pages),
  page_size: state.pageSize,
  sort_order: state.sort,
});

/**
 * Table UI state. Every action computes the next state and immediately reports it to
 * `onChange` (and `onPageChange` for navigation) from the event handler.
 */
export function useTableState(
  config: Pick<ResolvedTableConfig, 'page_size' | 'sort'>,
  callbacks: TableStateCallbacks = {},
): { state: TableState; actions: TableStateActions } {
  const [state, dispatch] = useReducer(tableReducer, config, initTableState);
  const callbacksRef = useRef(callbacks);
  useEffect(() => {
    callbacksRef.current = callbacks;
  });

  const apply = (action: TableAction, pages?: number): TableState => {
    const next = tableReducer(state, action);
    dispatch(action);
    callbacksRef.current.onChange?.(toChangeEvent(next, pages));
    return next;
  };

  const goToPage = (page: number, pages: number) => {
    const current = clampPage(state.pageNumber, pages);
    if (Number.isNaN(page) || clampPage(page, pages) === current) {
      if (state.tempPage !== null) dispatch({ type: 'tempPage', value: null });
      return;
    }
    const next = apply({ type: 'goTo', page, pages }, pages);
    callbacksRef.current.onPageChange?.({ previous_page: current, current_page: next.pageNumber });
  };

  const actions: TableStateActions = {
    setFilter: (value) => {
      apply({ type: 'filter', value });
    },
    setPageSize: (size) => {
      apply({ type: 'pageSize', size });
    },
    toggleSort: (column, pages) => {
      apply({ type: 'sort', column }, pages);
    },
    goToPage,
    setTempPage: (value) => {
      dispatch({ type: 'tempPage', value });
    },
    commitTempPage: (value, pages) => {
      goToPage(value.trim() === '' ? NaN : Number(value), pages);
    },
  };

  return { state, actions };
}
