import React from 'react';
import { MEETING_STATUS } from '../meetings/data/mockMeetings';

const STATUS_STYLES = {
  [MEETING_STATUS.SCHEDULED]: 'bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-600/20',
  [MEETING_STATUS.LIVE]: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20',
  [MEETING_STATUS.ENDED]: 'bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-500/20',
  [MEETING_STATUS.MOM_SENT]: 'bg-violet-50 text-violet-700 ring-1 ring-inset ring-violet-600/20',
};

export default function StatusPill({ status, className = '' }) {
  const style = STATUS_STYLES[status] || STATUS_STYLES[MEETING_STATUS.SCHEDULED];
  const isLive = status === MEETING_STATUS.LIVE;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${style} ${className}`}
    >
      {isLive && (
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-600" />
        </span>
      )}
      {status}
    </span>
  );
}
