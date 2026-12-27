import React, { useState } from 'react';
import {
  X,
  Plus,
  Trash2,
  Calendar,
  Clock,
  Mail,
  ListChecks,
  Sparkles,
} from 'lucide-react';
import { MEETING_STATUS } from './data/mockMeetings';

const SUGGESTED_EMAILS = [
  'priya.k@unifiedwork.in',
  'rohan.m@unifiedwork.in',
  'sneha.p@unifiedwork.in',
  'meera.k@unifiedwork.in',
  'karthik.n@unifiedwork.in',
];

export default function ScheduleMeetingModal({ onClose, onCreateMeeting }) {
  const [title, setTitle] = useState('');
  const [department, setDepartment] = useState('Field Work');
  const [date, setDate] = useState('2026-12-06');
  const [startTime, setStartTime] = useState('16:00');
  const [endTime, setEndTime] = useState('17:00');
  const [agenda, setAgenda] = useState([
    { id: 'new-ag-1', topic: 'Opening Check-in & Goals', speaker: 'Aarav Deshmukh', minutes: 10 },
  ]);
  const [emailInput, setEmailInput] = useState('');
  const [invites, setInvites] = useState([
    'aarav.d@unifiedwork.in',
    'priya.k@unifiedwork.in',
  ]);
  const [error, setError] = useState('');

  const addAgendaRow = () => {
    setAgenda((prev) => [
      ...prev,
      {
        id: `new-ag-${Date.now()}`,
        topic: '',
        speaker: '',
        minutes: 15,
      },
    ]);
  };

  const updateAgendaRow = (id, field, value) => {
    setAgenda((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const removeAgendaRow = (id) => {
    if (agenda.length === 1) return;
    setAgenda((prev) => prev.filter((item) => item.id !== id));
  };

  const addEmailTag = (rawEmail) => {
    const cleaned = rawEmail.trim().replace(/,$/, '');
    if (!cleaned || !cleaned.includes('@')) return;
    if (!invites.includes(cleaned)) {
      setInvites((prev) => [...prev, cleaned]);
    }
    setEmailInput('');
  };

  const handleEmailKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addEmailTag(emailInput);
    }
  };

  const removeEmailTag = (email) => {
    setInvites((prev) => prev.filter((e) => e !== email));
  };

  const totalAgendaMinutes = agenda.reduce(
    (sum, item) => sum + Number(item.minutes || 0),
    0
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter a meeting title.');
      return;
    }
    const cleanAgenda = agenda
      .filter((a) => a.topic.trim())
      .map((a) => ({
        ...a,
        speaker: a.speaker.trim() || 'Aarav Deshmukh',
        minutes: Number(a.minutes) || 15,
        completed: false,
      }));

    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .slice(0, 24);

    const newMeeting = {
      id: `mtg-${Date.now()}`,
      title: title.trim(),
      date,
      startTime,
      endTime,
      host: 'Aarav Deshmukh',
      department,
      status: MEETING_STATUS.SCHEDULED,
      roomCode: `sumago-${slug}-${Math.floor(100 + Math.random() * 900)}`,
      invites,
      agenda:
        cleanAgenda.length > 0
          ? cleanAgenda
          : [
              {
                id: `ag-${Date.now()}`,
                topic: 'General Discussion',
                speaker: 'Aarav Deshmukh',
                minutes: 30,
                completed: false,
              },
            ],
      mom: {
        attendees: ['Aarav Deshmukh'],
        decisions: '',
        actionItems: [],
      },
    };

    onCreateMeeting(newMeeting);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="schedule-modal-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2 id="schedule-modal-title" className="text-lg font-bold text-slate-900">
              Schedule New Meeting
            </h2>
            <p className="text-xs text-slate-500">
              Configure session timing, structured agenda, and participant email invites.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          {/* Title & Track */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Meeting Title *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  setError('');
                }}
                placeholder="e.g., Weekly Field Operations & Mentor Sync"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/15"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Module / Track
              </label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/15"
              >
                <option value="Field Work">Field Work</option>
                <option value="Spardha Pariksha">Spardha Pariksha</option>
                <option value="Helpdesk & Tasks">Helpdesk & Tasks</option>
                <option value="Platform Engineering">Platform Engineering</option>
              </select>
            </div>
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1.5">
                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/15"
              />
            </div>
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1.5">
                <Clock className="h-3.5 w-3.5 text-slate-400" />
                Start Time
              </label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/15"
              />
            </div>
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1.5">
                <Clock className="h-3.5 w-3.5 text-slate-400" />
                End Time
              </label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/15"
              />
            </div>
          </div>

          {/* Dynamic Agenda Builder */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ListChecks className="h-4 w-4 text-[#2563EB]" />
                <span className="text-xs font-semibold text-slate-800">
                  Dynamic Agenda Builder
                </span>
                <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-[#2563EB]">
                  {totalAgendaMinutes} mins total
                </span>
              </div>
              <button
                type="button"
                onClick={addAgendaRow}
                className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-xs font-semibold text-[#2563EB] border border-slate-200 hover:bg-blue-50 transition-colors"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Topic
              </button>
            </div>

            <div className="space-y-2.5">
              {agenda.map((item, idx) => (
                <div
                  key={item.id}
                  className="grid grid-cols-1 gap-2 rounded-xl border border-slate-200 bg-white p-2.5 sm:grid-cols-12 sm:items-center"
                >
                  <div className="sm:col-span-6">
                    <input
                      type="text"
                      value={item.topic}
                      onChange={(e) => updateAgendaRow(item.id, 'topic', e.target.value)}
                      placeholder={`Topic #${idx + 1}`}
                      className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <input
                      type="text"
                      value={item.speaker}
                      onChange={(e) => updateAgendaRow(item.id, 'speaker', e.target.value)}
                      placeholder="Speaker"
                      className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none"
                    />
                  </div>
                  <div className="flex items-center gap-2 sm:col-span-3">
                    <input
                      type="number"
                      min="1"
                      max="180"
                      value={item.minutes}
                      onChange={(e) => updateAgendaRow(item.id, 'minutes', e.target.value)}
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-900 focus:border-[#2563EB] focus:outline-none"
                    />
                    <span className="text-[11px] text-slate-500 shrink-0">min</span>
                    <button
                      type="button"
                      onClick={() => removeAgendaRow(item.id)}
                      disabled={agenda.length === 1}
                      aria-label="Remove agenda item"
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Email Invite Tags */}
          <div className="space-y-2.5">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
              <Mail className="h-3.5 w-3.5 text-slate-400" />
              Email Invites (Press Enter or comma to add)
            </label>
            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white p-2.5 focus-within:border-[#2563EB] focus-within:ring-2 focus-within:ring-blue-500/15">
              {invites.map((email) => (
                <span
                  key={email}
                  className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-[#2563EB]"
                >
                  {email}
                  <button
                    type="button"
                    onClick={() => removeEmailTag(email)}
                    className="rounded-full p-0.5 hover:bg-blue-100"
                    aria-label={`Remove ${email}`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
              <input
                type="email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                onKeyDown={handleEmailKeyDown}
                onBlur={() => addEmailTag(emailInput)}
                placeholder="teammate@unifiedwork.in"
                className="min-w-[190px] flex-1 border-none px-1.5 py-1 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
            </div>

            {/* Quick suggestions */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-slate-400">Quick add:</span>
              {SUGGESTED_EMAILS.filter((e) => !invites.includes(e)).map((email) => (
                <button
                  key={email}
                  type="button"
                  onClick={() => addEmailTag(email)}
                  className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] text-slate-600 hover:border-blue-300 hover:bg-blue-50 hover:text-[#2563EB]"
                >
                  + {email}
                </button>
              ))}
            </div>
          </div>

          {/* Modal Footer */}
          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-5 py-2 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 hover:bg-blue-700"
            >
              <Sparkles className="h-4 w-4" />
              Create & Send Invites
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
