import React, { useState, useMemo } from 'react';
import {
  Video,
  Calendar as CalendarIcon,
  Clock,
  Users,
  Plus,
  FileText,
  Radio,
  ListChecks,
  ArrowUpRight,
  Copy,
  Check,
} from 'lucide-react';
import StatusPill from '../common/StatusPill';
import { MEETING_STATUS } from './data/mockMeetings';

const TODAY_DATE = '2026-12-06';

export default function MeetingsDashboard({
  meetings,
  searchQuery,
  onOpenSchedule,
  onJoinLive,
  onOpenMom,
  onOpenCalendar,
}) {
  const [activeTab, setActiveTab] = useState('today');
  const [copiedId, setCopiedId] = useState(null);

  const kpis = useMemo(() => {
    const todayCount = meetings.filter((m) => m.date === TODAY_DATE).length;
    const liveCount = meetings.filter((m) => m.status === MEETING_STATUS.LIVE).length;
    const upcomingCount = meetings.filter(
      (m) => m.date > TODAY_DATE && m.status === MEETING_STATUS.SCHEDULED
    ).length;
    const pendingMomCount = meetings.filter(
      (m) => m.status === MEETING_STATUS.ENDED
    ).length;

    return [
      {
        label: 'Meetings Today',
        value: todayCount,
        sub: '1 currently live',
        icon: CalendarIcon,
        tone: 'bg-blue-50 text-[#2563EB]',
      },
      {
        label: 'Live Sessions',
        value: liveCount,
        sub: 'Jitsi bridge active',
        icon: Radio,
        tone: 'bg-emerald-50 text-emerald-600',
      },
      {
        label: 'Upcoming Scheduled',
        value: upcomingCount,
        sub: 'Next 14 days',
        icon: Clock,
        tone: 'bg-indigo-50 text-indigo-600',
      },
      {
        label: 'Pending MOMs',
        value: pendingMomCount,
        sub: 'Ready for AI summary',
        icon: FileText,
        tone: 'bg-amber-50 text-amber-600',
      },
    ];
  }, [meetings]);

  const filteredMeetings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return meetings.filter((m) => {
      const matchesTab =
        activeTab === 'today'
          ? m.date === TODAY_DATE
          : activeTab === 'upcoming'
          ? m.date > TODAY_DATE
          : m.date < TODAY_DATE ||
            m.status === MEETING_STATUS.ENDED ||
            m.status === MEETING_STATUS.MOM_SENT;

      if (!matchesTab) return false;
      if (!q) return true;
      return (
        m.title.toLowerCase().includes(q) ||
        m.host.toLowerCase().includes(q) ||
        m.department.toLowerCase().includes(q) ||
        m.agenda.some((a) => a.topic.toLowerCase().includes(q))
      );
    });
  }, [meetings, activeTab, searchQuery]);

  const handleCopyLink = (meeting) => {
    const link = `https://meet.unifiedwork.in/${meeting.roomCode}`;
    navigator.clipboard?.writeText(link).catch(() => {});
    setCopiedId(meeting.id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="space-y-6">
      {/* Page Title & Primary CTA */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Online Meetings
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Schedule video sessions, run structured agendas, and sync MOM action items.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenCalendar}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-2xs hover:bg-slate-50 transition-colors"
          >
            <CalendarIcon className="h-4 w-4 text-slate-500" />
            Calendar View
          </button>
          <button
            type="button"
            onClick={onOpenSchedule}
            className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 hover:bg-blue-700 transition-colors"
          >
            <Plus className="h-4 w-4" />
            Schedule Meeting
          </button>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs transition-shadow hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">{kpi.label}</span>
                <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${kpi.tone}`}>
                  <Icon className="h-[18px] w-[18px]" />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold text-slate-900">{kpi.value}</p>
              <p className="mt-1 text-xs text-slate-500">{kpi.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Tabs + Meetings List Card */}
      <div className="rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-4">
          <div className="inline-flex rounded-xl bg-slate-100 p-1">
            {[
              { id: 'today', label: 'Today' },
              { id: 'upcoming', label: 'Upcoming' },
              { id: 'past', label: 'Past' },
            ].map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`rounded-lg px-4 py-1.5 text-sm font-medium transition-all ${
                    active
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
          <span className="text-xs font-medium text-slate-500">
            Showing {filteredMeetings.length}{' '}
            {filteredMeetings.length === 1 ? 'meeting' : 'meetings'}
          </span>
        </div>

        {/* Meeting Rows */}
        {filteredMeetings.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <Video className="h-6 w-6" />
            </div>
            <p className="mt-3 text-sm font-semibold text-slate-900">No meetings found</p>
            <p className="mt-1 text-xs text-slate-500">
              Try another tab or schedule a new meeting for this track.
            </p>
            <button
              type="button"
              onClick={onOpenSchedule}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              <Plus className="h-3.5 w-3.5" />
              Schedule Meeting
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredMeetings.map((meeting) => {
              const isLive = meeting.status === MEETING_STATUS.LIVE;
              const isScheduled = meeting.status === MEETING_STATUS.SCHEDULED;
              const isPast =
                meeting.status === MEETING_STATUS.ENDED ||
                meeting.status === MEETING_STATUS.MOM_SENT;
              const totalMinutes = meeting.agenda.reduce(
                (acc, item) => acc + Number(item.minutes || 0),
                0
              );

              return (
                <div
                  key={meeting.id}
                  className="flex flex-col gap-4 px-6 py-5 transition-colors hover:bg-slate-50/70 lg:flex-row lg:items-center lg:justify-between"
                >
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <StatusPill status={meeting.status} />
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                        {meeting.department}
                      </span>
                      <span className="text-xs text-slate-400">•</span>
                      <span className="text-xs font-medium text-slate-500">
                        {meeting.date}
                      </span>
                    </div>

                    <h3 className="text-base font-semibold text-slate-900">
                      {meeting.title}
                    </h3>

                    <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        {meeting.startTime} – {meeting.endTime}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="h-3.5 w-3.5 text-slate-400" />
                        Host: <strong className="font-medium text-slate-700">{meeting.host}</strong> ({meeting.invites.length} invited)
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <ListChecks className="h-3.5 w-3.5 text-slate-400" />
                        {meeting.agenda.length} agenda items ({totalMinutes} mins)
                      </span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleCopyLink(meeting)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors"
                    >
                      {copiedId === meeting.id ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Copy Link
                        </>
                      )}
                    </button>

                    {(isLive || isScheduled) && (
                      <button
                        type="button"
                        onClick={() => onJoinLive(meeting.id)}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white shadow-2xs transition-colors ${
                          isLive
                            ? 'bg-emerald-600 hover:bg-emerald-700'
                            : 'bg-[#2563EB] hover:bg-blue-700'
                        }`}
                      >
                        <Video className="h-3.5 w-3.5" />
                        {isLive ? 'Join Live Room' : 'Start Room'}
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    )}

                    {isPast && (
                      <button
                        type="button"
                        onClick={() => onOpenMom(meeting.id)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-colors"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        {meeting.status === MEETING_STATUS.MOM_SENT
                          ? 'View / Edit MOM'
                          : 'Draft & Send MOM'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
