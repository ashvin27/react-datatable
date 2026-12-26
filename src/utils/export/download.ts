interface LegacyNavigator {
  msSaveBlob?: (blob: Blob, filename: string) => boolean;
}

/** Download a Blob as `filename`, using msSaveBlob when the browser has it. */
export function downloadBlob(blob: Blob, filename: string): void {
  const nav = window.navigator as Navigator & LegacyNavigator;
  if (typeof nav.msSaveBlob === 'function') {
    nav.msSaveBlob(blob, filename);
    return;
  }
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  link.remove();
  if (typeof URL.revokeObjectURL === 'function') {
    URL.revokeObjectURL(url);
  }
}
