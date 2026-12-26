import { describe, it, expect } from 'vitest';
import { bem } from './bem';

describe('bem', () => {
  const b = bem('asrt-pagination');

  it('returns the block', () => {
    expect(b()).toBe('asrt-pagination');
  });

  it('adds block modifiers', () => {
    expect(b(null, 'basic')).toBe('asrt-pagination asrt-pagination--basic');
  });

  it('returns elements with modifiers from a map, skipping falsy ones', () => {
    expect(b('item', { active: true, disabled: false, input: 1 })).toBe(
      'asrt-pagination__item asrt-pagination__item--active asrt-pagination__item--input',
    );
  });

  it('accepts a list of names, skipping falsy entries', () => {
    expect(b('item', ['active', false, undefined, 'input'])).toBe(
      'asrt-pagination__item asrt-pagination__item--active asrt-pagination__item--input',
    );
  });

  it('ignores empty modifiers', () => {
    expect(b('link', undefined)).toBe('asrt-pagination__link');
    expect(b('link', false)).toBe('asrt-pagination__link');
    expect(b('link', '')).toBe('asrt-pagination__link');
  });
});
