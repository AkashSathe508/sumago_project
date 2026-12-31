import { SIMULATED_DEV_ADMIN_PROFILE } from '../../../lib/devAuthBypass';
import {
  validateAttachmentFile,
  validateExternalLink,
} from '../utils/attachmentValidation';

const clone = (val) => JSON.parse(JSON.stringify(val));

function getTodayISTDate(offsetDays = 0) {
  const dt = new Date(Date.now() + offsetDays * 86400000);
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(dt);
}

const SLA_HOURS = { urgent: 4, high: 8, medium: 24, low: 72 };

const EMPLOYEES = [
  {
    user_id: '00000000-0000-4000-8000-000000000002',
    full_name: 'Akash Sathe',
    email: 'akash.sathe@local.invalid',
    role: 'manager',
    department: 'Engineering',
  },
  {
    user_id: '00000000-0000-4000-8000-000000000003',
    full_name: 'Shriya Kulkarni',
    email: 'shriya.k@local.invalid',
    role: 'employee',
    department: 'Product UI',
  },
  {
    user_id: '00000000-0000-4000-8000-000000000004',
    full_name: 'Rohit Wagh',
    email: 'rohit.wagh@local.invalid',
    role: 'employee',
    department: 'Field Operations',
  },
];

let ticketSeq = 1025;
let idSeq = 100;
const nextUuid = () => {
  idSeq += 1;
  return `99999999-9999-4999-8999-${String(idSeq).padStart(12, '0')}`;
};

const state = {
  projects: [
    {
      id: '11111111-1111-4111-8111-111111111111',
      project_name: 'Unified Platform Rollout',
      description: 'Core enterprise portal release integrating Modules 1–4.',
      manager_id: SIMULATED_DEV_ADMIN_PROFILE.id,
      manager_name: SIMULATED_DEV_ADMIN_PROFILE.full_name,
      status: 'active',
      start_date: getTodayISTDate(-14),
      end_date: getTodayISTDate(30),
      is_deleted: false,
      created_at: new Date(Date.now() - 14 * 86400000).toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: '22222222-2222-4222-8222-222222222222',
      project_name: 'Field Attendance Sync',
      description: 'Offline sync queue and retry monitoring for mobile clients.',
      manager_id: EMPLOYEES[0].user_id,
      manager_name: EMPLOYEES[0].full_name,
      status: 'active',
      start_date: getTodayISTDate(-7),
      end_date: getTodayISTDate(20),
      is_deleted: false,
      created_at: new Date(Date.now() - 7 * 86400000).toISOString(),
      updated_at: new Date().toISOString(),
    },
  ],
  projectMembers: {
    '11111111-1111-4111-8111-111111111111': [
      { ...EMPLOYEES[1], id: 'mem-1', added_at: new Date(Date.now() - 10 * 86400000).toISOString() },
      { ...EMPLOYEES[2], id: 'mem-2', added_at: new Date(Date.now() - 8 * 86400000).toISOString() },
    ],
    '22222222-2222-4222-8222-222222222222': [
      { ...EMPLOYEES[1], id: 'mem-3', added_at: new Date(Date.now() - 6 * 86400000).toISOString() },
    ],
  },
  tickets: [
    {
      id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
      ticket_code: 'TKT-1024',
      title: 'Login session timeout on mobile portal',
      description: 'Users experience unexpected session expiry when switching apps.',
      category: 'Authentication',
      priority: 'high',
      status: 'open',
      raised_by: EMPLOYEES[1].user_id,
      raised_by_name: EMPLOYEES[1].full_name,
      assigned_to: SIMULATED_DEV_ADMIN_PROFILE.id,
      assigned_to_name: SIMULATED_DEV_ADMIN_PROFILE.full_name,
      project_id: '11111111-1111-4111-8111-111111111111',
      project_name: 'Unified Platform Rollout',
      due_at: new Date(Date.now() + 5 * 3600000).toISOString(),
      is_overdue: false,
      resolved_at: null,
      created_at: new Date(Date.now() - 3 * 3600000).toISOString(),
      updated_at: new Date(Date.now() - 3 * 3600000).toISOString(),
    },
    {
      id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
      ticket_code: 'TKT-1023',
      title: 'Field attendance webhook sync delay',
      description: 'Check-ins from remote routes take over 2 hours to synchronize.',
      category: 'Backend',
      priority: 'medium',
      status: 'in_progress',
      raised_by: EMPLOYEES[2].user_id,
      raised_by_name: EMPLOYEES[2].full_name,
      assigned_to: SIMULATED_DEV_ADMIN_PROFILE.id,
      assigned_to_name: SIMULATED_DEV_ADMIN_PROFILE.full_name,
      project_id: '22222222-2222-4222-8222-222222222222',
      project_name: 'Field Attendance Sync',
      due_at: new Date(Date.now() - 6 * 3600000).toISOString(),
      is_overdue: true,
      resolved_at: null,
      created_at: new Date(Date.now() - 30 * 3600000).toISOString(),
      updated_at: new Date(Date.now() - 2 * 3600000).toISOString(),
    },
    {
      id: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc',
      ticket_code: 'TKT-1022',
      title: 'Unable to upload weekly compliance PDF',
      description: 'Attachment upload fails silently above 5MB.',
      category: 'Storage',
      priority: 'low',
      status: 'resolved',
      raised_by: EMPLOYEES[1].user_id,
      raised_by_name: EMPLOYEES[1].full_name,
      assigned_to: EMPLOYEES[1].user_id,
      assigned_to_name: EMPLOYEES[1].full_name,
      project_id: '11111111-1111-4111-8111-111111111111',
      project_name: 'Unified Platform Rollout',
      due_at: new Date(Date.now() + 24 * 3600000).toISOString(),
      is_overdue: false,
      resolved_at: new Date(Date.now() - 12 * 3600000).toISOString(),
      created_at: new Date(Date.now() - 48 * 3600000).toISOString(),
      updated_at: new Date(Date.now() - 12 * 3600000).toISOString(),
    },
    {
      id: 'dddddddd-dddd-4ddd-8ddd-dddddddddddd',
      ticket_code: 'TKT-1021',
      title: 'Verify SMTP relay headers for notifications',
      description: 'Awaiting screenshot of bounce payload from IT ops.',
      category: 'Email',
      priority: 'urgent',
      status: 'pending',
      raised_by: SIMULATED_DEV_ADMIN_PROFILE.id,
      raised_by_name: SIMULATED_DEV_ADMIN_PROFILE.full_name,
      assigned_to: EMPLOYEES[0].user_id,
      assigned_to_name: EMPLOYEES[0].full_name,
      project_id: '11111111-1111-4111-8111-111111111111',
      project_name: 'Unified Platform Rollout',
      due_at: new Date(Date.now() + 2 * 3600000).toISOString(),
      is_overdue: false,
      resolved_at: null,
      created_at: new Date(Date.now() - 10 * 3600000).toISOString(),
      updated_at: new Date(Date.now() - 4 * 3600000).toISOString(),
    },
  ],
  ticketHistory: {
    'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb': [
      {
        id: 'th-1',
        ticket_id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
        old_status: 'open',
        new_status: 'assigned',
        changed_by_name: SIMULATED_DEV_ADMIN_PROFILE.full_name,
        remarks: 'Assigned during local dev preview initialization',
        created_at: new Date(Date.now() - 24 * 3600000).toISOString(),
      },
      {
        id: 'th-2',
        ticket_id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
        old_status: 'assigned',
        new_status: 'in_progress',
        changed_by_name: SIMULATED_DEV_ADMIN_PROFILE.full_name,
        remarks: 'Investigating sync worker logs',
        created_at: new Date(Date.now() - 12 * 3600000).toISOString(),
      },
    ],
  },
  tasks: [
    {
      id: 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee',
      project_id: '11111111-1111-4111-8111-111111111111',
      project_name: 'Unified Platform Rollout',
      manager_id: SIMULATED_DEV_ADMIN_PROFILE.id,
      title: 'Verify Module 3 dashboard and SLA indicators',
      description: 'Confirm KPI cards, status buckets, and ticket detail controls render accurately.',
      created_by: SIMULATED_DEV_ADMIN_PROFILE.id,
      created_by_name: SIMULATED_DEV_ADMIN_PROFILE.full_name,
      assigned_to: SIMULATED_DEV_ADMIN_PROFILE.id,
      assigned_to_name: SIMULATED_DEV_ADMIN_PROFILE.full_name,
      priority: 'high',
      status: 'in_progress',
      start_date: getTodayISTDate(-3),
      due_date: getTodayISTDate(0),
      estimated_hours: 6,
      actual_hours: 2.5,
      source: 'manual',
      completed_at: null,
      is_deleted: false,
      created_at: new Date(Date.now() - 3 * 86400000).toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: 'ffffffff-ffff-4fff-8fff-ffffffffffff',
      project_id: '22222222-2222-4222-8222-222222222222',
      project_name: 'Field Attendance Sync',
      manager_id: EMPLOYEES[0].user_id,
      title: 'Audit field check-in webhook retries',
      description: 'Review retry backoff thresholds discussed during sprint sync.',
      created_by: EMPLOYEES[0].user_id,
      created_by_name: EMPLOYEES[0].full_name,
      assigned_to: SIMULATED_DEV_ADMIN_PROFILE.id,
      assigned_to_name: SIMULATED_DEV_ADMIN_PROFILE.full_name,
      priority: 'medium',
      status: 'review',
      start_date: getTodayISTDate(-5),
      due_date: getTodayISTDate(2),
      estimated_hours: 4,
      actual_hours: 3,
      source: 'meeting',
      completed_at: null,
      is_deleted: false,
      created_at: new Date(Date.now() - 5 * 86400000).toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: '12121212-1212-4121-8121-121212121212',
      project_id: '11111111-1111-4111-8111-111111111111',
      project_name: 'Unified Platform Rollout',
      manager_id: SIMULATED_DEV_ADMIN_PROFILE.id,
      title: 'Finalize UI walkthrough checklist',
      description: 'Prepare acceptance steps before Phase 4 interactive features.',
      created_by: SIMULATED_DEV_ADMIN_PROFILE.id,
      created_by_name: SIMULATED_DEV_ADMIN_PROFILE.full_name,
      assigned_to: EMPLOYEES[1].user_id,
      assigned_to_name: EMPLOYEES[1].full_name,
      priority: 'low',
      status: 'completed',
      start_date: getTodayISTDate(-6),
      due_date: getTodayISTDate(-1),
      estimated_hours: 3,
      actual_hours: 3,
      source: 'field',
      completed_at: new Date(Date.now() - 86400000).toISOString(),
      is_deleted: false,
      created_at: new Date(Date.now() - 6 * 86400000).toISOString(),
      updated_at: new Date().toISOString(),
    },
  ],
  subtasks: [
    {
      id: 'sub-1001',
      task_id: 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee',
      title: 'Check My Work IST deadline grouping',
      description: 'Verify Overdue, Due Today, and Due This Week buckets.',
      assigned_to: SIMULATED_DEV_ADMIN_PROFILE.id,
      assigned_to_name: SIMULATED_DEV_ADMIN_PROFILE.full_name,
      status: 'completed',
      due_date: getTodayISTDate(-1),
      completed_at: new Date(Date.now() - 86400000).toISOString(),
      created_at: new Date(Date.now() - 2 * 86400000).toISOString(),
      updated_at: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id: 'sub-1002',
      task_id: 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee',
      title: 'Review Ticket Detail SLA indicator',
      description: 'Confirm overdue badge displays for breached due_at.',
      assigned_to: SIMULATED_DEV_ADMIN_PROFILE.id,
      assigned_to_name: SIMULATED_DEV_ADMIN_PROFILE.full_name,
      status: 'in_progress',
      due_date: getTodayISTDate(0),
      completed_at: null,
      created_at: new Date(Date.now() - 86400000).toISOString(),
      updated_at: new Date().toISOString(),
    },
  ],
  taskHistory: {
    'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee': [
      {
        id: 'takh-1',
        task_id: 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee',
        action: 'status_changed',
        old_value: 'todo',
        new_value: 'in_progress',
        changed_by_name: SIMULATED_DEV_ADMIN_PROFILE.full_name,
        remarks: 'Started local UI walkthrough',
        created_at: new Date(Date.now() - 36 * 3600000).toISOString(),
      },
    ],
  },
  notifications: [
    {
      id: 'notif-dev-1',
      user_id: SIMULATED_DEV_ADMIN_PROFILE.id,
      title: 'Ticket TKT-1023 SLA Overdue',
      message: 'Field attendance webhook sync delay requires immediate attention.',
      entity_type: 'ticket',
      entity_id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
      is_read: false,
      created_at: new Date(Date.now() - 30 * 60000).toISOString(),
    },
    {
      id: 'notif-dev-2',
      user_id: SIMULATED_DEV_ADMIN_PROFILE.id,
      title: 'Task due today',
      message: 'Verify Module 3 dashboard and SLA indicators is due today.',
      entity_type: 'task',
      entity_id: 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee',
      is_read: false,
      created_at: new Date(Date.now() - 2 * 3600000).toISOString(),
    },
  ],
  attachments: [
    {
      id: 'att-dev-1001',
      ticket_id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
      task_id: null,
      uploaded_by: EMPLOYEES[1].user_id,
      uploaded_by_name: EMPLOYEES[1].full_name,
      file_name: 'mobile-timeout-screenshot.png',
      file_path: 'mock/mobile-timeout-screenshot.png',
      file_type: 'image/png',
      file_size: 42180,
      attachment_type: 'file',
      link_url: null,
      created_at: new Date(Date.now() - 2 * 3600000).toISOString(),
    },
    {
      id: 'att-dev-1002',
      ticket_id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
      task_id: null,
      uploaded_by: SIMULATED_DEV_ADMIN_PROFILE.id,
      uploaded_by_name: SIMULATED_DEV_ADMIN_PROFILE.full_name,
      file_name: 'Auth Service Runbook',
      file_path: null,
      file_type: 'text/uri-list',
      file_size: null,
      attachment_type: 'link',
      link_url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Authentication',
      created_at: new Date(Date.now() - 90 * 60000).toISOString(),
    },
    {
      id: 'att-dev-1003',
      ticket_id: null,
      task_id: 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee',
      uploaded_by: SIMULATED_DEV_ADMIN_PROFILE.id,
      uploaded_by_name: SIMULATED_DEV_ADMIN_PROFILE.full_name,
      file_name: 'SLA-Verification-Checklist.pdf',
      file_path: 'mock/sla-verification-checklist.pdf',
      file_type: 'application/pdf',
      file_size: 184320,
      attachment_type: 'file',
      link_url: null,
      created_at: new Date(Date.now() - 4 * 3600000).toISOString(),
    },
    {
      id: 'att-dev-1004',
      ticket_id: null,
      task_id: 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee',
      uploaded_by: EMPLOYEES[1].user_id,
      uploaded_by_name: EMPLOYEES[1].full_name,
      file_name: 'Design Tokens Specification',
      file_path: null,
      file_type: 'text/uri-list',
      file_size: null,
      attachment_type: 'link',
      link_url: 'https://tailwindcss.com/docs',
      created_at: new Date(Date.now() - 3 * 3600000).toISOString(),
    },
  ],
};

const SEED_PNG_DATA_URL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAYAAADED76LAAAALElEQVQYV2N89+7dfwYkwMjIyIjMZ4Ky0RVgM+O/cePGjAwMDAx0VwF2BgAAN8kQ/8Q6N1QAAAAASUVORK5CYII=';
const SEED_PDF_DATA_URL =
  'data:application/pdf;base64,JVBERi0xLjQKMSAwIG9iago8PAovVHlwZSAvQ2F0YWxvZwo+PgplbmRvYmoKdHJhaWxlcgo8PAovUm9vdCAxIDAgUgo+PgolJUVPRgo=';

const mockLocalUrlByAttachmentId = new Map([
  ['att-dev-1001', SEED_PNG_DATA_URL],
  ['att-dev-1003', SEED_PDF_DATA_URL],
]);
const mockObjectUrlsByAttachmentId = new Map();

export function cleanupMockAttachmentObjectUrls() {
  if (typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
    for (const objectUrl of mockObjectUrlsByAttachmentId.values()) {
      URL.revokeObjectURL(objectUrl);
    }
  }
  mockObjectUrlsByAttachmentId.clear();
}

function revokeMockAttachmentObjectUrl(attachmentId) {
  const existing = mockObjectUrlsByAttachmentId.get(attachmentId);
  if (
    existing &&
    typeof URL !== 'undefined' &&
    typeof URL.revokeObjectURL === 'function'
  ) {
    URL.revokeObjectURL(existing);
  }
  mockObjectUrlsByAttachmentId.delete(attachmentId);
}

async function createMockLocalFileUrl(attachmentId, file) {
  revokeMockAttachmentObjectUrl(attachmentId);

  if (typeof FileReader !== 'undefined') {
    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Failed to read file'));
        reader.readAsDataURL(file);
      });
      if (dataUrl) {
        mockLocalUrlByAttachmentId.set(attachmentId, dataUrl);
        return dataUrl;
      }
    } catch {
      // Fallback to Object URL if FileReader is unavailable or fails
    }
  }

  if (typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
    const objectUrl = URL.createObjectURL(file);
    mockObjectUrlsByAttachmentId.set(attachmentId, objectUrl);
    mockLocalUrlByAttachmentId.set(attachmentId, objectUrl);
    return objectUrl;
  }

  return null;
}

function resolvePersonName(userId) {
  if (!userId) return null;
  if (userId === SIMULATED_DEV_ADMIN_PROFILE.id) {
    return SIMULATED_DEV_ADMIN_PROFILE.full_name;
  }
  return EMPLOYEES.find((e) => e.user_id === userId)?.full_name || 'Team Member';
}

function enrichProject(project) {
  const members = state.projectMembers[project.id] || [];
  const projectTasks = state.tasks.filter(
    (t) => !t.is_deleted && t.project_id === project.id
  );
  const completedCount = projectTasks.filter(
    (t) => t.status === 'completed'
  ).length;
  const progressPercent = projectTasks.length
    ? Math.round((completedCount / projectTasks.length) * 100)
    : 0;
  return {
    ...project,
    member_count: members.length,
    progress_percent: progressPercent,
  };
}

export const devMockTicketsService = {
  async listTickets() {
    return { data: clone(state.tickets) };
  },
  async getTicketById(id) {
    const item = state.tickets.find((t) => t.id === id);
    if (!item) throw new Error('Ticket not found');
    return { data: clone(item) };
  },
  async createTicket(payload) {
    const now = new Date();
    const priority = payload.priority || 'medium';
    const dueAt =
      payload.due_at ||
      new Date(now.getTime() + (SLA_HOURS[priority] || 24) * 3600000).toISOString();
    const proj = payload.project_id
      ? state.projects.find((p) => p.id === payload.project_id)
      : null;
    const assignedTo = payload.assigned_to || null;
    const newTicket = {
      id: nextUuid(),
      ticket_code: `TKT-${++ticketSeq}`,
      title: payload.title,
      description: payload.description || '',
      category: payload.category || null,
      priority,
      status: assignedTo ? 'assigned' : 'open',
      raised_by: SIMULATED_DEV_ADMIN_PROFILE.id,
      raised_by_name: SIMULATED_DEV_ADMIN_PROFILE.full_name,
      assigned_to: assignedTo,
      assigned_to_name: resolvePersonName(assignedTo),
      project_id: payload.project_id || null,
      project_name: proj?.project_name || null,
      due_at: dueAt,
      due_at_manual: Boolean(payload.due_at),
      is_overdue: Date.parse(dueAt) < now.getTime(),
      resolved_at: null,
      created_at: now.toISOString(),
      updated_at: now.toISOString(),
    };
    state.tickets.unshift(newTicket);
    return { data: clone(newTicket) };
  },
  async assignTicket(id, assigned_to) {
    const idx = state.tickets.findIndex((t) => t.id === id);
    if (idx === -1) throw new Error('Ticket not found');
    const current = state.tickets[idx];
    const nextStatus = current.status === 'open' && assigned_to ? 'assigned' : current.status;
    state.tickets[idx] = {
      ...current,
      assigned_to: assigned_to || null,
      assigned_to_name: resolvePersonName(assigned_to),
      status: nextStatus,
      updated_at: new Date().toISOString(),
    };
    state.ticketHistory[id] = [
      ...(state.ticketHistory[id] || []),
      {
        id: nextUuid(),
        ticket_id: id,
        old_status: current.status,
        new_status: nextStatus,
        old_assigned_to: current.assigned_to,
        new_assigned_to: assigned_to,
        changed_by_name: SIMULATED_DEV_ADMIN_PROFILE.full_name,
        remarks: `Assigned to ${resolvePersonName(assigned_to) || 'Unassigned'}`,
        created_at: new Date().toISOString(),
      },
    ];
    return { data: clone(state.tickets[idx]) };
  },
  async updateTicketStatus(id, status) {
    const idx = state.tickets.findIndex((t) => t.id === id);
    if (idx === -1) throw new Error('Ticket not found');
    const current = state.tickets[idx];
    state.tickets[idx] = {
      ...current,
      status,
      resolved_at: status === 'resolved' ? new Date().toISOString() : current.resolved_at,
      updated_at: new Date().toISOString(),
    };
    state.ticketHistory[id] = [
      ...(state.ticketHistory[id] || []),
      {
        id: nextUuid(),
        ticket_id: id,
        old_status: current.status,
        new_status: status,
        changed_by_name: SIMULATED_DEV_ADMIN_PROFILE.full_name,
        remarks: null,
        created_at: new Date().toISOString(),
      },
    ];
    return { data: clone(state.tickets[idx]) };
  },
  async updateTicketPriority(id, priority) {
    const idx = state.tickets.findIndex((t) => t.id === id);
    if (idx === -1) throw new Error('Ticket not found');
    state.tickets[idx] = {
      ...state.tickets[idx],
      priority,
      updated_at: new Date().toISOString(),
    };
    return { data: clone(state.tickets[idx]) };
  },
  async getTicketHistory(id) {
    return { data: clone(state.ticketHistory[id] || []) };
  },
};

export const devMockProjectsService = {
  async listProjects() {
    return {
      data: clone(state.projects.filter((p) => !p.is_deleted).map(enrichProject)),
    };
  },
  async getProjectById(id) {
    const project = state.projects.find((p) => p.id === id && !p.is_deleted);
    if (!project) throw new Error('Project not found');
    return { data: clone(enrichProject(project)) };
  },
  async createProject(payload) {
    const managerId = payload.manager_id || SIMULATED_DEV_ADMIN_PROFILE.id;
    const newProj = {
      id: nextUuid(),
      project_name: payload.project_name,
      description: payload.description || null,
      manager_id: managerId,
      manager_name: resolvePersonName(managerId),
      status: payload.status || 'active',
      start_date: payload.start_date || null,
      end_date: payload.end_date || null,
      is_deleted: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    state.projects.unshift(newProj);
    state.projectMembers[newProj.id] = [];
    return { data: clone(enrichProject(newProj)) };
  },
  async updateProject(id, payload) {
    const idx = state.projects.findIndex((p) => p.id === id && !p.is_deleted);
    if (idx === -1) throw new Error('Project not found');
    const managerId = payload.manager_id ?? state.projects[idx].manager_id;
    state.projects[idx] = {
      ...state.projects[idx],
      ...payload,
      manager_id: managerId,
      manager_name: resolvePersonName(managerId),
      updated_at: new Date().toISOString(),
    };
    return { data: clone(enrichProject(state.projects[idx])) };
  },
  async deleteProject(id) {
    const idx = state.projects.findIndex((p) => p.id === id);
    if (idx === -1) throw new Error('Project not found');
    state.projects[idx].is_deleted = true;
    return { data: { deleted: true } };
  },
  async getProjectMembers(id) {
    return { data: clone(state.projectMembers[id] || []) };
  },
  async addProjectMember(id, userId) {
    const person = EMPLOYEES.find((e) => e.user_id === userId) || {
      user_id: userId,
      full_name: 'Team Member',
      email: 'member@local.invalid',
      role: 'employee',
      department: 'Engineering',
    };
    const member = { ...person, id: nextUuid(), added_at: new Date().toISOString() };
    state.projectMembers[id] = [...(state.projectMembers[id] || []), member];
    return { data: clone(member) };
  },
  async removeProjectMember(id, userId) {
    state.projectMembers[id] = (state.projectMembers[id] || []).filter(
      (m) => m.user_id !== userId
    );
    return { data: { removed: true } };
  },
};

export const devMockTasksService = {
  async listTasks() {
    return { data: clone(state.tasks.filter((t) => !t.is_deleted)) };
  },
  async getTaskById(id) {
    const task = state.tasks.find((t) => t.id === id && !t.is_deleted);
    if (!task) throw new Error('Task not found');
    return { data: clone(task) };
  },
  async createTask(payload) {
    const proj = payload.project_id
      ? state.projects.find((p) => p.id === payload.project_id)
      : null;
    const assignedTo = payload.assigned_to || null;
    const newTask = {
      id: nextUuid(),
      project_id: payload.project_id || null,
      project_name: proj?.project_name || null,
      manager_id: proj?.manager_id || SIMULATED_DEV_ADMIN_PROFILE.id,
      title: payload.title,
      description: payload.description || null,
      created_by: SIMULATED_DEV_ADMIN_PROFILE.id,
      created_by_name: SIMULATED_DEV_ADMIN_PROFILE.full_name,
      assigned_to: assignedTo,
      assigned_to_name: resolvePersonName(assignedTo),
      priority: payload.priority || 'medium',
      status: payload.status || 'todo',
      start_date: payload.start_date || null,
      due_date: payload.due_date || null,
      estimated_hours: payload.estimated_hours ?? null,
      actual_hours: 0,
      source: payload.source || 'manual',
      completed_at: payload.status === 'completed' ? new Date().toISOString() : null,
      is_deleted: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    state.tasks.unshift(newTask);
    return { data: clone(newTask) };
  },
  async updateTask(id, payload) {
    const idx = state.tasks.findIndex((t) => t.id === id && !t.is_deleted);
    if (idx === -1) throw new Error('Task not found');
    const current = state.tasks[idx];
    const assignedTo =
      payload.assigned_to !== undefined ? payload.assigned_to : current.assigned_to;
    state.tasks[idx] = {
      ...current,
      ...payload,
      assigned_to: assignedTo,
      assigned_to_name: resolvePersonName(assignedTo),
      updated_at: new Date().toISOString(),
    };
    return { data: clone(state.tasks[idx]) };
  },
  async assignTask(id, assigned_to) {
    return devMockTasksService.updateTask(id, { assigned_to });
  },
  async updateTaskStatus(id, status) {
    const idx = state.tasks.findIndex((t) => t.id === id && !t.is_deleted);
    if (idx === -1) throw new Error('Task not found');
    const prev = state.tasks[idx].status;
    state.tasks[idx] = {
      ...state.tasks[idx],
      status,
      completed_at: status === 'completed' ? new Date().toISOString() : null,
      updated_at: new Date().toISOString(),
    };
    state.taskHistory[id] = [
      ...(state.taskHistory[id] || []),
      {
        id: nextUuid(),
        task_id: id,
        action: 'status_changed',
        old_value: prev,
        new_value: status,
        changed_by_name: SIMULATED_DEV_ADMIN_PROFILE.full_name,
        created_at: new Date().toISOString(),
      },
    ];
    return { data: clone(state.tasks[idx]) };
  },
  async deleteTask(id) {
    const idx = state.tasks.findIndex((t) => t.id === id);
    if (idx === -1) throw new Error('Task not found');
    state.tasks[idx].is_deleted = true;
    return { data: { deleted: true } };
  },
  async restoreTask(id) {
    const idx = state.tasks.findIndex((t) => t.id === id);
    if (idx === -1) throw new Error('Task not found');
    state.tasks[idx].is_deleted = false;
    return { data: clone(state.tasks[idx]) };
  },
  async getTaskHistory(id) {
    return { data: clone(state.taskHistory[id] || []) };
  },
};

export const devMockSubtasksService = {
  async listSubtasks(taskId) {
    return { data: clone(state.subtasks.filter((s) => s.task_id === taskId)) };
  },
  async createSubtask(taskId, payload) {
    const assignedTo = payload.assigned_to || null;
    const sub = {
      id: nextUuid(),
      task_id: taskId,
      title: payload.title,
      description: payload.description || null,
      assigned_to: assignedTo,
      assigned_to_name: resolvePersonName(assignedTo),
      status: payload.status || 'todo',
      due_date: payload.due_date || null,
      completed_at: payload.status === 'completed' ? new Date().toISOString() : null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    state.subtasks.push(sub);
    return { data: clone(sub) };
  },
  async updateSubtask(id, payload) {
    const idx = state.subtasks.findIndex((s) => s.id === id);
    if (idx === -1) throw new Error('Subtask not found');
    const assignedTo =
      payload.assigned_to !== undefined
        ? payload.assigned_to
        : state.subtasks[idx].assigned_to;
    state.subtasks[idx] = {
      ...state.subtasks[idx],
      ...payload,
      assigned_to: assignedTo,
      assigned_to_name: resolvePersonName(assignedTo),
      updated_at: new Date().toISOString(),
    };
    return { data: clone(state.subtasks[idx]) };
  },
  async deleteSubtask(id) {
    state.subtasks = state.subtasks.filter((s) => s.id !== id);
    return { data: { deleted: true } };
  },
};

export const devMockMyWorkService = {
  async getMyWork() {
    const todayStr = getTodayISTDate(0);
    const weekEndStr = getTodayISTDate(6);
    const overdue = [];
    const dueToday = [];
    const dueThisWeek = [];

    const classify = (item, dueDateStr) => {
      if (!dueDateStr) return;
      if (dueDateStr < todayStr) {
        overdue.push({ ...item, bucket: 'overdue' });
      } else if (dueDateStr === todayStr) {
        dueToday.push({ ...item, bucket: 'due_today' });
      } else if (dueDateStr <= weekEndStr) {
        dueThisWeek.push({ ...item, bucket: 'due_this_week' });
      }
    };

    state.tickets
      .filter(
        (t) =>
          t.assigned_to === SIMULATED_DEV_ADMIN_PROFILE.id &&
          !['resolved', 'closed'].includes(t.status)
      )
      .forEach((t) => {
        classify(
          {
            type: 'ticket',
            id: t.id,
            ticket_code: t.ticket_code,
            title: t.title,
            status: t.status,
            priority: t.priority,
            due_date: t.due_at,
            project_id: t.project_id,
            project_name: t.project_name,
          },
          t.due_at ? t.due_at.slice(0, 10) : null
        );
      });

    state.tasks
      .filter(
        (t) =>
          !t.is_deleted &&
          t.assigned_to === SIMULATED_DEV_ADMIN_PROFILE.id &&
          t.status !== 'completed'
      )
      .forEach((t) => {
        classify(
          {
            type: 'task',
            id: t.id,
            title: t.title,
            status: t.status,
            priority: t.priority,
            due_date: t.due_date,
            project_id: t.project_id,
            project_name: t.project_name,
          },
          t.due_date
        );
      });

    state.subtasks
      .filter(
        (s) =>
          s.assigned_to === SIMULATED_DEV_ADMIN_PROFILE.id &&
          s.status !== 'completed'
      )
      .forEach((s) => {
        const parent = state.tasks.find((t) => t.id === s.task_id);
        if (parent?.is_deleted) return;
        classify(
          {
            type: 'subtask',
            id: s.id,
            task_id: s.task_id,
            title: s.title,
            status: s.status,
            priority: parent?.priority || 'medium',
            due_date: s.due_date,
            project_id: parent?.project_id || null,
            project_name: parent?.project_name || null,
          },
          s.due_date
        );
      });

    return clone({
      success: true,
      timezone: 'Asia/Kolkata',
      reference_date: todayStr,
      week_end_date: weekEndStr,
      counts: {
        overdue: overdue.length,
        due_today: dueToday.length,
        due_this_week: dueThisWeek.length,
      },
      data: {
        overdue,
        due_today: dueToday,
        due_this_week: dueThisWeek,
      },
    });
  },
};

export const devMockNotificationsService = {
  async getNotifications() {
    const unread = state.notifications.filter((n) => !n.is_read).length;
    return {
      data: clone(state.notifications),
      unread_count: unread,
      count: state.notifications.length,
    };
  },
  async markAsRead(id) {
    state.notifications = state.notifications.map((n) =>
      n.id === id ? { ...n, is_read: true } : n
    );
    return { data: { is_read: true } };
  },
  async markAllAsRead() {
    let updated = 0;
    state.notifications = state.notifications.map((n) => {
      if (!n.is_read) {
        updated += 1;
        return { ...n, is_read: true };
      }
      return n;
    });
    return { data: { updated } };
  },
};

export const devMockAttachmentsService = {
  async listTicketAttachments(ticketId) {
    const exists = state.tickets.some((t) => t.id === ticketId);
    if (!exists) throw new Error('Ticket not found');
    const items = state.attachments
      .filter((a) => a.ticket_id === ticketId)
      .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
    return { success: true, count: items.length, data: clone(items) };
  },

  async listTaskAttachments(taskId) {
    const exists = state.tasks.some((t) => t.id === taskId && !t.is_deleted);
    if (!exists) throw new Error('Task not found');
    const items = state.attachments
      .filter((a) => a.task_id === taskId)
      .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
    return { success: true, count: items.length, data: clone(items) };
  },

  async uploadTicketAttachment(ticketId, formData) {
    const exists = state.tickets.some((t) => t.id === ticketId);
    if (!exists) throw new Error('Ticket not found');
    return uploadMockAttachment({ ticketId, formData });
  },

  async uploadTaskAttachment(taskId, formData) {
    const exists = state.tasks.some((t) => t.id === taskId && !t.is_deleted);
    if (!exists) throw new Error('Task not found');
    return uploadMockAttachment({ taskId, formData });
  },

  async addTicketLink(ticketId, payload) {
    const exists = state.tickets.some((t) => t.id === ticketId);
    if (!exists) throw new Error('Ticket not found');
    return addMockLink({ ticketId, payload });
  },

  async addTaskLink(taskId, payload) {
    const exists = state.tasks.some((t) => t.id === taskId && !t.is_deleted);
    if (!exists) throw new Error('Task not found');
    return addMockLink({ taskId, payload });
  },

  async getAttachmentDownloadUrl(attachmentId) {
    const attachment = state.attachments.find((a) => a.id === attachmentId);
    if (!attachment) {
      throw new Error('Attachment not found');
    }
    if (attachment.attachment_type === 'link' || !attachment.file_path) {
      throw new Error('Web links do not have downloadable storage files');
    }

    const signedUrl = mockLocalUrlByAttachmentId.get(attachmentId);
    if (!signedUrl) {
      throw new Error('Simulated file content is unavailable');
    }

    return {
      success: true,
      message: 'Download URL generated successfully',
      data: {
        signedUrl,
        expiresIn: 600,
      },
    };
  },
};

async function uploadMockAttachment({ ticketId = null, taskId = null, formData }) {
  if (!(formData instanceof FormData)) {
    throw new Error('Multipart form data is required');
  }
  const file = formData.get('file');
  if (!file) {
    throw new Error('File is required');
  }

  const validation = validateAttachmentFile(file);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  const id = nextUuid();
  const safeName = file.name || 'attachment';
  const dotIdx = safeName.lastIndexOf('.');
  const ext = dotIdx >= 0 ? safeName.slice(dotIdx).replace(/[^a-zA-Z0-9.]/g, '') : '';

  const row = {
    id,
    ticket_id: ticketId,
    task_id: taskId,
    uploaded_by: SIMULATED_DEV_ADMIN_PROFILE.id,
    uploaded_by_name: SIMULATED_DEV_ADMIN_PROFILE.full_name,
    file_name: safeName,
    file_path: `mock/${id}${ext}`,
    file_type: file.type,
    file_size: file.size,
    attachment_type: 'file',
    link_url: null,
    created_at: new Date().toISOString(),
  };

  await createMockLocalFileUrl(id, file);
  state.attachments.unshift(row);

  return {
    success: true,
    message: 'Attachment uploaded successfully',
    data: clone(row),
  };
}

function addMockLink({ ticketId = null, taskId = null, payload }) {
  const rawUrl = payload?.url ?? payload?.link_url;
  const validation = validateExternalLink(rawUrl);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  const title =
    typeof payload?.title === 'string' && payload.title.trim()
      ? payload.title.trim().slice(0, 255)
      : validation.url.slice(0, 255);

  const row = {
    id: nextUuid(),
    ticket_id: ticketId,
    task_id: taskId,
    uploaded_by: SIMULATED_DEV_ADMIN_PROFILE.id,
    uploaded_by_name: SIMULATED_DEV_ADMIN_PROFILE.full_name,
    file_name: title,
    file_path: null,
    file_type: 'text/uri-list',
    file_size: null,
    attachment_type: 'link',
    link_url: validation.url,
    created_at: new Date().toISOString(),
  };

  state.attachments.unshift(row);

  return {
    success: true,
    message: 'Web link added successfully',
    data: clone(row),
  };
}
