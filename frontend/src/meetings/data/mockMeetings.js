export const MEETING_STATUS = {
  SCHEDULED: 'Scheduled',
  LIVE: 'Live',
  ENDED: 'Ended',
  MOM_SENT: 'MOM Sent',
};

export const INITIAL_MEETINGS = [
  {
    id: 'mtg-101',
    title: 'Field Operations & Weekly Sprint Sync',
    date: '2026-12-06',
    startTime: '10:30',
    endTime: '11:30',
    host: 'Anuj',
    department: 'Field Work',
    status: MEETING_STATUS.LIVE,
    roomCode: 'sumago-field-sprint-101',
    invites: [
      'aarav.d@unifiedwork.in',
      'priya.k@unifiedwork.in',
      'rohan.m@unifiedwork.in',
      'sneha.p@unifiedwork.in',
    ],
    agenda: [
      { id: 'ag-1', topic: 'District Field Visit KPI Review', speaker: 'Aarav Deshmukh', minutes: 15, completed: true },
      { id: 'ag-2', topic: 'Offline Check-in App Sync Bugs', speaker: 'Rohan Kulkarni', minutes: 20, completed: false },
      { id: 'ag-3', topic: 'Next Week Route Allocation', speaker: 'Priya Joshi', minutes: 25, completed: false },
    ],
    mom: {
      attendees: ['Anuj K ', 'Pratham ', 'Rohan', 'Aarav', 'Priya'],
      decisions: '',
      actionItems: [],
    },
  },
  {
    id: 'mtg-102',
    title: 'Spardha Pariksha Q1 Mock Test Curriculum Review',
    date: '2026-12-06',
    startTime: '15:00',
    endTime: '16:00',
    host: 'Dr. Meera Kulkarni',
    department: 'Spardha Pariksha',
    status: MEETING_STATUS.SCHEDULED,
    roomCode: 'sumago-spardha-q1-102',
    invites: [
      'meera.k@unifiedwork.in',
      'vikram.s@unifiedwork.in',
      'ananya.r@unifiedwork.in',
    ],
    agenda: [
      { id: 'ag-4', topic: 'MPSC & UPSC Prelims Test Series Blueprint', speaker: 'Dr. Meera Kulkarni', minutes: 25, completed: false },
      { id: 'ag-5', topic: 'Bilingual Marathi-English Question Bank QA', speaker: 'Vikram Shinde', minutes: 20, completed: false },
      { id: 'ag-6', topic: 'Student Doubt-Solving Slot Schedule', speaker: 'Ananya Rao', minutes: 15, completed: false },
    ],
    mom: {
      attendees: ['Dr. Meera Kulkarni', 'Vikram Shinde', 'Ananya Rao'],
      decisions: '',
      actionItems: [],
    },
  },
  {
    id: 'mtg-103',
    title: 'Helpdesk SLA & Escalation Workflow Alignment',
    date: '2026-12-06',
    startTime: '09:00',
    endTime: '09:45',
    host: 'Sneha Patil',
    department: 'Helpdesk & Tasks',
    status: MEETING_STATUS.ENDED,
    roomCode: 'sumago-helpdesk-sla-103',
    invites: [
      'sneha.p@unifiedwork.in',
      'karthik.n@unifiedwork.in',
      'aarav.d@unifiedwork.in',
    ],
    agenda: [
      { id: 'ag-7', topic: 'P1 Ticket Response Threshold (15 min)', speaker: 'Sneha Patil', minutes: 20, completed: true },
      { id: 'ag-8', topic: 'Auto-routing Tasks from Meeting MOMs', speaker: 'Karthik Nair', minutes: 25, completed: true },
    ],
    mom: {
      attendees: ['Sneha Patil', 'Karthik Nair', 'Aarav Deshmukh'],
      decisions:
        '• Reduced P1 escalation SLA from 30 minutes to 15 minutes effective Monday.\n• Approved webhook integration between Online Meetings MOM action items and Helpdesk Task queue.',
      actionItems: [
        { id: 'ai-1', task: 'Configure P1 SLA breach alert rules in Helpdesk', owner: 'Karthik Nair', dueDate: '2026-12-09' },
        { id: 'ai-2', task: 'Publish updated escalation matrix to Field leads', owner: 'Sneha Patil', dueDate: '2026-12-10' },
      ],
    },
  },
  {
    id: 'mtg-104',
    title: 'Unified Platform Security & SSO Rollout',
    date: '2026-12-08',
    startTime: '11:00',
    endTime: '12:00',
    host: 'Rohan Kulkarni',
    department: 'Platform Engineering',
    status: MEETING_STATUS.SCHEDULED,
    roomCode: 'sumago-sso-rollout-104',
    invites: ['rohan.m@unifiedwork.in', 'karthik.n@unifiedwork.in', 'aarav.d@unifiedwork.in'],
    agenda: [
      { id: 'ag-9', topic: 'JWT Token Expiry & Refresh Strategy', speaker: 'Rohan Kulkarni', minutes: 30, completed: false },
      { id: 'ag-10', topic: 'Jitsi Moderator Role Mapping', speaker: 'Karthik Nair', minutes: 30, completed: false },
    ],
    mom: { attendees: ['Rohan Kulkarni', 'Karthik Nair'], decisions: '', actionItems: [] },
  },
  {
    id: 'mtg-105',
    title: 'Monthly District Coordinators Townhall',
    date: '2026-12-11',
    startTime: '16:30',
    endTime: '17:30',
    host: 'Aarav Deshmukh',
    department: 'Field Work',
    status: MEETING_STATUS.SCHEDULED,
    roomCode: 'sumago-townhall-dec-105',
    invites: ['aarav.d@unifiedwork.in', 'priya.k@unifiedwork.in', 'meera.k@unifiedwork.in'],
    agenda: [
      { id: 'ag-11', topic: 'Q4 Field Coverage Benchmarks', speaker: 'Aarav Deshmukh', minutes: 30, completed: false },
      { id: 'ag-12', topic: 'Open Q&A with Regional Mentors', speaker: 'Priya Joshi', minutes: 30, completed: false },
    ],
    mom: { attendees: ['Aarav Deshmukh', 'Priya Joshi', 'Dr. Meera Kulkarni'], decisions: '', actionItems: [] },
  },
  {
    id: 'mtg-106',
    title: 'Spardha Pariksha Mentors Onboarding',
    date: '2026-12-15',
    startTime: '14:00',
    endTime: '15:00',
    host: 'Dr. Meera Kulkarni',
    department: 'Spardha Pariksha',
    status: MEETING_STATUS.SCHEDULED,
    roomCode: 'sumago-mentors-106',
    invites: ['meera.k@unifiedwork.in', 'ananya.r@unifiedwork.in'],
    agenda: [
      { id: 'ag-13', topic: 'Live Doubt Session Best Practices', speaker: 'Dr. Meera Kulkarni', minutes: 35, completed: false },
      { id: 'ag-14', topic: 'Attendance & Recording Guidelines', speaker: 'Ananya Rao', minutes: 25, completed: false },
    ],
    mom: { attendees: ['Dr. Meera Kulkarni', 'Ananya Rao'], decisions: '', actionItems: [] },
  },
  {
    id: 'mtg-107',
    title: 'November Field Audit & Expense Closure',
    date: '2026-12-04',
    startTime: '11:30',
    endTime: '12:30',
    host: 'Priya Joshi',
    department: 'Field Work',
    status: MEETING_STATUS.MOM_SENT,
    roomCode: 'sumago-audit-107',
    invites: ['priya.k@unifiedwork.in', 'aarav.d@unifiedwork.in', 'sneha.p@unifiedwork.in'],
    agenda: [
      { id: 'ag-15', topic: 'Reimbursement Voucher Verification', speaker: 'Priya Joshi', minutes: 30, completed: true },
      { id: 'ag-16', topic: 'GPS Attendance Anomaly Sign-off', speaker: 'Aarav Deshmukh', minutes: 30, completed: true },
    ],
    mom: {
      attendees: ['Priya Joshi', 'Aarav Deshmukh', 'Sneha Patil'],
      decisions:
        '• Approved 98% of November field travel claims; 4 pending receipts flagged for re-upload.\n• Mandated geotagged photo proof for outstation school visits starting Dec 10.',
      actionItems: [
        { id: 'ai-3', task: 'Notify 4 field executives to re-upload toll receipts', owner: 'Priya Joshi', dueDate: '2026-12-07' },
        { id: 'ai-4', task: 'Enable mandatory geotag prompt in Field Work v2.4', owner: 'Rohan Kulkarni', dueDate: '2026-12-10' },
      ],
    },
  },
  {
    id: 'mtg-108',
    title: 'Design Critique: Unified Notification Center',
    date: '2026-12-02',
    startTime: '17:00',
    endTime: '17:45',
    host: 'Ananya Rao',
    department: 'Product Design',
    status: MEETING_STATUS.MOM_SENT,
    roomCode: 'sumago-design-108',
    invites: ['ananya.r@unifiedwork.in', 'karthik.n@unifiedwork.in'],
    agenda: [
      { id: 'ag-17', topic: 'Bell Dropdown Priority Grouping', speaker: 'Ananya Rao', minutes: 25, completed: true },
      { id: 'ag-18', topic: 'One-click Meeting Join from Reminders', speaker: 'Karthik Nair', minutes: 20, completed: true },
    ],
    mom: {
      attendees: ['Ananya Rao', 'Karthik Nair', 'Sneha Patil'],
      decisions:
        '• Finalized compact notification cards with direct "Join" CTAs for reminders within 15 minutes of start time.',
      actionItems: [
        { id: 'ai-5', task: 'Implement interactive notification bell dropdown', owner: 'Karthik Nair', dueDate: '2026-12-06' },
      ],
    },
  },
];

export const INITIAL_NOTIFICATIONS = [
  {
    id: 'notif-1',
    title: 'Live Now: Field Operations & Weekly Sprint Sync',
    time: 'Started 12 mins ago',
    meetingId: 'mtg-101',
    type: 'live',
    unread: true,
  },
  {
    id: 'notif-2',
    title: 'Upcoming at 3:00 PM: Spardha Pariksha Q1 Mock Test Review',
    time: 'In 3 hrs 50 mins',
    meetingId: 'mtg-102',
    type: 'reminder',
    unread: true,
  },
  {
    id: 'notif-3',
    title: 'MOM Pending: Helpdesk SLA & Escalation Alignment',
    time: 'Ended today at 9:45 AM',
    meetingId: 'mtg-103',
    type: 'mom',
    unread: false,
  },
];

export const AI_SUMMARY_SAMPLE = {
  decisions:
    '• Agreed to standardize weekly cross-module syncs every Tuesday at 10:30 AM with locked 45-minute agendas.\n• Approved automated task syncing from MOM Action Items directly into Helpdesk & Tasks with owner notifications.\n• Confirmed pilot rollout for Jitsi-embedded live rooms across Field Work and Spardha Pariksha cohorts starting next week.',
  actionItems: [
    { id: 'ai-gen-1', task: 'Share finalized Q1 sprint tracker with district coordinators', owner: 'Aarav Deshmukh', dueDate: '2026-12-10' },
    { id: 'ai-gen-2', task: 'Verify Jitsi iframe moderator permissions on staging', owner: 'Rohan Kulkarni', dueDate: '2026-12-11' },
    { id: 'ai-gen-3', task: 'Upload bilingual mock test schedule for mentors', owner: 'Dr. Meera Kulkarni', dueDate: '2026-12-12' },
  ],
};
