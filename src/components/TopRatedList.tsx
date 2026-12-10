import Score from './Score';
import type { TopRatedMedia } from '../types/report';

interface TopRatedListProps {
  items: TopRatedMedia[];
}

function formatDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return '—';

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}

function rankClasses(index: number): string {
  if (index === 0) return 'bg-amber-500/20 text-amber-300 ring-amber-500/30';
  if (index === 1) return 'bg-slate-400/20 text-slate-200 ring-slate-400/30';
  return 'bg-orange-700/20 text-orange-300 ring-orange-600/30';
}

export default function TopRatedList({ items }: TopRatedListProps) {
  if (items.length === 0) {
    return (
      <p className="py-10 text-center text-sm text-slate-500">
        No rated media in this period.
      </p>
    );
  }

  return (
    <ol className="space-y-3">
      {items.map((item, index) => (
        <li
          key={item._id}
          className="flex items-center gap-3 rounded-xl border border-slate-800/80 bg-slate-950/40 p-3"
        >
          <span
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ring-1 ring-inset ${rankClasses(
              index
            )}`}
          >
            {index + 1}
          </span>

          <img
            src={item.poster}
            alt={`${item.name} poster`}
            className="h-20 w-14 shrink-0 rounded-md object-cover"
            loading="lazy"
          />

          <div className="min-w-0 flex-1">
            <p className="line-clamp-2 text-sm font-semibold text-slate-100">
              {item.name}
            </p>
            <p className="mt-1 text-[11px] uppercase tracking-wide text-slate-500">
              {item.mediaType} · {formatDate(item.completedDate)}
            </p>
            <div className="mt-2 flex items-center gap-2">
              <Score id={`top-rated-${item._id}`} score={item.score} />
              <span className="text-xs text-slate-400">
                {(item.score / 2).toFixed(1)}
              </span>
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}
