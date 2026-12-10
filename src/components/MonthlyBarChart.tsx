import type { ReportPeriod } from '../types/report';

interface MonthlyBarChartProps {
  periods: ReportPeriod[];
}

function formatPeriod(period: string, includeYear: boolean): string {
  const [year, month] = period.split('-').map(Number);

  if (!year || !month) return period;

  const date = new Date(year, month - 1, 1);

  if (Number.isNaN(date.getTime())) return period;

  if (includeYear) {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      year: '2-digit',
    });
  }

  return date.toLocaleDateString('en-US', { month: 'short' });
}

export default function MonthlyBarChart({ periods }: MonthlyBarChartProps) {
  if (periods.length === 0) {
    return (
      <p className="py-10 text-center text-sm text-slate-500">
        No monthly activity to display.
      </p>
    );
  }

  const includeYear =
    new Set(periods.map((period) => period.period.slice(0, 4))).size > 1;
  const maxCount = periods.reduce(
    (max, period) => Math.max(max, period.count),
    0
  );
  const scale = maxCount > 0 ? maxCount : 1;

  return (
    <div className="overflow-x-auto pb-2">
      <div
        className="flex h-64 items-end gap-2"
        style={{ minWidth: `${Math.max(periods.length * 48, 320)}px` }}
        role="img"
        aria-label="Monthly media activity chart"
      >
        {periods.map((period) => {
          const label = formatPeriod(period.period, includeYear);
          const height =
            period.count > 0
              ? Math.max((period.count / scale) * 100, 4)
              : 0;

          return (
            <div
              key={period.period}
              className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1"
            >
              <span className="text-[10px] font-medium text-slate-400 opacity-0 transition-opacity group-hover:opacity-100">
                {period.count}
              </span>
              <div className="flex w-full flex-1 items-end">
                <div
                  className="w-full rounded-t-md bg-gradient-to-t from-indigo-600 to-violet-400 transition-all duration-300"
                  style={{ height: `${height}%` }}
                  title={`${label}: ${period.count} ${
                    period.count === 1 ? 'title' : 'titles'
                  }`}
                />
              </div>
              <span className="text-[10px] font-medium text-slate-500">
                {label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
