import React from 'react';
import {
  LayoutDashboard,
  MapPin,
  Video,
  CheckSquare,
  GraduationCap,
  Layers,
  ChevronRight,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'home', label: 'Home Dashboard', icon: LayoutDashboard },
  { id: 'field-work', label: 'Field Work', icon: MapPin },
  { id: 'online-meetings', label: 'Online Meetings', icon: Video },
  { id: 'helpdesk', label: 'Helpdesk & Tasks', icon: CheckSquare },
  { id: 'spardha', label: 'Spardha Pariksha', icon: GraduationCap },
];

export default function Sidebar({ activeModule, onSelectModule, syncedTaskCount = 0 }) {
  return (
    <aside className="fixed inset-y-0 left-0 z-30 flex w-64 flex-col bg-[#0F172A] text-slate-300 border-r border-slate-800">
      {/* Brand Header */}
      <div className="flex h-16 items-center gap-3 px-5 border-b border-slate-800/80">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#2563EB] text-white shadow-sm shadow-blue-600/30">
          <Layers className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-white tracking-tight">
            Unified Platform
          </p>
          <p className="truncate text-[11px] text-slate-400">Work & Learning OS</p>
        </div>
      </div>

      {/* Main Navigation */}
      <nav className="flex-1 space-y-1 px-3 py-5" aria-label="Primary Sidebar">
        <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          Workspaces
        </p>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeModule === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectModule(item.id)}
              className={`group flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                isActive
                  ? 'bg-[#2563EB] text-white shadow-sm shadow-blue-600/30'
                  : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon
                  className={`h-[18px] w-[18px] ${
                    isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'
                  }`}
                />
                <span>{item.label}</span>
              </span>
              {item.id === 'helpdesk' && syncedTaskCount > 0 ? (
                <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
                  +{syncedTaskCount}
                </span>
              ) : isActive ? (
                <ChevronRight className="h-4 w-4 text-blue-200" />
              ) : null}
            </button>
          );
        })}
      </nav>

      {/* Bottom Environment Status */}
      <div className="m-3 rounded-xl border border-slate-800 bg-slate-900/80 p-3.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-300">Jitsi Bridge</span>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Ready
          </span>
        </div>
        <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
          API adapters modularized in <code className="text-slate-300">src/meetings/</code>
        </p>
      </div>
    </aside>
  );
}
