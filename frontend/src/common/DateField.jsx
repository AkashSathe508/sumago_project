import { Input } from './Input';

export function DateField({
  label,
  id,
  value = '',
  onChange,
  min,
  max,
  error,
  hint,
  disabled = false,
  ...props
}) {
  return (
    <Input
      id={id}
      type="date"
      label={label}
      value={value}
      onChange={onChange}
      min={min}
      max={max}
      error={error}
      hint={hint}
      disabled={disabled}
      {...props}
    />
  );
}
