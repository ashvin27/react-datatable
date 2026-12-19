import { type ButtonConfig, type ExtraButton } from '../../types';

export interface ExportButtonsProps {
  button: ButtonConfig;
  extraButtons?: ExtraButton[];
  onExcel: () => void;
  onCsv: () => void;
  onPrint: () => void;
}

/** Empty strings fall back too (legacy truthiness check). */
const orDefault = (value: string | undefined, fallback: string): string =>
  value === undefined || value === '' ? fallback : value;

export function ExportButtons({
  button,
  extraButtons,
  onExcel,
  onCsv,
  onPrint,
}: ExportButtonsProps) {
  return (
    <div className="table_tools">
      {button.excel ? (
        <button
          type="button"
          className="btn btn-primary buttons-excel"
          tabIndex={0}
          aria-controls="configuration_tbl"
          title="Export to Excel"
          onClick={() => {
            onExcel();
          }}
        >
          <span>
            <i className="fa fa-file-excel-o" aria-hidden="true"></i>
          </span>
        </button>
      ) : null}
      {button.csv ? (
        <button
          type="button"
          className="btn btn-primary buttons-csv"
          tabIndex={0}
          aria-controls="configuration_tbl"
          title="Export to CSV"
          onClick={() => {
            onCsv();
          }}
        >
          <span>
            <i className="fa fa-file-text-o" aria-hidden="true"></i>
          </span>
        </button>
      ) : null}
      {button.print ? (
        <button
          type="button"
          className="btn btn-primary buttons-pdf"
          tabIndex={0}
          aria-controls="configuration_tbl"
          title="Export to PDF"
          onClick={() => {
            onPrint();
          }}
        >
          <span>
            <i className="glyphicon glyphicon-print fa fa-print" aria-hidden="true"></i>
          </span>
        </button>
      ) : null}
      {button.extra && extraButtons
        ? extraButtons.map((extra, index) => (
            <button
              // Extra buttons have no stable identity; their order is the identity.
              key={index}
              type="button"
              className={orDefault(extra.className, 'btn btn-primary buttons-pdf')}
              tabIndex={0}
              aria-controls="configuration_tbl"
              title={orDefault(extra.title, 'Export to PDF')}
              onClick={extra.onClick}
              onDoubleClick={extra.onDoubleClick}
            >
              {extra.children}
            </button>
          ))
        : null}
    </div>
  );
}

export default ExportButtons;
