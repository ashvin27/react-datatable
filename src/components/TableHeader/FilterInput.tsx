export interface FilterInputProps {
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
}

export function FilterInput({ placeholder, value, onChange }: FilterInputProps) {
  return (
    <div className="table_filter">
      <input
        type="search"
        className="form-control"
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
