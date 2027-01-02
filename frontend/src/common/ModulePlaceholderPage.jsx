import { useNavigate } from 'react-router-dom';
import { ArrowRight, Puzzle } from 'lucide-react';
import { Button } from './Button';

export function ModulePlaceholderPage({
  moduleName,
  description,
  ownerNote,
}) {
  const navigate = useNavigate();

  return (
    <div className="rounded-[12px] border border-[#E2E5E9] bg-white p-6 shadow-[var(--shadow-card)]">
      <div className="flex items-start gap-3.5">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] bg-[#E6F2FA] text-[#3477A3]">
          <Puzzle className="h-5 w-5" />
        </div>
        <div>
          <span className="inline-block rounded-full bg-[#E6EAF0] px-2.5 py-0.5 text-[11px] font-semibold text-[#475569]">
            Integration Placeholder
          </span>
          <h2 className="mt-2 text-lg font-bold text-[#17212B]">
            {moduleName}
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-[#64748B]">{description}</p>
          {ownerNote && (
            <p className="mt-2 text-xs text-[#64748B]">{ownerNote}</p>
          )}
          <div className="mt-4">
            <Button
              variant="primary"
              size="sm"
              onClick={() => navigate('/helpdesk')}
            >
              <span>Go to Module 3 — Helpdesk &amp; Tasks</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
