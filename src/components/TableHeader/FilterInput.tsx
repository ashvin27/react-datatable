import { bem } from '../bem';
import { useSlot } from '../styling';

export interface FilterInputProps {
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
}

const b = bem('asrt-filter');

export function FilterInput({ placeholder, value, onChange }: FilterInputProps) {
  const wrapper = useSlot('filter', b());
  const input = useSlot('filterInput', b('input'));
  return (
    <div className={wrapper.className} style={wrapper.style}>
      <input
        type="search"
        className={input.className}
        style={input.style}
        placeholder={placeholder}
        aria-label={placeholder || 'Search'}
        value={value}
        onChange={(event) => {
          onChange(event.target.value);
        }}
      />
    </div>
  );
}

export default FilterInput;
