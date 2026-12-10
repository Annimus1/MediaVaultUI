import { useState, type FormEvent } from 'react';
import DateRangeField from './DateRangeField';
import { MEDIA_TYPES } from '../constants/media';
import type { MediaType, ReportRange } from '../types/report';

const CONTROL_CLASSES =
  'w-full rounded-xl border border-slate-700/80 bg-slate-950/60 px-3 py-2.5 text-sm text-slate-200 outline-none transition-colors placeholder:text-slate-500 hover:border-slate-600 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50';

const LABEL_CLASSES =
  'mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-400';

type PeriodMode = 'year' | 'range';

interface ReportFiltersProps {
  range: ReportRange;
  mediaType: MediaType | '';
  isLoading: boolean;
  onApply: (range: ReportRange, mediaType: MediaType | '') => void;
}

function getCurrentYear(): number {
  return new Date().getFullYear();
}

export default function ReportFilters({
  range,
  mediaType,
  isLoading,
  onApply,
}: ReportFiltersProps) {
  const [mode, setMode] = useState<PeriodMode>(range.mode);
  const [year, setYear] = useState<number>(
    range.mode === 'year' ? range.year : getCurrentYear()
  );
  const [from, setFrom] = useState<string>(
    range.mode === 'range' ? range.from : ''
  );
  const [to, setTo] = useState<string>(range.mode === 'range' ? range.to : '');
  const [selectedMediaType, setSelectedMediaType] = useState<MediaType | ''>(
    mediaType
  );
  const [rangeError, setRangeError] = useState<string | null>(null);

  const currentYear = getCurrentYear();
  const years = Array.from({ length: 6 }, (_, index) => currentYear - index);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (mode === 'year') {
      setRangeError(null);
      onApply({ mode: 'year', year }, selectedMediaType);
      return;
    }

    if (!from || !to) {
      setRangeError('Select both a start and end date.');
      return;
    }

    if (from > to) {
      setRangeError('The start date must be before the end date.');
      return;
    }

    setRangeError(null);
    onApply({ mode: 'range', from, to }, selectedMediaType);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="glass-card mt-6 rounded-2xl p-4 shadow-2xl shadow-black/20 sm:p-5"
    >
      <div className="grid gap-4 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-6">
          <span className={LABEL_CLASSES}>Period</span>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div
              role="group"
              aria-label="Period mode"
              className="inline-flex w-full shrink-0 rounded-xl border border-slate-700/80 bg-slate-950/60 p-1 sm:w-auto"
            >
              <button
                type="button"
                aria-pressed={mode === 'year'}
                onClick={() => {
                  setMode('year');
                  setRangeError(null);
                }}
                className={`flex-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors sm:flex-none ${
                  mode === 'year'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Year
              </button>
              <button
                type="button"
                aria-pressed={mode === 'range'}
                onClick={() => {
                  setMode('range');
                  setRangeError(null);
                }}
                className={`flex-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors sm:flex-none ${
                  mode === 'range'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Custom range
              </button>
            </div>

            {mode === 'year' ? (
              <select
                aria-label="Year"
                value={year}
                onChange={(event) => setYear(Number(event.target.value))}
                className={`${CONTROL_CLASSES} appearance-none sm:max-w-[9rem]`}
              >
                {years.map((option) => (
                  <option key={option} value={option} className="bg-slate-900">
                    {option}
                  </option>
                ))}
              </select>
            ) : (
              <DateRangeField
                from={from}
                to={to}
                onChange={(nextFrom, nextTo) => {
                  setFrom(nextFrom);
                  setTo(nextTo);
                  if (nextFrom && nextTo) setRangeError(null);
                }}
              />
            )}
          </div>
        </div>

        <div className="lg:col-span-3">
          <label
            htmlFor="report-media-type"
            className={LABEL_CLASSES}
          >
            Media type
          </label>
          <select
            id="report-media-type"
            value={selectedMediaType}
            onChange={(event) =>
              setSelectedMediaType(event.target.value as MediaType | '')
            }
            className={`${CONTROL_CLASSES} appearance-none`}
          >
            <option className="bg-slate-900" value="">
              All types
            </option>
            {MEDIA_TYPES.map((option) => (
              <option
                key={option.value}
                className="bg-slate-900"
                value={option.value}
              >
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-3">
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/30 transition-all hover:bg-indigo-500 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              className="size-4"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z"
              />
            </svg>
            Apply
          </button>
        </div>
      </div>

      {rangeError && (
        <p role="alert" className="mt-3 text-sm text-rose-400">
          {rangeError}
        </p>
      )}
    </form>
  );
}
