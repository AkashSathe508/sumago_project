import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Layers } from 'lucide-react';
import { Button } from '../../../common/Button';

export function HelpdeskPlaceholderPage({
  pageTitle,
  description,
  plannedEndpoints = [],
  phaseNote = 'Phase 1 Route Placeholder — interactive data wiring begins in Phase 2.',
}) {
  const params = useParams();
  const navigate = useNavigate();

  return (
    <div className="rounded-[12px] border border-[#E2E5E9] bg-white p-6 shadow-[var(--shadow-card)]">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] bg-[#E6F2FA] text-[#3477A3]">
            <Layers className="h-5 w-5" />
          </div>
          <div>
            <span className="inline-block rounded-full bg-[#F1EAF7] px-2.5 py-0.5 text-[11px] font-semibold text-[#7A5498]">
              {phaseNote}
            </span>
            <h2 className="mt-2 text-lg font-bold text-[#17212B]">
              {pageTitle}
              {params.id ? ` — ${params.id}` : ''}
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-[#64748B]">{description}</p>
          </div>
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => navigate('/helpdesk')}
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Overview</span>
        </Button>
      </div>

      {plannedEndpoints.length > 0 && (
        <div className="mt-5 rounded-[10px] border border-[#EEF1F4] bg-[#F8F9FB] p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#475569]">
            Verified Backend Endpoints Mapped for Future Integration
          </p>
          <ul className="mt-2 space-y-1.5">
            {plannedEndpoints.map((ep) => (
              <li
                key={ep}
                className="font-mono text-xs text-[#203F50]"
              >
                {ep}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
