import { type ResolvedTableConfig } from '../../types';
import { bem } from '../bem';
import { useSlot } from '../styling';
import { ExportButtons, type ExportButtonsProps } from './ExportButtons';
import { FilterInput, type FilterInputProps } from './FilterInput';
import { LengthMenu, type LengthMenuProps } from './LengthMenu';

export interface TableHeaderProps {
  id: string;
  config: ResolvedTableConfig;
  lengthMenu: LengthMenuProps;
  filter: FilterInputProps;
  exportButtons: Omit<ExportButtonsProps, 'button' | 'labels'>;
}

const b = bem('asrt-toolbar');

export function TableHeader({ id, config, lengthMenu, filter, exportButtons }: TableHeaderProps) {
  const toolbar = useSlot('toolbar', b());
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
    <div className={toolbar.className} style={toolbar.style} id={id ? `${id}-table-head` : ''}>
      <div className={b('start')}>
        {config.show_length_menu ? <LengthMenu {...lengthMenu} /> : null}
      </div>
      <div className={b('end')}>
        {config.show_filter ? <FilterInput {...filter} /> : null}
        <ExportButtons button={button} labels={config.language.button} {...exportButtons} />
      </div>
    </div>
  );
}

export default TableHeader;
