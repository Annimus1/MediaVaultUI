import type { MediaTypeBreakdownItem } from '../types/report';

interface MediaTypeBreakdownProps {
  items: MediaTypeBreakdownItem[];
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export default function MediaTypeBreakdown({
  items,
}: MediaTypeBreakdownProps) {
  if (items.length === 0) {
    return (
      <p className="py-10 text-center text-sm text-slate-500">
        No media type data for this period.
      </p>
    );
  }

  const ordered = [...items].sort((a, b) => b.count - a.count);
  const maxCount = ordered.reduce((max, item) => Math.max(max, item.count), 0);
  const scale = maxCount > 0 ? maxCount : 1;

  return (
    <ul className="space-y-4">
      {ordered.map((item) => {
        const width = (item.count / scale) * 100;

        return (
          <li key={item.mediaType}>
            <div className="mb-1.5 flex items-center justify-between gap-3 text-xs">
              <span className="font-medium text-slate-300">
                {capitalize(item.mediaType)}
              </span>
              <span className="text-slate-500">
                {item.count} ·{' '}
                {item.averageScore === null
                  ? '—'
                  : `${(item.averageScore / 2).toFixed(1)}/5`}
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-400"
                style={{ width: `${width}%` }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
