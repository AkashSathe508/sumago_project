import React from 'react';
import { CheckCircle2, Info, X } from 'lucide-react';

export default function Toast({ toast, onDismiss }) {
  if (!toast) return null;

  const isSuccess = toast.variant !== 'info';

  return (
    <div className="fixed bottom-5 right-5 z-50 max-w-sm bg-slate-900 text-white px-4 py-3 rounded-xl shadow-lg border border-slate-700 flex items-start gap-3 animate-fade-in">
      {isSuccess ? (
        <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
      ) : (
        <Info className="w-4 h-4 text-blue-400 mt-0.5 shrink-0" />
      )}
      <div className="flex-1 text-xs leading-relaxed">
        <p className="font-semibold text-white">{toast.title}</p>
        {toast.description && <p className="text-slate-300 mt-0.5">{toast.description}</p>}
      </div>
      <button
        type="button"
        onClick={onDismiss}
        className="text-slate-400 hover:text-white p-0.5 cursor-pointer"
        aria-label="Dismiss notification"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
