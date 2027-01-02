const PRIORITY_STYLES = {
  low: {
    label: 'Low',
    className: 'bg-[#E7F6EA] text-[#3D8C4D]',
  },
  medium: {
    label: 'Medium',
    className: 'bg-[#FDF3D7] text-[#A57518]',
  },
  high: {
    label: 'High',
    className: 'bg-[#FBEAEA] text-[#C44B4B]',
  },
  urgent: {
    label: 'Urgent',
    className: 'bg-[#FEE2E2] text-[#B91C1C]',
  },
};

export function PriorityBadge({ priority, label, className = '' }) {
  const normalized = String(priority || '').toLowerCase();
  const config = PRIORITY_STYLES[normalized] || {
    label: priority || 'Medium',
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
