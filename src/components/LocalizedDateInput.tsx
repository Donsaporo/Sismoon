import { formatDateInput } from '../booking/utils';

type LocalizedDateInputProps = {
  value: string;
  min?: string;
  ariaLabel: string;
  onChange: (value: string) => void;
};

export function LocalizedDateInput({ value, min, ariaLabel, onChange }: LocalizedDateInputProps) {
  return (
    <span className="localized-date-field">
      <span className="localized-date-value">{value ? formatDateInput(value) : 'dd/mm/aaaa'}</span>
      <input
        type="date"
        min={min}
        value={value}
        aria-label={ariaLabel}
        onChange={(event) => onChange(event.target.value)}
      />
    </span>
  );
}
