import { type ReactNode } from 'react';
import { type ExportConfig, type ExportLanguage, type ExtraButton } from '../../types';
import { bem } from '../bem';
import { cx } from '../cx';
import { CsvIcon, ExcelIcon, PrintIcon } from '../icons';
import { useSlot, useStyling } from '../styling';

export interface ExportButtonsProps {
  buttons: Pick<ExportConfig, 'excel' | 'csv' | 'print'>;
  /** Titles / accessible labels of the built-in buttons. */
  labels: ExportLanguage;
  extraButtons?: ExtraButton[];
  /** Free-form content rendered after every button. */
  actions?: ReactNode;
  onExcel: () => void;
  onCsv: () => void;
  onPrint: () => void;
}

const b = bem('asrt-export');

type ButtonKind = 'excel' | 'csv' | 'print' | 'extra';

/** Empty strings fall back too (legacy truthiness check). */
const orDefault = (value: string | undefined, fallback: string): string =>
  value === undefined || value === '' ? fallback : value;

export function ExportButtons({
  buttons: button,
  labels,
  extraButtons,
  actions,
  onExcel,
  onCsv,
  onPrint,
}: ExportButtonsProps) {
  const tools = useSlot('tools', b());
  const { icons, classNames, styles } = useStyling();
  const btnClass = (kind: ButtonKind) => cx(b('button', kind), classNames.button);

  const builtIn = (kind: ButtonKind, label: string, icon: ReactNode, onClick: () => void) => (
    <button
      type="button"
      className={btnClass(kind)}
      style={styles.button}
      title={label}
      aria-label={label}
      onClick={() => {
        onClick();
      }}
    >
      {icon}
    </button>
  );

  return (
    <div className={tools.className} style={tools.style}>
      {button.excel ? builtIn('excel', labels.excel, icons.excel ?? <ExcelIcon />, onExcel) : null}
      {button.csv ? builtIn('csv', labels.csv, icons.csv ?? <CsvIcon />, onCsv) : null}
      {button.print ? builtIn('print', labels.print, icons.print ?? <PrintIcon />, onPrint) : null}
      {extraButtons
        ? extraButtons.map((extra, index) => (
            <button
              // Extra buttons have no stable identity; their order is the identity.
              key={index}
              type="button"
              // A custom className fully replaces the built-in button classes.
              className={orDefault(extra.className, btnClass('extra'))}
              style={styles.button}
              title={extra.title === '' ? undefined : extra.title}
              onClick={extra.onClick}
              onDoubleClick={extra.onDoubleClick}
            >
              {extra.children}
            </button>
          ))
        : null}
      {actions}
    </div>
  );
}

export default ExportButtons;
