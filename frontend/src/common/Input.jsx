export function Input({
  label,
  id,
  error,
  hint,
  className = '',
  ...props
}) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={id}
          className="block text-xs font-semibold text-[#17212B]"
        >
          {label}
        </label>
      )}
      <input
        id={id}
        className={`w-full rounded-lg border bg-white px-3 py-2 text-sm text-[#17212B] placeholder:text-[#94A3B8] transition-colors focus:border-[#619DBF] focus:outline-none focus:ring-2 focus:ring-[#619DBF]/20 ${
          error ? 'border-[#E66B6B]' : 'border-[#E2E5E9]'
        } ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-[#C44B4B]">{error}</p>}
      {!error && hint && <p className="text-xs text-[#64748B]">{hint}</p>}
    </div>
  );
}
