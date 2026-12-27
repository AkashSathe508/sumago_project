import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Plus,
  Trash2,
  Send,
  Users,
  CheckCircle2,
  ArrowLeft,
  FileText,
} from 'lucide-react';
import StatusPill from '../common/StatusPill';
import { AI_SUMMARY_SAMPLE, MEETING_STATUS } from './data/mockMeetings';

export default function MomEditor({
  meetings,
  selectedMeetingId,
  onSelectMeeting,
  onSaveAndSendMom,
  onBackToDashboard,
}) {
  const editableMeetings = meetings.filter(
    (m) =>
      m.status === MEETING_STATUS.ENDED ||
      m.status === MEETING_STATUS.MOM_SENT ||
      m.id === selectedMeetingId
  );

  const activeMeeting =
    meetings.find((m) => m.id === selectedMeetingId) ||
    editableMeetings[0] ||
    meetings[0];

  const [attendees, setAttendees] = useState([]);
  const [newAttendee, setNewAttendee] = useState('');
  const [decisions, setDecisions] = useState('');
  const [actionItems, setActionItems] = useState([]);
  const [generatingAi, setGeneratingAi] = useState(false);
  const [syncBanner, setSyncBanner] = useState(null);

  useEffect(() => {
    if (!activeMeeting) return;
    setAttendees(activeMeeting.mom?.attendees || [activeMeeting.host]);
    setDecisions(activeMeeting.mom?.decisions || '');
    setActionItems(
      activeMeeting.mom?.actionItems?.length
        ? activeMeeting.mom.actionItems
        : [
            {
              id: `ai-${Date.now()}`,
              task: '',
              owner: activeMeeting.host,
              dueDate: '2026-12-12',
            },
          ]
    );
    setSyncBanner(null);
  }, [activeMeeting]);

  if (!activeMeeting) return null;

  const handleAddAttendee = (e) => {
    e.preventDefault();
    const trimmed = newAttendee.trim();
    if (!trimmed || attendees.includes(trimmed)) return;
    setAttendees((prev) => [...prev, trimmed]);
    setNewAttendee('');
  };

  const handleRemoveAttendee = (name) => {
    setAttendees((prev) => prev.filter((a) => a !== name));
  };

  const handleGenerateAiSummary = () => {
    setGeneratingAi(true);
    setTimeout(() => {
      setDecisions(AI_SUMMARY_SAMPLE.decisions);
      setActionItems(AI_SUMMARY_SAMPLE.actionItems);
      setGeneratingAi(false);
    }, 450);
  };

  const addActionRow = () => {
    setActionItems((prev) => [
      ...prev,
      {
        id: `ai-${Date.now()}`,
        task: '',
        owner: activeMeeting.host,
        dueDate: '2026-12-14',
      },
    ]);
  };

  const updateActionRow = (id, field, value) => {
    setActionItems((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: value } : row))
    );
  };

  const removeActionRow = (id) => {
    setActionItems((prev) => prev.filter((row) => row.id !== id));
  };

  const handleSendMom = (e) => {
    e.preventDefault();
    const validItems = actionItems.filter((item) => item.task.trim());
    onSaveAndSendMom(activeMeeting.id, {
      attendees,
      decisions,
      actionItems: validItems,
    });
    setSyncBanner(
      `MOM emailed to ${activeMeeting.invites.length} invitees & ${validItems.length} action item(s) synced to Helpdesk & Tasks.`
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToDashboard}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Dashboard
          </button>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl font-bold text-slate-900">
                MOM (Minutes of Meeting) Editor
              </h1>
              <StatusPill status={activeMeeting.status} />
            </div>
            <p className="text-xs text-slate-500">
              Document key decisions, auto-summarize notes, and sync tasks to Helpdesk.
            </p>
          </div>
        </div>

        {/* Meeting Switcher */}
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-slate-400" />
          <select
            value={activeMeeting.id}
            onChange={(e) => onSelectMeeting(e.target.value)}
            aria-label="Select meeting for MOM"
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-[#2563EB] focus:outline-none"
          >
            {meetings.map((m) => (
              <option key={m.id} value={m.id}>
                {m.date} — {m.title} ({m.status})
              </option>
            ))}
          </select>
        </div>
      </div>

      {syncBanner && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-3.5 text-sm font-medium text-emerald-800">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
          <span>{syncBanner}</span>
        </div>
      )}

      {/* Main Editor Form */}
      <form
        onSubmit={handleSendMom}
        className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs space-y-6"
      >
        {/* Meeting Metadata Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 px-4 py-3 border border-slate-100">
          <div>
            <p className="text-sm font-semibold text-slate-900">{activeMeeting.title}</p>
            <p className="text-xs text-slate-500">
              {activeMeeting.date} • {activeMeeting.startTime} – {activeMeeting.endTime} • Host:{' '}
              {activeMeeting.host}
            </p>
          </div>
          <span className="rounded-lg bg-white px-3 py-1 text-xs font-medium text-slate-600 border border-slate-200">
            {activeMeeting.department}
          </span>
        </div>

        {/* Attendees Section */}
        <div className="space-y-2.5">
          <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
            <Users className="h-3.5 w-3.5 text-slate-400" />
            Attendees ({attendees.length})
          </label>
          <div className="flex flex-wrap items-center gap-2">
            {attendees.map((name) => (
              <span
                key={name}
                className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-800"
              >
                {name}
                <button
                  type="button"
                  onClick={() => handleRemoveAttendee(name)}
                  className="text-slate-400 hover:text-rose-600"
                  aria-label={`Remove ${name}`}
                >
                  ×
                </button>
              </span>
            ))}
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                value={newAttendee}
                onChange={(e) => setNewAttendee(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleAddAttendee(e);
                }}
                placeholder="Add attendee name..."
                className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddAttendee}
                className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Add
              </button>
            </div>
          </div>
        </div>

        {/* Decisions Textarea + AI Summary Button */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="mom-decisions"
              className="text-xs font-semibold text-slate-700"
            >
              Key Decisions & Summary Notes
            </label>
            <button
              type="button"
              onClick={handleGenerateAiSummary}
              disabled={generatingAi}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#2563EB] to-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-2xs hover:opacity-95 disabled:opacity-60 transition-opacity"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {generatingAi ? 'Generating Summary...' : 'Generate AI Summary'}
            </button>
          </div>
          <textarea
            id="mom-decisions"
            rows={5}
            value={decisions}
            onChange={(e) => setDecisions(e.target.value)}
            placeholder="Record decisions, blockers resolved, or click 'Generate AI Summary' to auto-fill structured bullet points..."
            className="w-full rounded-xl border border-slate-200 p-3.5 text-sm leading-relaxed text-slate-800 placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/15"
          />
        </div>

        {/* Action Items Table */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold text-slate-700">
              Action Items (Synced to Helpdesk & Tasks)
            </h2>
            <button
              type="button"
              onClick={addActionRow}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-[#2563EB] hover:bg-blue-50"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Action Item
            </button>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Task</th>
                  <th className="px-4 py-3 w-48">Owner</th>
                  <th className="px-4 py-3 w-40">Due Date</th>
                  <th className="px-3 py-3 w-12 text-right">Del</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {actionItems.map((row) => (
                  <tr key={row.id}>
                    <td className="px-3 py-2.5">
                      <input
                        type="text"
                        value={row.task}
                        onChange={(e) =>
                          updateActionRow(row.id, 'task', e.target.value)
                        }
                        placeholder="Describe follow-up task..."
                        className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none"
                      />
                    </td>
                    <td className="px-3 py-2.5">
                      <input
                        type="text"
                        value={row.owner}
                        onChange={(e) =>
                          updateActionRow(row.id, 'owner', e.target.value)
                        }
                        placeholder="Owner"
                        className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-900 focus:border-[#2563EB] focus:outline-none"
                      />
                    </td>
                    <td className="px-3 py-2.5">
                      <input
                        type="date"
                        value={row.dueDate}
                        onChange={(e) =>
                          updateActionRow(row.id, 'dueDate', e.target.value)
                        }
                        className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-900 focus:border-[#2563EB] focus:outline-none"
                      />
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => removeActionRow(row.id)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        aria-label="Delete action item"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Submit Footer */}
        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onBackToDashboard}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Back to Meetings
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 hover:bg-blue-700 transition-colors"
          >
            <Send className="h-4 w-4" />
            Send MOM & Sync Tasks
          </button>
        </div>
      </form>
    </div>
  );
}
