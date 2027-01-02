export function Button({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  className = '',
  disabled = false,
  ...props
}) {
  const base =
    'inline-flex items-center justify-center gap-2 font-medium rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-[#619DBF]/40 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer';

  const variants = {
    primary: 'bg-[#203F50] text-white hover:bg-[#193240]',
    accent: 'bg-[#619DBF] text-white hover:bg-[#4e89ab]',
    secondary:
      'bg-white text-[#17212B] border border-[#E2E5E9] hover:bg-[#F8F9FB]',
    ghost: 'bg-transparent text-[#64748B] hover:bg-[#EEF1F4] hover:text-[#17212B]',
    danger: 'bg-[#E66B6B] text-white hover:bg-[#d35656]',
    link: 'bg-transparent text-[#3B82B0] hover:text-[#256085] px-0 py-0',
  };

  const sizes = {
    sm: 'px-2.5 py-1.5 text-xs',
    md: 'px-3.5 py-2 text-sm',
    lg: 'px-4 py-2.5 text-sm',
  };

  return (
    <button
      type={type}
      disabled={disabled}
      className={`${base} ${variants[variant] || variants.primary} ${
        variant === 'link' ? 'text-xs' : sizes[size] || sizes.md
      } ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
