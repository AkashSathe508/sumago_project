import React, { useState } from 'react';
import Sidebar from './common/Sidebar';
import Header from './common/Header';
import MeetingsModule from './meetings/MeetingsModule';
import {
  INITIAL_MEETINGS,
  INITIAL_NOTIFICATIONS,
  MEETING_STATUS,
} from './meetings/data/mockMeetings';
import { Video, ArrowRight } from 'lucide-react';

const MODULE_DESCRIPTIONS = {
  home: 'Home Dashboard — Overview across Field Work, Online Meetings, Helpdesk, and Spardha Pariksha.',
  'field-work': 'Field Work — Route tracking, school/district visit logs, and offline sync.',
  helpdesk: 'Helpdesk & Tasks — Ticket queues and tasks synced from Online Meetings MOMs.',
  spardha: 'Spardha Pariksha — Live test cohorts, bilingual mock exams, and mentor sessions.',
};

export default function App() {
  const [activeModule, setActiveModule] = useState('online-meetings');
  const [meetings, setMeetings] = useState(INITIAL_MEETINGS);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeView, setActiveView] = useState('dashboard');
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [activeMeetingId, setActiveMeetingId] = useState('mtg-101');
  const [syncedTasks, setSyncedTasks] = useState([]);

  const handleCreateMeeting = (newMeeting) => {
    setMeetings((prev) => [newMeeting, ...prev]);
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        title: `Scheduled: ${newMeeting.title} (${newMeeting.startTime})`,
        time: `${newMeeting.date} • ${newMeeting.invites.length} invites sent`,
        meetingId: newMeeting.id,
        type: 'reminder',
        unread: true,
      },
      ...prev,
    ]);
  };

  const handleToggleAgendaItem = (meetingId, agendaId) => {
    setMeetings((prev) =>
      prev.map((m) =>
        m.id === meetingId
          ? {
              ...m,
              agenda: m.agenda.map((a) =>
                a.id === agendaId ? { ...a, completed: !a.completed } : a
              ),
            }
          : m
      )
    );
  };

  const handleEndMeeting = (meetingId) => {
    setMeetings((prev) =>
      prev.map((m) =>
        m.id === meetingId ? { ...m, status: MEETING_STATUS.ENDED } : m
      )
    );
  };

  const handleSaveAndSendMom = (meetingId, momPayload) => {
    setMeetings((prev) =>
      prev.map((m) =>
        m.id === meetingId
          ? {
              ...m,
              status: MEETING_STATUS.MOM_SENT,
              mom: momPayload,
            }
          : m
      )
    );
    if (momPayload.actionItems?.length) {
      setSyncedTasks((prev) => [
        ...momPayload.actionItems.map((item) => ({
          ...item,
          sourceMeetingId: meetingId,
        })),
        ...prev,
      ]);
    }
  };

  const handleNotificationClick = (notif) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notif.id ? { ...n, unread: false } : n))
    );
    setActiveModule('online-meetings');
    setActiveMeetingId(notif.meetingId);
    if (notif.type === 'live') setActiveView('live');
    else if (notif.type === 'mom') setActiveView('mom');
    else setActiveView('dashboard');
  };

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      <Sidebar
        activeModule={activeModule}
        onSelectModule={setActiveModule}
        syncedTaskCount={syncedTasks.length}
      />

      <div className="pl-64 flex min-h-screen flex-col">
        <Header
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          notifications={notifications}
          onNotificationClick={handleNotificationClick}
          onMarkAllRead={handleMarkAllRead}
        />

        <main className="flex-1 p-6 max-w-7xl w-full mx-auto">
          {activeModule === 'online-meetings' ? (
            <MeetingsModule
              meetings={meetings}
              activeView={activeView}
              setActiveView={setActiveView}
              showScheduleModal={showScheduleModal}
              setShowScheduleModal={setShowScheduleModal}
              activeMeetingId={activeMeetingId}
              setActiveMeetingId={setActiveMeetingId}
              searchQuery={searchQuery}
              onCreateMeeting={handleCreateMeeting}
              onToggleAgendaItem={handleToggleAgendaItem}
              onEndMeeting={handleEndMeeting}
              onSaveAndSendMom={handleSaveAndSendMom}
            />
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-2xs space-y-4">
              <h1 className="text-xl font-bold text-slate-900">
                {MODULE_DESCRIPTIONS[activeModule]}
              </h1>

              {activeModule === 'helpdesk' && syncedTasks.length > 0 && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-2">
                  <p className="text-xs font-semibold text-emerald-800">
                    Recently Synced Tasks from Online Meetings MOMs ({syncedTasks.length})
                  </p>
                  <ul className="space-y-1.5 text-xs text-slate-700">
                    {syncedTasks.map((t) => (
                      <li key={t.id} className="flex items-center justify-between">
                        <span>• {t.task}</span>
                        <span className="text-slate-500">
                          {t.owner} (Due {t.dueDate})
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <button
                type="button"
                onClick={() => setActiveModule('online-meetings')}
                className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
              >
                <Video className="h-4 w-4" />
                Return to Online Meetings Module
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
