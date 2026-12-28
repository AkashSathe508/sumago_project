import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

const TOAST_ICONS = {
  success: <CheckCircle2 className="h-4 w-4 text-[#69BE78] shrink-0" />,
  error: <AlertCircle className="h-4 w-4 text-[#E66B6B] shrink-0" />,
  info: <Info className="h-4 w-4 text-[#599BC9] shrink-0" />,
};

export function Toast({ toast, onDismiss }) {
  if (!toast) return null;

  const icon = TOAST_ICONS[toast.variant] || TOAST_ICONS.info;

  return (
    <div
      role="status"
      className="fixed bottom-5 right-5 z-50 flex max-w-sm items-start gap-3 rounded-[10px] border border-[#2C4F63] bg-[#203F50] px-4 py-3 text-white shadow-lg"
    >
      <div className="mt-0.5">{icon}</div>
      <div className="flex-1 text-xs leading-relaxed">
        <p className="font-semibold text-white">{toast.title}</p>
        {toast.description && (
          <p className="mt-0.5 text-slate-200">{toast.description}</p>
        )}
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="rounded p-0.5 text-slate-300 hover:text-white cursor-pointer"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
