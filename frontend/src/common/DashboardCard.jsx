export function DashboardCard({
  label,
  value,
  icon,
  iconBgClass = 'bg-[#FBEAEA]',
  onClick,
  className = '',
}) {
  const Tag = onClick ? 'button' : 'div';

  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`flex items-center gap-3.5 rounded-[12px] border border-[#E2E5E9] bg-white px-4 py-3.5 text-left shadow-[var(--shadow-card)] ${
        onClick
          ? 'cursor-pointer transition-colors hover:border-[#C8D1DA]'
          : ''
      } ${className}`}
    >
      <div
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] ${iconBgClass}`}
      >
        {icon}
      </div>
      <div className="min-w-0">
        <p className="truncate text-[13px] font-medium text-[#475569] leading-snug">
          {label}
        </p>
        <p className="mt-0.5 text-[26px] font-bold tracking-tight text-[#17212B] leading-none tabular-nums">
          {value}
        </p>
      </div>
    </Tag>
  );
}
