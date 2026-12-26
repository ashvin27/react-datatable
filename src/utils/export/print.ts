import { escapeHtml } from './excel';

const PRINT_STYLE =
  '<style>table{width:100%;font:17px Calibri;}table,th,td{border:solid 1px #DDD;' +
  'border-collapse:collapse;padding:2px 3px;text-align:left;}</style>';

/** Open a window with the escaped title and the table HTML, print it, then close it. Does nothing if the popup is blocked. */
export function printTable(title: string, html: string): void {
  const win = window.open('', '_blank');
  if (!win) return;
  const safeTitle = escapeHtml(title);
  win.document.write(
    `<html><head><title>${safeTitle}</title>${PRINT_STYLE}</head>` +
      `<body><h1>${safeTitle}</h1>${html}</body></html>`,
  );
  win.document.close();
  win.print();
  win.close();
}
