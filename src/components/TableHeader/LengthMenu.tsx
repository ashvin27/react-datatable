import { type ChangeEvent, type ReactNode } from 'react';
import { splitLengthMenu } from '../../utils/format';
import { bem } from '../bem';
import { useSlot } from '../styling';

export interface LengthMenuProps {
  /** `_MENU_` template, or a function that places the select. */
  label: string | ((select: ReactNode) => ReactNode);
  options: number[];
  pageSize: number;
  /** Append an "All" option. */
  showAll: boolean;
  /** Text of the "All" option. */
  allLabel: string;
  /** Value of the "All" option (total record count). */
  allValue: number;
  /** Accessible label of the select. */
  ariaLabel: string;
  onChange: (size: number) => void;
}

const b = bem('asrt-length-menu');

export function LengthMenu({
  label,
  options,
  pageSize,
  showAll,
  allLabel,
  allValue,
  ariaLabel,
  onChange,
}: LengthMenuProps) {
  const wrapper = useSlot('lengthMenu', b());

  const handleChange = (event: ChangeEvent<HTMLSelectElement>) => {
    onChange(Number(event.target.value));
  };

  const select = (
    <select className={b('select')} value={pageSize} onChange={handleChange} aria-label={ariaLabel}>
      {options.map((value) => (
        <option key={value} value={value}>
          {value}
        </option>
      ))}
      {showAll ? <option value={allValue}>{allLabel}</option> : null}
    </select>
  );

  if (typeof label === 'function') {
    return (
      <div className={wrapper.className} style={wrapper.style}>
        {label(select)}
      </div>
    );
  }

  // A template without `_MENU_` renders only its text (no select), as in 1.x.
  const [before, after, hasMenu] = splitLengthMenu(label);
  return (
    <div className={wrapper.className} style={wrapper.style}>
      {before ? <span className={b('label')}>{before}</span> : null}
      {hasMenu ? select : null}
      {after ? <span className={b('label')}>{after}</span> : null}
    </div>
  );
}

export default LengthMenu;
