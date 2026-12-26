/** Replace every `_START_`, `_END_` and `_TOTAL_` in `template`. */
export function formatInfo(
  template: string,
  { start, end, total }: { start: number; end: number; total: number },
): string {
  return template
    .replace(/_START_/g, String(start))
    .replace(/_END_/g, String(end))
    .replace(/_TOTAL_/g, String(total));
}

/** Split `template` around the first `_MENU_`. */
export function splitLengthMenu(
  template: string,
): [before: string, after: string, hasMenu: boolean] {
  const index = template.indexOf('_MENU_');
  if (index === -1) return [template, '', false];
  return [template.slice(0, index), template.slice(index + '_MENU_'.length), true];
}
