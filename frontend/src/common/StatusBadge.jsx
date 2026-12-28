const STATUS_STYLES = {
  open: {
    label: 'Open',
    className: 'bg-[#FBEAEA] text-[#C44B4B]',
  },
  assigned: {
    label: 'Assigned',
    className: 'bg-[#EEF2FF] text-[#4338CA]',
  },
  in_progress: {
    label: 'In Progress',
    className: 'bg-[#E6F2FA] text-[#3477A3]',
  },
  pending: {
    label: 'Pending',
    className: 'bg-[#FDF3D7] text-[#A57518]',
  },
  resolved: {
    label: 'Resolved',
    className: 'bg-[#E7F6EA] text-[#3D8C4D]',
  },
  closed: {
    label: 'Closed',
    className: 'bg-[#F1F5F9] text-[#475569]',
  },
  todo: {
    label: 'To Do',
    className: 'bg-[#F1F5F9] text-[#475569]',
  },
  review: {
    label: 'Review',
    className: 'bg-[#F1EAF7] text-[#7A5498]',
  },
  completed: {
    label: 'Completed',
    className: 'bg-[#E7F6EA] text-[#3D8C4D]',
  },
  blocked: {
    label: 'Blocked',
    className: 'bg-[#FEE2E2] text-[#B91C1C]',
  },
  active: {
    label: 'Active',
    className: 'bg-[#E7F6EA] text-[#3D8C4D]',
  },
  on_hold: {
    label: 'On Hold',
    className: 'bg-[#FDF3D7] text-[#A57518]',
  },
};

export function StatusBadge({ status, label, className = '' }) {
  const normalized = String(status || '').toLowerCase();
  const config = STATUS_STYLES[normalized] || {
    label: status || 'Unknown',
    className: 'bg-[#F1F5F9] text-[#475569]',
  };

  return (
    <span
      className={`inline-flex items-center justify-center rounded-full px-3.5 py-0.5 text-xs font-medium whitespace-nowrap ${config.className} ${className}`}
    >
      {label || config.label}
    </span>
  );
}
