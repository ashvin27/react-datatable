import { useEffect, useRef, useState } from 'react';
import { bem } from '../bem';
import { useSlot } from '../styling';

export interface FilterInputProps {
  placeholder: string;
  /** Accessible label used when `placeholder` is empty. */
  label: string;
  /** Committed search value. */
  value: string;
  onChange: (value: string) => void;
  /** Delay in ms before typing is committed; Enter commits immediately. 0 commits each keystroke. */
  debounce?: number;
}

const b = bem('asrt-filter');

export function FilterInput({
  placeholder,
  label,
  value,
  onChange,
  debounce = 0,
}: FilterInputProps) {
  const wrapper = useSlot('filter', b());
  const input = useSlot('filterInput', b('input'));

  // Text being typed; re-synced whenever the committed value changes (e.g. a controlled reset).
  const [text, setText] = useState(value);
  const [committed, setCommitted] = useState(value);
  if (committed !== value) {
    setCommitted(value);
    setText(value);
  }

  const timer = useRef<ReturnType<typeof setTimeout>>();
  const onChangeRef = useRef(onChange);
  const valueRef = useRef(value);
  useEffect(() => {
    onChangeRef.current = onChange;
    valueRef.current = value;
  });
  useEffect(() => () => clearTimeout(timer.current), []);

  const commit = (next: string) => {
    clearTimeout(timer.current);
    if (next !== valueRef.current) onChangeRef.current(next);
  };

  return (
    <div className={wrapper.className} style={wrapper.style}>
      <input
        type="search"
        className={input.className}
        style={input.style}
        placeholder={placeholder}
        aria-label={placeholder || label}
        value={debounce > 0 ? text : value}
        onChange={(event) => {
          const next = event.target.value;
          if (debounce > 0) {
            setText(next);
            clearTimeout(timer.current);
            timer.current = setTimeout(() => {
              commit(next);
            }, debounce);
          } else {
            onChange(next);
          }
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && debounce > 0) commit(event.currentTarget.value);
        }}
      />
    </div>
  );
}

export default FilterInput;
