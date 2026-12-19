import { describe, it, expect } from 'vitest';
import { screen, fireEvent } from '@testing-library/react';
import { renderTable, columnTexts, infoText, bodyRows } from './fixtures';

const search = () => screen.getByPlaceholderText('Search in records...');

describe('filtering', () => {
  it('renders a search input with default placeholder', () => {
    renderTable();
    expect(search()).toHaveAttribute('type', 'search');
  });

  it('filters case-insensitively on string columns', () => {
    const { container } = renderTable();
    fireEvent.change(search(), { target: { value: 'RAVO' } });
    expect(columnTexts(container, 0)).toEqual(['Bravo']);
    expect(infoText(container)).toBe('Showing 1 to 1 of 1 entries');
  });

  it('matches across any column (address)', () => {
    const { container } = renderTable();
    fireEvent.change(search(), { target: { value: '7 main' } });
    // "7 Main Street" and "17 Main Street"
    expect(columnTexts(container, 0)).toEqual(['golf', 'quebec']);
  });

  it('matches numeric-string column (postcode)', () => {
    const { container } = renderTable();
    fireEvent.change(search(), { target: { value: '1000' } });
    expect(columnTexts(container, 0)).toEqual(['November']);
  });

  it('matches number column values via String()', () => {
    const { container } = renderTable({
      records: [
        { id: 1, name: 'a', rating: 42 },
        { id: 2, name: 'b', rating: 7 },
      ],
      columns: [
        { key: 'name', text: 'Name' },
        { key: 'rating', text: 'Rating' },
      ],
    });
    fireEvent.change(search(), { target: { value: '42' } });
    expect(columnTexts(container, 0)).toEqual(['a']);
  });

  it('ignores record keys that are not columns', () => {
    const { container } = renderTable({
      records: [{ id: 1, name: 'a', secret: 'zzz' }],
      columns: [{ key: 'name', text: 'Name' }],
    });
    fireEvent.change(search(), { target: { value: 'zzz' } });
    expect(screen.getByText('No rows found')).toBeInTheDocument();
    expect(infoText(container)).toBe('Showing 1 to 0 of 0 entries');
  });

  it('shows no_data_text when nothing matches', () => {
    const { container } = renderTable();
    fireEvent.change(search(), { target: { value: 'nothing-matches' } });
    expect(bodyRows(container)).toHaveLength(1);
    expect(screen.getByText('No rows found')).toBeInTheDocument();
  });

  it('resets to page 1 and updates info text', () => {
    const { container } = renderTable();
    fireEvent.click(screen.getByText('Next'));
    expect(infoText(container)).toBe('Showing 11 to 20 of 25 entries');
    fireEvent.change(search(), { target: { value: 'main' } });
    expect(infoText(container)).toBe('Showing 1 to 10 of 25 entries');
    expect(columnTexts(container, 0)[0]).toBe('alpha');
    expect(screen.getByDisplayValue('1')).toBeInTheDocument();
  });

  it('clearing the filter restores all records', () => {
    const { container } = renderTable();
    fireEvent.change(search(), { target: { value: 'bravo' } });
    fireEvent.change(search(), { target: { value: '' } });
    expect(infoText(container)).toBe('Showing 1 to 10 of 25 entries');
  });

  it('filter applies on top of sort', () => {
    const { container } = renderTable();
    fireEvent.click(screen.getByText('Name', { selector: 'th' }));
    fireEvent.click(screen.getByText('Name', { selector: 'th' }));
    fireEvent.change(search(), { target: { value: '7 main' } });
    expect(columnTexts(container, 0)).toEqual(['quebec', 'golf']);
  });
});
