import { formatDateInput } from '../booking/utils';

type LocalizedDateInputProps = {
  value: string;
  min?: string;
  ariaLabel: string;
  onChange: (value: string) => void;
};

export function LocalizedDateInput({ value, min, ariaLabel, onChange }: LocalizedDateInputProps) {
  const openPicker = (input: HTMLInputElement) => {
    if (typeof input.showPicker === 'function') {
      try { input.showPicker(); } catch { /* Keep native keyboard and focus behavior as fallback. */ }
    }
  };

  return (
    <span className="localized-date-field">
      <span className="localized-date-value">{value ? formatDateInput(value) : 'dd/mm/aaaa'}</span>
      <input
        type="date"
        min={min}
        value={value}
        aria-label={ariaLabel}
        onClick={(event) => openPicker(event.currentTarget)}
        onChange={(event) => onChange(event.target.value)}
      />
    </span>
  );
}
