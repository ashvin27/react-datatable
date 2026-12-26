import { type ResolvedTableConfig } from '../../types';
import { bem } from '../bem';
import { useSlot } from '../styling';
import { ExportButtons, type ExportButtonsProps } from './ExportButtons';
import { FilterInput, type FilterInputProps } from './FilterInput';
import { LengthMenu, type LengthMenuProps } from './LengthMenu';

export interface TableHeaderProps {
  id: string;
  config: ResolvedTableConfig;
  lengthMenu: Omit<LengthMenuProps, 'options'>;
  filter: FilterInputProps;
  exportButtons: Omit<ExportButtonsProps, 'buttons' | 'labels'>;
}

const b = bem('asrt-toolbar');

export function TableHeader({ id, config, lengthMenu, filter, exportButtons }: TableHeaderProps) {
  const toolbar = useSlot('toolbar', b());
  const { export: exportConfig, lengthMenu: options } = config;
  const hasExtras =
    (exportButtons.extraButtons?.length ?? 0) > 0 ||
    (exportButtons.actions !== undefined && exportButtons.actions !== null);
  const visible =
    options !== false ||
    config.showSearch ||
    exportConfig.excel ||
    exportConfig.csv ||
    exportConfig.print ||
    hasExtras;
  if (!visible) return null;

  return (
    <div className={toolbar.className} style={toolbar.style} id={id ? `${id}-table-head` : ''}>
      <div className={b('start')}>
        {options !== false ? <LengthMenu {...lengthMenu} options={options} /> : null}
      </div>
      <div className={b('end')}>
        {config.showSearch ? <FilterInput {...filter} /> : null}
        <ExportButtons buttons={exportConfig} labels={config.language.export} {...exportButtons} />
      </div>
    </div>
  );
}

export default TableHeader;
