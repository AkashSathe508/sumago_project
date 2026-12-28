export function ProgressBar({
  value = 0,
  label,
  showPercentage = true,
  barColorClass = 'bg-[#599BC9]',
  className = '',
}) {
  const clamped = Math.max(0, Math.min(100, Number(value) || 0));

  return (
    <div className={`space-y-1 ${className}`}>
      {(label || showPercentage) && (
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-[#475569]">{label || 'Progress'}</span>
          {showPercentage && (
            <span className="font-semibold text-[#17212B] tabular-nums">
              {clamped}%
            </span>
          )}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-2 w-full overflow-hidden rounded-full bg-[#EEF1F4]"
      >
        <div
          className={`h-full rounded-full transition-all duration-300 ${barColorClass}`}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}
