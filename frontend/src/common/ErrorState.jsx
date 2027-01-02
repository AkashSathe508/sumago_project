import { AlertTriangle } from 'lucide-react';
import { Button } from './Button';

export function ErrorState({
  title = 'Unable to load data',
  message = 'An error occurred while communicating with the server.',
  onRetry,
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-[12px] border border-[#F3C5C5] bg-white px-6 py-8 text-center shadow-[var(--shadow-card)]"
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#FBEAEA] text-[#C44B4B]">
        <AlertTriangle className="h-5 w-5" />
      </div>
      <h3 className="mt-3 text-sm font-semibold text-[#17212B]">{title}</h3>
      <p className="mt-1 max-w-md text-xs text-[#64748B]">{message}</p>
      {onRetry && (
        <div className="mt-4">
          <Button variant="secondary" size="sm" onClick={onRetry}>
            Retry
          </Button>
        </div>
      )}
    </div>
  );
}
