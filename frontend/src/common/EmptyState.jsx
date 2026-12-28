import { Inbox } from 'lucide-react';

export function EmptyState({
  title = 'Nothing here yet',
  description = 'No records match the current view.',
  icon: Icon = Inbox,
  action = null,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[12px] border border-[#E2E5E9] bg-white px-6 py-10 text-center shadow-[var(--shadow-card)]">
      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F5F6F8] text-[#64748B]">
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="mt-3 text-sm font-semibold text-[#17212B]">{title}</h3>
      <p className="mt-1 max-w-sm text-xs text-[#64748B]">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
