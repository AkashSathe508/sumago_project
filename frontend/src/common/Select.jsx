export function Select({
  label,
  id,
  options = [],
  error,
  placeholder,
  className = '',
  children,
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
      <select
        id={id}
        className={`w-full rounded-lg border bg-white px-3 py-2 text-sm text-[#17212B] transition-colors focus:border-[#619DBF] focus:outline-none focus:ring-2 focus:ring-[#619DBF]/20 ${
          error ? 'border-[#E66B6B]' : 'border-[#E2E5E9]'
        } ${className}`}
        {...props}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.length > 0
          ? options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))
          : children}
      </select>
      {error && <p className="text-xs text-[#C44B4B]">{error}</p>}
    </div>
  );
}
