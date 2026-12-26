import { createElement } from 'react';
import { render } from '@testing-library/react';
import ReactDatatable, { type Column, type ReactDatatableProps } from '../index';

export interface Rec {
  id: number;
  name: string;
  address: string;
  postcode: string;
  rating: number;
}

const names = [
  'alpha',
  'Bravo',
  'charlie',
  'Delta',
  'echo',
  'Foxtrot',
  'golf',
  'Hotel',
  'india',
  'Juliet',
  'kilo',
  'Lima',
  'mike',
  'November',
  'oscar',
  'Papa',
  'quebec',
  'Romeo',
  'sierra',
  'Tango',
  'uniform',
  'Victor',
  'whiskey',
  'Xray',
  'yankee',
];
const postcodes = [
  '10',
  '9',
  '100',
  '2',
  '25',
  '1',
  '300',
  '42',
  '7',
  '15',
  '8',
  '99',
  '3',
  '1000',
  '11',
  '5',
  '60',
  '4',
  '20',
  '6',
  '13',
  '12',
  '14',
  '16',
  '17',
];

/** 25 records; record id 5 ("echo") has rating 0. */
export const records: Rec[] = names.map((name, i) => ({
  id: i + 1,
  name,
  address: `${i + 1} Main Street`,
  postcode: postcodes[i]!,
  rating: i === 4 ? 0 : (i % 5) + 1,
}));

export const columns: Column[] = [
  { key: 'name', header: 'Name', sortable: true },
  { key: 'address', header: 'Address', sortable: false },
  { key: 'postcode', header: 'Postcode', sortable: true },
  { key: 'rating', header: 'Rating', sortable: true },
];

export function makeRecords(n: number): Rec[] {
  return Array.from({ length: n }, (_, i) => ({
    id: i + 1,
    name: `Name ${i + 1}`,
    address: `${i + 1} Road`,
    postcode: String(i + 1),
    rating: (i % 5) + 1,
  }));
}

export function renderTable(props: Partial<ReactDatatableProps> = {}) {
  const all: ReactDatatableProps = { records, columns, ...props };
  const utils = render(createElement(ReactDatatable, all));
  return {
    ...utils,
    rerenderTable: (next: Partial<ReactDatatableProps> = {}) =>
      utils.rerender(createElement(ReactDatatable, { ...all, ...next })),
  };
}

/** Body rows (tbody tr) of the rendered table. */
export function bodyRows(container: HTMLElement): HTMLTableRowElement[] {
  return Array.from(container.querySelectorAll('tbody tr'));
}

/** Text of the given column (0-based) for every body row. */
export function columnTexts(container: HTMLElement, col: number): string[] {
  return bodyRows(container).map((r) => r.querySelectorAll('td')[col]?.textContent ?? '');
}

export function infoText(container: HTMLElement): string {
  return container.querySelector('.asrt-footer__start')?.textContent ?? '';
}
