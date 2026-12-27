import React, { useState, useEffect } from 'react';
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  MonitorUp,
  PhoneOff,
  Users,
  ShieldAlert,
  VolumeX,
  CheckCircle2,
  Circle,
  ArrowLeft,
  Radio,
} from 'lucide-react';
import StatusPill from '../common/StatusPill';
import { MEETING_STATUS } from './data/mockMeetings';

const PARTICIPANTS = [
  { id: 'p1', name: 'Anuj (Host)', initials: 'AD', role: 'Program Lead' },
  { id: 'p2', name: 'Priya Joshi', initials: 'PJ', role: 'Field Coordinator' },
  { id: 'p3', name: 'Rohan Kulkarni', initials: 'RK', role: 'Tech Lead' },
  { id: 'p4', name: 'Sneha Patil', initials: 'SP', role: 'Helpdesk Manager' },
];

export default function LiveMeetingRoom({
  meeting,
  onToggleAgendaItem,
  onEndMeeting,
  onBackToDashboard,
}) {
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [screenSharing, setScreenSharing] = useState(false);
  const [allMuted, setAllMuted] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(742); // 12:22

  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  if (!meeting) return null;

  const formatTimer = (secs) => {
    const m = String(Math.floor(secs / 60)).padStart(2, '0');
    const s = String(secs % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  const completedCount = meeting.agenda.filter((a) => a.completed).length;
  const progressPct =
    meeting.agenda.length > 0
      ? Math.round((completedCount / meeting.agenda.length) * 100)
      : 0;

  const handleMuteAll = () => {
    setAllMuted(true);
    setMicOn(false);
  };

  return (
    <div className="space-y-4">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToDashboard}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back
          </button>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-lg font-bold text-slate-900">{meeting.title}</h1>
              <StatusPill status={MEETING_STATUS.LIVE} />
            </div>
            <p className="text-xs text-slate-500">
              Room ID: <code className="text-slate-700">{meeting.roomCode}</code> • Jitsi Meet Embed Container
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700">
          <Radio className="h-3.5 w-3.5 text-emerald-600" />
          <span>Elapsed: {formatTimer(elapsedSeconds)}</span>
        </div>
      </div>

      {/* Split-Screen 70% / 30% */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-10">
        {/* Left 70%: Dark Jitsi Iframe Container */}
        <div className="lg:col-span-7 flex flex-col justify-between overflow-hidden rounded-2xl bg-[#0F172A] text-white shadow-lg min-h-[540px] border border-slate-800">
          {/* Jitsi Embed Top Overlay */}
          <div className="flex items-center justify-between border-b border-slate-800/80 bg-slate-900/70 px-5 py-3">
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <span className="rounded-md bg-[#2563EB]/20 px-2 py-0.5 text-[11px] font-semibold text-blue-300 ring-1 ring-inset ring-blue-400/30">
                Jitsi IFrame Ready
              </span>
              <span className="text-slate-400">
                {screenSharing ? 'Presenting your screen to 4 participants' : 'Encrypted WebRTC Stage'}
              </span>
            </div>
            <div className="inline-flex items-center gap-1.5 text-xs text-slate-300">
              <Users className="h-3.5 w-3.5 text-slate-400" />
              {PARTICIPANTS.length} in room
            </div>
          </div>

          {/* Center Video Stage / Participant Grid Placeholder */}
          <div className="relative flex-1 p-5 flex flex-col justify-center">
            {screenSharing ? (
              <div className="flex h-full min-h-[340px] flex-col items-center justify-center rounded-xl border border-dashed border-blue-500/40 bg-slate-900/90 p-6 text-center">
                <MonitorUp className="h-10 w-10 text-blue-400 mb-3" />
                <p className="text-sm font-semibold text-white">
                  Screen Share Active
                </p>
                <p className="mt-1 text-xs text-slate-400 max-w-md">
                  Your screen stream is mounted in the Jitsi stage. Click Stop Share below to return to gallery view.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {PARTICIPANTS.map((p, index) => {
                  const isSelf = index === 0;
                  const muted = isSelf ? !micOn : allMuted || index === 2;
                  const videoOff = isSelf && !camOn;
                  return (
                    <div
                      key={p.id}
                      className={`relative flex h-44 flex-col items-center justify-center rounded-xl border bg-slate-900/90 p-4 ${
                        index === 0 && !muted
                          ? 'border-blue-500/60 ring-1 ring-blue-500/30'
                          : 'border-slate-800'
                      }`}
                    >
                      <div
                        className={`flex h-16 w-16 items-center justify-center rounded-full text-lg font-bold ${
                          videoOff
                            ? 'bg-slate-800 text-slate-400'
                            : 'bg-gradient-to-br from-[#2563EB] to-indigo-600 text-white'
                        }`}
                      >
                        {p.initials}
                      </div>
                      <p className="mt-3 text-xs font-semibold text-white">{p.name}</p>
                      <p className="text-[11px] text-slate-400">{p.role}</p>

                      <div className="absolute bottom-2.5 right-2.5 flex items-center gap-1.5">
                        {videoOff && (
                          <span className="rounded-md bg-slate-800 p-1 text-slate-400">
                            <VideoOff className="h-3 w-3" />
                          </span>
                        )}
                        <span
                          className={`rounded-md p-1 ${
                            muted
                              ? 'bg-rose-500/20 text-rose-400'
                              : 'bg-emerald-500/20 text-emerald-400'
                          }`}
                        >
                          {muted ? (
                            <MicOff className="h-3 w-3" />
                          ) : (
                            <Mic className="h-3 w-3" />
                          )}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Bottom Controls Bar */}
          <div className="flex flex-wrap items-center justify-center gap-3 border-t border-slate-800 bg-slate-950/80 px-5 py-4">
            <button
              type="button"
              onClick={() => {
                setMicOn((v) => !v);
                setAllMuted(false);
              }}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-colors ${
                micOn
                  ? 'bg-slate-800 text-white hover:bg-slate-700'
                  : 'bg-rose-600 text-white hover:bg-rose-700'
              }`}
            >
              {micOn ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
              {micOn ? 'Mute' : 'Unmute'}
            </button>

            <button
              type="button"
              onClick={() => setCamOn((v) => !v)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-colors ${
                camOn
                  ? 'bg-slate-800 text-white hover:bg-slate-700'
                  : 'bg-rose-600 text-white hover:bg-rose-700'
              }`}
            >
              {camOn ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4" />}
              {camOn ? 'Stop Video' : 'Start Video'}
            </button>

            <button
              type="button"
              onClick={() => setScreenSharing((v) => !v)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-colors ${
                screenSharing
                  ? 'bg-[#2563EB] text-white hover:bg-blue-700'
                  : 'bg-slate-800 text-white hover:bg-slate-700'
              }`}
            >
              <MonitorUp className="h-4 w-4" />
              {screenSharing ? 'Stop Share' : 'Share Screen'}
            </button>

            <button
              type="button"
              onClick={() => onEndMeeting(meeting.id)}
              className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-rose-700 transition-colors"
            >
              <PhoneOff className="h-4 w-4" />
              Leave & End
            </button>
          </div>
        </div>

        {/* Right 30%: Agenda Checklist & Host Controls */}
        <div className="lg:col-span-3 flex flex-col gap-4">
          {/* Interactive Agenda Checklist */}
          <div className="flex-1 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs flex flex-col">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">Agenda Checklist</h2>
              <span className="text-xs font-semibold text-[#2563EB]">
                {completedCount}/{meeting.agenda.length}
              </span>
            </div>

            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-[#2563EB] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <div className="mt-4 flex-1 space-y-2.5 overflow-y-auto">
              {meeting.agenda.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onToggleAgendaItem(meeting.id, item.id)}
                  className={`flex w-full items-start gap-2.5 rounded-xl border p-3 text-left transition-all ${
                    item.completed
                      ? 'border-emerald-200 bg-emerald-50/40'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  {item.completed ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  ) : (
                    <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-300" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-xs font-semibold leading-snug ${
                        item.completed ? 'line-through text-slate-500' : 'text-slate-900'
                      }`}
                    >
                      {item.topic}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-500">
                      {item.speaker} • {item.minutes} mins
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Host Controls Card */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs space-y-3">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-[#2563EB]" />
              <h2 className="text-sm font-bold text-slate-900">Host Controls</h2>
            </div>

            {allMuted && (
              <p className="rounded-lg bg-amber-50 px-3 py-2 text-[11px] font-medium text-amber-800">
                All participants have been muted by Host.
              </p>
            )}

            <button
              type="button"
              onClick={handleMuteAll}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-100 transition-colors"
            >
              <VolumeX className="h-4 w-4 text-slate-600" />
              Mute All Participants
            </button>

            <button
              type="button"
              onClick={() => onEndMeeting(meeting.id)}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-rose-700 transition-colors"
            >
              <PhoneOff className="h-4 w-4" />
              End Meeting & Draft MOM
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
