import React, { useState, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Video,
  FileText,
  Clock,
} from 'lucide-react';
import StatusPill from '../common/StatusPill';
import { MEETING_STATUS } from './data/mockMeetings';

const DAYS_OF_WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const BADGE_COLORS = {
  [MEETING_STATUS.SCHEDULED]: 'bg-blue-50 text-blue-700 border-blue-200',
  [MEETING_STATUS.LIVE]: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  [MEETING_STATUS.ENDED]: 'bg-slate-100 text-slate-700 border-slate-200',
  [MEETING_STATUS.MOM_SENT]: 'bg-violet-50 text-violet-700 border-violet-200',
};

export default function MeetingCalendarView({
  meetings,
  onOpenSchedule,
  onJoinLive,
  onOpenMom,
}) {
  const [currentMonth, setCurrentMonth] = useState(new Date(2026, 11, 1)); // Dec 2026
  const [selectedDate, setSelectedDate] = useState('2026-12-06');

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const monthLabel = currentMonth.toLocaleString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const calendarCells = useMemo(() => {
    const firstDayIndex = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells = [];

    for (let i = 0; i < firstDayIndex; i++) {
      cells.push({ empty: true, key: `empty-start-${i}` });
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const mm = String(month + 1).padStart(2, '0');
      const dd = String(day).padStart(2, '0');
      const iso = `${year}-${mm}-${dd}`;
      cells.push({ empty: false, day, iso, key: iso });
    }
    return cells;
  }, [year, month]);

  const meetingsByDate = useMemo(() => {
    const map = {};
    for (const m of meetings) {
      if (!map[m.date]) map[m.date] = [];
      map[m.date].push(m);
    }
    return map;
  }, [meetings]);

  const selectedDayMeetings = meetingsByDate[selectedDate] || [];

  const shiftMonth = (delta) => {
    setCurrentMonth(new Date(year, month + delta, 1));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Meeting Calendar
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Monthly overview with color-coded live, scheduled, and MOM-completed sessions.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenSchedule}
          className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          Schedule Meeting
        </button>
      </div>

      {/* Main Split: Calendar Grid + Selected Day Details */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-8 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
          {/* Month Controls & Legend */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => shiftMonth(-1)}
                className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
                aria-label="Previous month"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <h2 className="min-w-[150px] text-center text-base font-semibold text-slate-900">
                {monthLabel}
              </h2>
              <button
                type="button"
                onClick={() => shiftMonth(1)}
                className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
                aria-label="Next month"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                Live
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#2563EB]" />
                Scheduled
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-slate-400" />
                Ended
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-violet-500" />
                MOM Sent
              </span>
            </div>
          </div>

          {/* Weekday Headers */}
          <div className="mt-4 grid grid-cols-7 gap-2 text-center text-xs font-semibold text-slate-400">
            {DAYS_OF_WEEK.map((d) => (
              <div key={d} className="py-1">
                {d}
              </div>
            ))}
          </div>

          {/* Day Cells */}
          <div className="mt-1 grid grid-cols-7 gap-2">
            {calendarCells.map((cell) => {
              if (cell.empty) {
                return (
                  <div
                    key={cell.key}
                    className="min-h-[96px] rounded-xl bg-slate-50/40"
                  />
                );
              }
              const dayMeetings = meetingsByDate[cell.iso] || [];
              const isSelected = selectedDate === cell.iso;
              const isToday = cell.iso === '2026-12-06';

              return (
                <button
                  key={cell.key}
                  type="button"
                  onClick={() => setSelectedDate(cell.iso)}
                  className={`flex min-h-[96px] flex-col items-stretch rounded-xl border p-2 text-left transition-all ${
                    isSelected
                      ? 'border-[#2563EB] bg-blue-50/30 ring-2 ring-blue-500/15'
                      : 'border-slate-200/70 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
                        isToday
                          ? 'bg-[#2563EB] text-white'
                          : 'text-slate-700'
                      }`}
                    >
                      {cell.day}
                    </span>
                    {dayMeetings.length > 0 && (
                      <span className="text-[10px] font-medium text-slate-400">
                        {dayMeetings.length}
                      </span>
                    )}
                  </div>

                  <div className="mt-1.5 space-y-1">
                    {dayMeetings.slice(0, 2).map((m) => (
                      <div
                        key={m.id}
                        className={`truncate rounded-md border px-1.5 py-0.5 text-[10px] font-medium ${
                          BADGE_COLORS[m.status] || BADGE_COLORS[MEETING_STATUS.SCHEDULED]
                        }`}
                        title={`${m.startTime} ${m.title}`}
                      >
                        {m.startTime} {m.title}
                      </div>
                    ))}
                    {dayMeetings.length > 2 && (
                      <p className="px-1 text-[10px] font-medium text-slate-500">
                        +{dayMeetings.length - 2} more
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Day Agenda Drawer/Card */}
        <div className="xl:col-span-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs flex flex-col">
          <div className="border-b border-slate-100 pb-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Selected Date
            </p>
            <h3 className="mt-1 text-base font-bold text-slate-900">{selectedDate}</h3>
          </div>

          <div className="mt-4 flex-1 space-y-3">
            {selectedDayMeetings.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center">
                <p className="text-xs font-medium text-slate-500">
                  No meetings scheduled on this date.
                </p>
                <button
                  type="button"
                  onClick={onOpenSchedule}
                  className="mt-3 inline-flex items-center gap-1 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-[#2563EB] hover:bg-blue-100"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Schedule Here
                </button>
              </div>
            ) : (
              selectedDayMeetings.map((m) => (
                <div
                  key={m.id}
                  className="rounded-xl border border-slate-200 p-3.5 space-y-2.5 hover:border-slate-300 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <StatusPill status={m.status} />
                    <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                      <Clock className="h-3 w-3" />
                      {m.startTime} – {m.endTime}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-slate-900 leading-snug">
                    {m.title}
                  </p>
                  <p className="text-xs text-slate-500">
                    Host: {m.host} • {m.department}
                  </p>
                  <div className="pt-1 flex gap-2">
                    {(m.status === MEETING_STATUS.LIVE ||
                      m.status === MEETING_STATUS.SCHEDULED) && (
                      <button
                        type="button"
                        onClick={() => onJoinLive(m.id)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                      >
                        <Video className="h-3.5 w-3.5" />
                        {m.status === MEETING_STATUS.LIVE ? 'Join Live' : 'Open Room'}
                      </button>
                    )}
                    {(m.status === MEETING_STATUS.ENDED ||
                      m.status === MEETING_STATUS.MOM_SENT) && (
                      <button
                        type="button"
                        onClick={() => onOpenMom(m.id)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        MOM Editor
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
