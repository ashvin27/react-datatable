import { cx } from './cx';

type Name = string | false | null | undefined;

/** Modifiers: a name, a list of names (falsy entries skipped), or a map of names to on/off. */
export type BemModifiers = Name | Name[] | Record<string, unknown>;

function modifierNames(modifiers: BemModifiers): string[] {
  if (!modifiers) return [];
  if (typeof modifiers === 'string') return [modifiers];
  if (Array.isArray(modifiers)) return modifiers.filter((name): name is string => Boolean(name));
  return Object.keys(modifiers).filter((name) => Boolean(modifiers[name]));
}

/**
 * BEM class builder for one block.
 *
 * ```ts
 * const b = bem('asrt-pagination');
 * b();                              // 'asrt-pagination'
 * b(null, 'basic');                 // 'asrt-pagination asrt-pagination--basic'
 * b('item', { active: true });      // 'asrt-pagination__item asrt-pagination__item--active'
 * b('cell', [align && `align-${align}`]);
 * ```
 */
export function bem(block: string) {
  return (element?: string | null, modifiers?: BemModifiers): string => {
    const base = element ? `${block}__${element}` : block;
    return cx(base, ...modifierNames(modifiers).map((name) => `${base}--${name}`));
  };
}

export default bem;
