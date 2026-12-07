import { useEffect, useRef, useState } from 'react';
import { formatDateInput } from '../booking/utils';

type LocalizedDateInputProps = {
  value: string;
  min?: string;
  ariaLabel: string;
  onChange: (value: string) => void;
};

const weekdays = ['lu', 'ma', 'mi', 'ju', 'vi', 'sá', 'do'];
const dateToIso = (date: Date) => String(date.getFullYear()) + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0');
const isoToDate = (value?: string) => {
  if (!value) return new Date();
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
};

export function LocalizedDateInput({ value, min, ariaLabel, onChange }: LocalizedDateInputProps) {
  const [open, setOpen] = useState(false);
  const [openAbove, setOpenAbove] = useState(false);
  const [month, setMonth] = useState(() => {
    const date = isoToDate(value || min);
    return new Date(date.getFullYear(), date.getMonth(), 1);
  });
  const rootRef = useRef<HTMLSpanElement>(null);
  const minimum = min ? isoToDate(min) : null;
  const firstWeekday = (month.getDay() + 6) % 7;
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const monthLabel = new Intl.DateTimeFormat('es-PA', { month: 'long', year: 'numeric' }).format(month);
  const minimumMonth = minimum ? new Date(minimum.getFullYear(), minimum.getMonth(), 1) : null;
  const previousDisabled = !!minimumMonth && month <= minimumMonth;

  useEffect(() => {
    if (!open) return;
    const closeOutside = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', closeOutside);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('mousedown', closeOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [open]);

  const togglePicker = () => {
    if (!open) {
      const bounds = rootRef.current?.getBoundingClientRect();
      setOpenAbove(!!bounds && window.innerHeight - bounds.bottom < 310);
    }
    setOpen(!open);
  };
  const moveMonth = (offset: number) => setMonth((current) => new Date(current.getFullYear(), current.getMonth() + offset, 1));
  const chooseDay = (day: number) => {
    const selected = new Date(month.getFullYear(), month.getMonth(), day);
    if (minimum && selected < new Date(minimum.getFullYear(), minimum.getMonth(), minimum.getDate())) return;
    onChange(dateToIso(selected));
    setOpen(false);
  };

  return (
    <span className="localized-date-field" ref={rootRef}>
      <button type="button" className="localized-date-trigger" aria-label={ariaLabel} aria-haspopup="dialog" aria-expanded={open} onClick={togglePicker}>
        <span className="localized-date-value">{value ? formatDateInput(value) : 'dd/mm/aaaa'}</span>
      </button>
      {open && (
        <span className={'date-picker-popover' + (openAbove ? ' is-above' : '')} role="dialog" aria-label={'Calendario: ' + ariaLabel}>
          <span className="date-picker-heading">
            <button type="button" aria-label="Mes anterior" disabled={previousDisabled} onClick={() => moveMonth(-1)}>‹</button>
            <strong aria-live="polite">{monthLabel}</strong>
            <button type="button" aria-label="Mes siguiente" onClick={() => moveMonth(1)}>›</button>
          </span>
          <span className="date-picker-grid" role="grid">
            {weekdays.map((day) => <span key={day} className="date-picker-weekday" role="columnheader">{day}</span>)}
            {Array.from({ length: firstWeekday }, (_, index) => <span key={'blank-' + index} className="date-picker-empty" aria-hidden="true" />)}
            {Array.from({ length: daysInMonth }, (_, index) => {
              const day = index + 1;
              const iso = dateToIso(new Date(month.getFullYear(), month.getMonth(), day));
              const disabled = !!min && iso < min;
              return <button key={iso} type="button" role="gridcell" className={iso === value ? 'date-picker-day is-selected' : 'date-picker-day'} disabled={disabled} aria-pressed={iso === value} onClick={() => chooseDay(day)}>{day}</button>;
            })}
          </span>
        </span>
      )}
    </span>
  );
}