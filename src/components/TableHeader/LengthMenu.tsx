import { type ChangeEvent } from 'react';
import { bem } from '../bem';
import { useSlot } from '../styling';

export interface LengthMenuProps {
  /** Text before `_MENU_`. */
  before: string;
  /** Text after `_MENU_`. */
  after: string;
  /** Whether the language string contained `_MENU_` (renders the select). */
  hasMenu: boolean;
  options: number[];
  pageSize: number;
  /** Value of the "All" option (total record count). */
  allValue: number;
  onChange: (size: number) => void;
}

const b = bem('asrt-length-menu');

export function LengthMenu({
  before,
  after,
  hasMenu,
  options,
  pageSize,
  allValue,
  onChange,
}: LengthMenuProps) {
  const wrapper = useSlot('lengthMenu', b());

  const handleChange = (event: ChangeEvent<HTMLSelectElement>) => {
    onChange(Number(event.target.value));
  };

  return (
    <div className={wrapper.className} style={wrapper.style}>
      {before ? <span className={b('label')}>{before}</span> : null}
      {hasMenu ? (
        <select
          className={b('select')}
          value={pageSize}
          onChange={handleChange}
          aria-label="Records per page"
        >
          {options.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
          <option value={allValue}>All</option>
        </select>
      ) : null}
      {after ? <span className={b('label')}>{after}</span> : null}
    </div>
  );
}

export default LengthMenu;
