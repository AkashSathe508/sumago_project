import { RotateCcw } from 'lucide-react';
import { Button } from './Button';

export function FilterBar({ children, onReset, hasActiveFilters = false, className = '' }) {
  return (
    <div
      className={`flex flex-wrap items-center gap-3 rounded-[12px] border border-[#E2E5E9] bg-white p-3.5 shadow-[var(--shadow-card)] ${className}`}
    >
      <div className="flex flex-1 flex-wrap items-center gap-3">{children}</div>
      {onReset && hasActiveFilters && (
        <Button variant="ghost" size="sm" onClick={onReset}>
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reset</span>
        </Button>
      )}
    </div>
  );
}
