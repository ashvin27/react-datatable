/** Joins truthy class name parts with a single space, dropping duplicates. */
export function cx(...parts: (string | false | null | undefined)[]): string {
  const seen = new Set<string>();
  for (const part of parts) {
    if (!part) continue;
    for (const name of part.split(/\s+/)) {
      if (name) seen.add(name);
    }
  }
  return [...seen].join(' ');
}

export default cx;
