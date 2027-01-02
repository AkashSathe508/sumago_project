export function LoadingState({ message = 'Loading...', rows = 3 }) {
  return (
    <div
      className="rounded-[12px] border border-[#E2E5E9] bg-white p-5 shadow-[var(--shadow-card)]"
      role="status"
      aria-live="polite"
    >
      <div className="flex items-center gap-2.5 text-sm font-medium text-[#64748B]">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#E2E5E9] border-t-[#599BC9]" />
        <span>{message}</span>
      </div>
      <div className="mt-4 space-y-2.5">
        {Array.from({ length: rows }).map((_, idx) => (
          <div
            key={idx}
            className="h-4 w-full animate-pulse rounded bg-[#EEF1F4]"
          />
        ))}
      </div>
    </div>
  );
}
