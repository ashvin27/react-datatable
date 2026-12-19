import { type ResolvedTableConfig } from '../../types';
import { ExportButtons, type ExportButtonsProps } from './ExportButtons';
import { FilterInput, type FilterInputProps } from './FilterInput';
import { LengthMenu, type LengthMenuProps } from './LengthMenu';

export interface TableHeaderProps {
  id: string;
  config: ResolvedTableConfig;
  lengthMenu: LengthMenuProps;
  filter: FilterInputProps;
  exportButtons: Omit<ExportButtonsProps, 'button'>;
}

export function TableHeader({ id, config, lengthMenu, filter, exportButtons }: TableHeaderProps) {
  const { button } = config;
  const hasExtraButtons = button.extra && (exportButtons.extraButtons?.length ?? 0) > 0;
  const visible =
    config.show_length_menu ||
    config.show_filter ||
    button.excel ||
    button.csv ||
    button.print ||
    hasExtraButtons;
  if (!visible) return null;

  return (
    <div className="row table-head asrt-table-head" id={id ? `${id}-table-head` : ''}>
      <div className="col-md-6">
        {config.show_length_menu ? <LengthMenu {...lengthMenu} /> : null}
      </div>
      <div className="col-md-6 float-right text-right">
        {config.show_filter ? <FilterInput {...filter} /> : null}
        <ExportButtons button={button} {...exportButtons} />
      </div>
    </div>
  );
}

export default TableHeader;
