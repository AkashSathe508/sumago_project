import { History } from 'lucide-react';
import { formatDateTime } from '../utils/dateAndSla';

export function ActivityTimeline({
  items = [],
  type = 'ticket',
  emptyMessage = 'No activity history recorded yet.',
}) {
  if (!items.length) {
    return (
      <div className="py-6 text-center text-xs text-[#64748B]">
        {emptyMessage}
      </div>
    );
  }

  return (
    <ol className="relative space-y-4 border-l border-[#E2E5E9] ml-2.5 pl-5">
      {items.map((item) => {
        const actor = item.changed_by_name || 'System';
        const summary =
          type === 'ticket'
            ? item.old_status && item.new_status && item.old_status !== item.new_status
              ? `Status changed from ${item.old_status} to ${item.new_status}`
              : item.new_assigned_to && item.old_assigned_to !== item.new_assigned_to
                ? 'Ticket assignment updated'
                : item.remarks || 'Ticket updated'
            : `${item.action?.replaceAll('_', ' ') || 'Updated'}${
                item.old_value || item.new_value
                  ? `: ${item.old_value || '—'} → ${item.new_value || '—'}`
                  : ''
              }`;

        return (
          <li key={item.id} className="relative">
            <span className="absolute -left-[27px] top-1 flex h-4 w-4 items-center justify-center rounded-full border border-[#E2E5E9] bg-white text-[#599BC9]">
              <History className="h-2.5 w-2.5" aria-hidden="true" />
            </span>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-xs font-semibold text-[#17212B]">{summary}</p>
              <time className="text-[11px] text-[#64748B]">
                {formatDateTime(item.created_at)}
              </time>
            </div>
            <p className="mt-0.5 text-[11px] text-[#64748B]">
              By <span className="font-medium text-[#334155]">{actor}</span>
              {item.remarks ? ` • ${item.remarks}` : ''}
            </p>
          </li>
        );
      })}
    </ol>
  );
}
