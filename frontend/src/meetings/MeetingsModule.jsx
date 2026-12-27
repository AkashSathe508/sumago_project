import React from 'react';
import {
  LayoutGrid,
  Calendar,
  PlusCircle,
  Radio,
  FileText,
} from 'lucide-react';
import MeetingsDashboard from './MeetingsDashboard';
import ScheduleMeetingModal from './ScheduleMeetingModal';
import MeetingCalendarView from './MeetingCalendarView';
import LiveMeetingRoom from './LiveMeetingRoom';
import MomEditor from './MomEditor';
import { MEETING_STATUS } from './data/mockMeetings';

const VIEW_TABS = [
  { id: 'dashboard', label: 'Meetings Dashboard', icon: LayoutGrid },
  { id: 'calendar', label: 'Calendar View', icon: Calendar },
  { id: 'live', label: 'Live Room', icon: Radio },
  { id: 'mom', label: 'MOM Editor', icon: FileText },
];

export default function MeetingsModule({
  meetings,
  activeView,
  setActiveView,
  showScheduleModal,
  setShowScheduleModal,
  activeMeetingId,
  setActiveMeetingId,
  searchQuery,
  onCreateMeeting,
  onToggleAgendaItem,
  onEndMeeting,
  onSaveAndSendMom,
}) {
  const activeLiveMeeting =
    meetings.find((m) => m.id === activeMeetingId) ||
    meetings.find((m) => m.status === MEETING_STATUS.LIVE) ||
    meetings[0];

  const handleJoinLive = (meetingId) => {
    setActiveMeetingId(meetingId);
    setActiveView('live');
  };

  const handleOpenMom = (meetingId) => {
    setActiveMeetingId(meetingId);
    setActiveView('mom');
  };

  return (
    <div className="space-y-6">
      {/* Sub-navigation bar for quick jumping across all 5 views */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-2.5 shadow-2xs">
        <div className="flex flex-wrap items-center gap-1.5">
          {VIEW_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeView === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveView(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all ${
                  active
                    ? 'bg-[#2563EB] text-white shadow-2xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setShowScheduleModal(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-50 px-3.5 py-2 text-xs font-semibold text-[#2563EB] hover:bg-blue-100 transition-colors"
        >
          <PlusCircle className="h-3.5 w-3.5" />
          Quick Schedule
        </button>
      </div>

      {/* Active View */}
      {activeView === 'dashboard' && (
        <MeetingsDashboard
          meetings={meetings}
          searchQuery={searchQuery}
          onOpenSchedule={() => setShowScheduleModal(true)}
          onJoinLive={handleJoinLive}
          onOpenMom={handleOpenMom}
          onOpenCalendar={() => setActiveView('calendar')}
        />
      )}

      {activeView === 'calendar' && (
        <MeetingCalendarView
          meetings={meetings}
          onOpenSchedule={() => setShowScheduleModal(true)}
          onJoinLive={handleJoinLive}
          onOpenMom={handleOpenMom}
        />
      )}

      {activeView === 'live' && (
        <LiveMeetingRoom
          meeting={activeLiveMeeting}
          onToggleAgendaItem={onToggleAgendaItem}
          onEndMeeting={(id) => {
            onEndMeeting(id);
            setActiveMeetingId(id);
            setActiveView('mom');
          }}
          onBackToDashboard={() => setActiveView('dashboard')}
        />
      )}

      {activeView === 'mom' && (
        <MomEditor
          meetings={meetings}
          selectedMeetingId={activeMeetingId}
          onSelectMeeting={(id) => setActiveMeetingId(id)}
          onSaveAndSendMom={onSaveAndSendMom}
          onBackToDashboard={() => setActiveView('dashboard')}
        />
      )}

      {/* Schedule Meeting Modal */}
      {showScheduleModal && (
        <ScheduleMeetingModal
          onClose={() => setShowScheduleModal(false)}
          onCreateMeeting={(newMeeting) => {
            onCreateMeeting(newMeeting);
            setShowScheduleModal(false);
          }}
        />
      )}
    </div>
  );
}
