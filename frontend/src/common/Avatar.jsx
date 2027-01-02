export function Avatar({
  name = 'User',
  initials,
  src,
  size = 'md',
  className = '',
}) {
  const sizes = {
    sm: 'h-7 w-7 text-xs',
    md: 'h-8 w-8 text-xs',
    lg: 'h-10 w-10 text-sm',
  };

  const resolvedInitials =
    initials ||
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join('') ||
    'U';

  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={`rounded-full object-cover shrink-0 ${sizes[size] || sizes.md} ${className}`}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-center justify-center rounded-full bg-[#DCE5EC] text-[#355064] font-semibold shrink-0 ${
        sizes[size] || sizes.md
      } ${className}`}
    >
      {resolvedInitials}
    </span>
  );
}
