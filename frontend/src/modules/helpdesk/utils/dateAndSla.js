/**
 * Date formatting and SLA helpers using Asia/Kolkata where date-only buckets apply.
 */

export function getTodayISTDateStr(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

export function formatDateShort(value) {
  if (!value) return '—';
  const str = String(value);
  // Preserve YYYY-MM-DD directly without local timezone shift
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
    const [y, m, d] = str.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(dt);
  }
  const dt = new Date(str);
  if (Number.isNaN(dt.getTime())) return str;
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(dt);
}

export function formatDateTime(value) {
  if (!value) return '—';
  const dt = new Date(value);
  if (Number.isNaN(dt.getTime())) return String(value);
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(dt);
}

export function formatRelativeTime(value) {
  if (!value) return '';
  const dt = new Date(value);
  if (Number.isNaN(dt.getTime())) return '';
  const diffSec = Math.floor((Date.now() - dt.getTime()) / 1000);
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatDateShort(value);
}

export function toDateInputValue(value) {
  if (!value) return '';
  const str = String(value);
  if (/^\d{4}-\d{2}-\d{2}/.test(str)) return str.slice(0, 10);
  return '';
}

export function getSlaStatusInfo(ticket, now = new Date()) {
  if (!ticket) return { state: 'none', label: 'No SLA', tone: 'neutral' };
  const status = String(ticket.status || '').toLowerCase();

  if (status === 'resolved' || status === 'closed') {
    return {
      state: status,
      label: status === 'resolved' ? 'Resolved' : 'Closed',
      tone: 'resolved',
    };
  }

  if (!ticket.due_at) {
    return { state: 'none', label: 'No SLA target', tone: 'neutral' };
  }

  const dueMs = Date.parse(ticket.due_at);
  if (Number.isNaN(dueMs)) {
    return { state: 'none', label: 'Invalid SLA', tone: 'neutral' };
  }

  const diffMs = dueMs - now.getTime();
  const isOverdue = Boolean(ticket.is_overdue) || diffMs < 0;

  if (isOverdue) {
    const absHours = Math.max(1, Math.round(Math.abs(diffMs) / 3600000));
    const overLabel =
      absHours >= 24
        ? `Overdue by ${Math.floor(absHours / 24)}d ${absHours % 24}h`
        : `Overdue by ${absHours}h`;
    return {
      state: 'overdue',
      label: overLabel,
      tone: 'danger',
    };
  }

  const remMinutes = Math.max(1, Math.round(diffMs / 60000));
  if (remMinutes < 60) {
    return {
      state: 'warning',
      label: `${remMinutes}m left`,
      tone: 'warning',
    };
  }

  const remHours = Math.floor(remMinutes / 60);
  if (remHours < 24) {
    return {
      state: remHours <= 2 ? 'warning' : 'on_track',
      label: `${remHours}h ${remMinutes % 60}m left`,
      tone: remHours <= 2 ? 'warning' : 'info',
    };
  }

  const remDays = Math.floor(remHours / 24);
  return {
    state: 'on_track',
    label: `${remDays}d ${remHours % 24}h left`,
    tone: 'info',
  };
}

export function getDeadlineStatus(dueDate, isDone = false, now = new Date()) {
  if (!dueDate) return { label: 'No deadline', tone: 'neutral', isOverdue: false };
  if (isDone) return { label: formatDateShort(dueDate), tone: 'resolved', isOverdue: false };

  const todayStr = getTodayISTDateStr(now);
  const dateOnly = toDateInputValue(dueDate);
  if (!dateOnly) return { label: formatDateShort(dueDate), tone: 'neutral', isOverdue: false };

  if (dateOnly < todayStr) {
    return { label: `Overdue (${formatDateShort(dateOnly)})`, tone: 'danger', isOverdue: true };
  }
  if (dateOnly === todayStr) {
    return { label: 'Due Today', tone: 'warning', isOverdue: false };
  }
  return { label: formatDateShort(dateOnly), tone: 'neutral', isOverdue: false };
}
