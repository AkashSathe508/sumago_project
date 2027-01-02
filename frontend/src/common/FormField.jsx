export function FormField({
  label,
  htmlFor,
  required = false,
  error,
  hint,
  children,
  className = '',
}) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label
          htmlFor={htmlFor}
          className="block text-xs font-semibold text-[#17212B]"
        >
          {label}
          {required && <span className="ml-0.5 text-[#C44B4B]">*</span>}
        </label>
      )}
      {children}
      {error && <p className="text-xs text-[#C44B4B]">{error}</p>}
      {!error && hint && <p className="text-xs text-[#64748B]">{hint}</p>}
    </div>
  );
}
