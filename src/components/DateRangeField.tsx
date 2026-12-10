import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent } from 'react';
import { DayPicker, type DateRange } from 'react-day-picker';

const CONTROL_CLASSES =
  'w-full rounded-xl border border-slate-700/80 bg-slate-950/60 px-3 py-2.5 text-sm text-slate-200 outline-none transition-colors placeholder:text-slate-500 hover:border-slate-600 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50';

interface DateRangeFieldProps {
  from: string;
  to: string;
  onChange: (from: string, to: string) => void;
}

function toDateValue(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatDate(value: string): string {
  if (!value) return '';
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}

export default function DateRangeField({
  from,
  to,
  onChange,
}: DateRangeFieldProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const startDate = from ? new Date(`${from}T00:00:00`) : undefined;
  const endDate = to ? new Date(`${to}T00:00:00`) : undefined;
  const selected: DateRange | undefined =
    startDate || endDate ? { from: startDate, to: endDate } : undefined;

  const label =
    from && to
      ? `${formatDate(from)} – ${formatDate(to)}`
      : from
        ? `${formatDate(from)} – select end`
        : 'Select a date range';

  const handleSelect = (range: DateRange | undefined) => {
    const nextFrom = range?.from ? toDateValue(range.from) : '';
    const nextTo = range?.to ? toDateValue(range.to) : '';
    onChange(nextFrom, nextTo);

    if (range?.from && range?.to) {
      setOpen(false);
    }
  };

  const handleClear = (event: ReactMouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    onChange('', '');
    setOpen(false);
  };

  return (
    <div className="relative flex-1" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((isOpen) => !isOpen)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label="Date range"
        className={`${CONTROL_CLASSES} flex items-center gap-2 text-left`}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
          className="size-4 shrink-0 text-slate-500"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5"
          />
        </svg>
        <span
          className={`min-w-0 flex-1 truncate ${
            from || to ? 'text-slate-200' : 'text-slate-500'
          }`}
        >
          {label}
        </span>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
          className={`size-4 shrink-0 text-slate-500 transition-transform ${
            open ? 'rotate-180' : ''
          }`}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="m19.5 8.25-7.5 7.5-7.5-7.5"
          />
        </svg>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Choose a date range"
          className="absolute left-0 top-full z-30 mt-2 max-w-[calc(100vw-2rem)] overflow-x-auto rounded-2xl border border-slate-800 bg-slate-950 p-3 shadow-2xl shadow-black/50"
        >
          <DayPicker
            className="date-picker"
            mode="range"
            selected={selected}
            defaultMonth={startDate ?? endDate}
            onSelect={handleSelect}
          />
          <div className="mt-2 flex items-center justify-between gap-2 border-t border-slate-800 pt-2">
            <button
              type="button"
              onClick={handleClear}
              className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-400 transition-colors hover:bg-white/5 hover:text-slate-200"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-500"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
