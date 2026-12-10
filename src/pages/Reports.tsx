import { useState } from 'react';
import Navigation from '../components/Navigation';
import ReportFilters from '../components/ReportFilters';
import MonthlyBarChart from '../components/MonthlyBarChart';
import TopRatedList from '../components/TopRatedList';
import MediaTypeBreakdown from '../components/MediaTypeBreakdown';
import { useReports } from '../hooks/useReports';
import type {
  MediaType,
  MediaTypeBreakdownItem,
  MostActive,
  ReportRange,
} from '../types/report';
import errorImage from '../assets/error.jpg';

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function formatMostActive(mostActive: MostActive): {
  value: string;
  hint: string;
} {
  const isMonth = mostActive.granularity === 'month';
  const date = isMonth
    ? new Date(`${mostActive.value}-01T00:00:00`)
    : new Date(`${mostActive.value}T00:00:00`);

  let label = mostActive.value;

  if (!Number.isNaN(date.getTime())) {
    label = isMonth
      ? date.toLocaleDateString('en-US', {
          month: 'long',
          year: 'numeric',
        })
      : date.toLocaleDateString('en-US', {
          month: 'short',
          day: '2-digit',
          year: 'numeric',
        });
  }

  return {
    value: label,
    hint: `${mostActive.count} ${
      mostActive.count === 1 ? 'title' : 'titles'
    }`,
  };
}

interface StatCardProps {
  label: string;
  value: string;
  hint?: string;
}

function StatCard({ label, value, hint }: StatCardProps) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
        {label}
      </p>
      <p
        className="mt-2 truncate text-xl font-bold text-slate-100 sm:text-2xl"
        title={value}
      >
        {value}
      </p>
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}

function ReportsSkeleton() {
  return (
    <div className="mt-6 space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="skeleton h-28 rounded-2xl" />
        ))}
      </div>
      <div className="skeleton h-80 rounded-2xl" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="skeleton h-72 rounded-2xl lg:col-span-2" />
        <div className="skeleton h-72 rounded-2xl" />
      </div>
    </div>
  );
}

function Reports() {
  document.title = 'Media Vault - Reports';

  const currentYear = new Date().getFullYear();
  const [range, setRange] = useState<ReportRange>({
    mode: 'year',
    year: currentYear,
  });
  const [mediaType, setMediaType] = useState<MediaType | ''>('');

  const { report, isLoading, error, refresh } = useReports({
    range,
    mediaType,
  });

  const handleApply = (
    nextRange: ReportRange,
    nextMediaType: MediaType | ''
  ) => {
    const sameRange =
      (range.mode === 'year' &&
        nextRange.mode === 'year' &&
        range.year === nextRange.year) ||
      (range.mode === 'range' &&
        nextRange.mode === 'range' &&
        range.from === nextRange.from &&
        range.to === nextRange.to);

    setRange(nextRange);
    setMediaType(nextMediaType);

    if (sameRange && nextMediaType === mediaType) {
      refresh();
    }
  };

  const mostActive = report?.mostActive
    ? formatMostActive(report.mostActive)
    : null;
  const mostActiveLabel =
    report?.mostActive?.granularity === 'day'
      ? 'Most active day'
      : 'Most active month';
  const topType =
    report?.byMediaType.reduce<MediaTypeBreakdownItem | null>(
      (best, item) =>
        best === null || item.count > best.count ? item : best,
      null
    ) ?? null;
  const averageScore =
    report && report.averageScore !== null
      ? `${(report.averageScore / 2).toFixed(1)} / 5`
      : '—';

  return (
    <div className="flex min-h-screen flex-col bg-slate-950">
      <Navigation />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
            Insights
          </p>
          <h1 className="text-2xl font-bold text-white sm:text-3xl">
            Reports
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Completion statistics for your collection.
          </p>
        </div>

        <ReportFilters
          range={range}
          mediaType={mediaType}
          isLoading={isLoading}
          onApply={handleApply}
        />

        {isLoading && <ReportsSkeleton />}

        {!isLoading && error && (
          <div className="mt-10 flex flex-col items-center justify-center gap-4 px-4 py-16 text-center">
            <img className="w-96 rounded-2xl" src={errorImage} alt="Error" />
            <div className="flex flex-col items-center justify-center gap-2">
              <p className="text-3xl font-bold text-red-500">
                Could not load reports
              </p>
              <p className="max-w-md text-slate-300">{error}</p>
            </div>
            <button
              type="button"
              onClick={refresh}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700/80 bg-slate-900/60 px-4 py-2.5 text-sm font-semibold text-slate-200 transition-all hover:border-slate-600 hover:bg-slate-800 hover:text-white active:scale-[0.98]"
            >
              Try again
            </button>
          </div>
        )}

        {!isLoading && !error && report && report.total === 0 && (
          <div className="mt-10 flex flex-col items-center justify-center gap-4 px-4 py-16 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-400 ring-1 ring-inset ring-indigo-500/20">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                className="size-7"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z"
                />
              </svg>
            </span>
            <div className="flex max-w-md flex-col items-center gap-2">
              <p className="text-2xl font-semibold text-slate-100">
                No media completed in this period
              </p>
              <p className="text-center text-slate-400">
                Try another year, date range, or media type.
              </p>
            </div>
          </div>
        )}

        {!isLoading && !error && report && report.total > 0 && (
          <>
            <section
              className={`mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 ${
                mediaType === '' ? 'lg:grid-cols-4' : 'lg:grid-cols-3'
              }`}
            >
              <StatCard
                label="Total viewed"
                value={String(report.total)}
                hint={
                  report.mediaType
                    ? capitalize(report.mediaType)
                    : 'All media types'
                }
              />
              <StatCard
                label="Average score"
                value={averageScore}
                hint={
                  report.averageScore === null
                    ? 'No rated media'
                    : 'Rated media only'
                }
              />
              <StatCard
                label={mostActiveLabel}
                value={mostActive?.value ?? '—'}
                hint={mostActive?.hint}
              />
              {mediaType === '' && topType && (
                <StatCard
                  label="Top type"
                  value={capitalize(topType.mediaType)}
                  hint={`${topType.count} ${
                    topType.count === 1 ? 'title' : 'titles'
                  }`}
                />
              )}
            </section>

            <section className="mt-6 rounded-2xl border border-slate-800 bg-slate-900/60 p-4 sm:p-6">
              <div className="mb-4">
                <h2 className="text-lg font-semibold text-slate-100">
                  Monthly activity
                </h2>
                <p className="text-xs text-slate-500">
                  Media completed per month in the selected period.
                </p>
              </div>
              <MonthlyBarChart periods={report.periods} />
            </section>

            <div
              className={`mt-6 grid grid-cols-1 gap-6 ${
                mediaType === '' ? 'lg:grid-cols-3' : ''
              }`}
            >
              <section
                className={`rounded-2xl border border-slate-800 bg-slate-900/60 p-4 sm:p-6 ${
                  mediaType === '' ? 'lg:col-span-2' : ''
                }`}
              >
                <div className="mb-4">
                  <h2 className="text-lg font-semibold text-slate-100">
                    Top rated
                  </h2>
                  <p className="text-xs text-slate-500">
                    Highest scores in this period.
                  </p>
                </div>
                <TopRatedList items={report.topRated} />
              </section>

              {mediaType === '' && (
                <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 sm:p-6">
                  <div className="mb-4">
                    <h2 className="text-lg font-semibold text-slate-100">
                      By media type
                    </h2>
                    <p className="text-xs text-slate-500">
                      Counts and average scores.
                    </p>
                  </div>
                  <MediaTypeBreakdown items={report.byMediaType} />
                </section>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}

export default Reports;
