import { type ChangeEvent } from 'react';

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

export function LengthMenu({
  before,
  after,
  hasMenu,
  options,
  pageSize,
  allValue,
  onChange,
}: LengthMenuProps) {
  const handleChange = (event: ChangeEvent<HTMLSelectElement>) => {
    onChange(Number(event.target.value));
  };

  return (
    <div className="input-group asrt-page-length">
      <div className="input-group-addon input-group-prepend">
        <span className="input-group-text">{before}</span>
      </div>
      {hasMenu ? (
        <select
          className="form-control"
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
      <div className="input-group-addon input-group-prepend">
        <span className="input-group-text">{after}</span>
      </div>
    </div>
  );
}

export default LengthMenu;
