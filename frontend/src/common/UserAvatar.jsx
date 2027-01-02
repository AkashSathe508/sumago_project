import { Avatar } from './Avatar';

export function UserAvatar({
  name,
  subtitle,
  size = 'sm',
  fallbackLabel = 'Unassigned',
  className = '',
}) {
  if (!name) {
    return (
      <span className={`text-xs text-[#94A3B8] italic ${className}`}>
        {fallbackLabel}
      </span>
    );
  }

  return (
    <div className={`inline-flex items-center gap-2 min-w-0 ${className}`}>
      <Avatar name={name} size={size} />
      <div className="min-w-0 leading-tight">
        <p className="truncate text-[13px] font-medium text-[#17212B]">{name}</p>
        {subtitle && (
          <p className="truncate text-[11px] text-[#64748B]">{subtitle}</p>
        )}
      </div>
    </div>
  );
}
