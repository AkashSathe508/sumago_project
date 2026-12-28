export function normalizeListResponse(res) {
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res)) return res;
  return [];
}

export function normalizeItemResponse(res) {
  if (res && typeof res === 'object' && 'data' in res) {
    return res.data ?? null;
  }
  return res ?? null;
}

export function normalizeMyWorkResponse(res) {
  return {
    timezone: res?.timezone || 'Asia/Kolkata',
    reference_date: res?.reference_date || null,
    week_end_date: res?.week_end_date || null,
    counts: {
      overdue: Number(res?.counts?.overdue || 0),
      due_today: Number(res?.counts?.due_today || 0),
      due_this_week: Number(res?.counts?.due_this_week || 0),
    },
    data: {
      overdue: Array.isArray(res?.data?.overdue) ? res.data.overdue : [],
      due_today: Array.isArray(res?.data?.due_today) ? res.data.due_today : [],
      due_this_week: Array.isArray(res?.data?.due_this_week)
        ? res.data.due_this_week
        : [],
    },
  };
}

export function normalizeNotificationsResponse(res) {
  const items = Array.isArray(res?.data) ? res.data : [];
  return {
    notifications: items,
    unreadCount: Number(res?.unread_count ?? items.filter((n) => !n.is_read).length),
    count: Number(res?.count ?? items.length),
  };
}
