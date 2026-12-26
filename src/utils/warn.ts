declare const process: { env: { NODE_ENV?: string } } | undefined;

/**
 * True unless the consumer's bundler replaced `process.env.NODE_ENV` with "production".
 * Unbundled ESM (no `process`) counts as production: no warnings, no crash.
 */
function isDev(): boolean {
  try {
    return process!.env.NODE_ENV !== 'production';
  } catch {
    return false;
  }
}

const warned = new Set<string>();

/** `console.warn` once per `key` per page load, in development only. */
export function warnOnce(key: string, message: string): void {
  if (warned.has(key) || !isDev()) return;
  warned.add(key);
  console.warn(`[react-datatable] ${message}`);
}

/** Warn once that a deprecated name was used. */
export function warnDeprecated(oldName: string, newName: string): void {
  warnOnce(`deprecated:${oldName}`, `\`${oldName}\` is deprecated, use \`${newName}\` instead.`);
}

/** Test helper: forget which warnings were shown. */
export function resetWarnings(): void {
  warned.clear();
}
