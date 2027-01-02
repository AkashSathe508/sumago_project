import { TICKET_STATUS_BUCKETS } from '../constants/helpdeskNavigation';

/**
 * Aggregates backend ticket status counts (6 statuses) into the 3 visual
 * dashboard buckets (`open`, `in_progress`, `resolved`) without dropping any status.
 */
export function aggregateTicketStatusBuckets(byStatus = {}) {
  const sumBucket = (keys) =>
    keys.reduce((total, key) => total + Number(byStatus[key] || 0), 0);

  const open = sumBucket(TICKET_STATUS_BUCKETS.open);
  const inProgress = sumBucket(TICKET_STATUS_BUCKETS.in_progress);
  const resolved = sumBucket(TICKET_STATUS_BUCKETS.resolved);

  return {
    open,
    inProgress,
    resolved,
    total: open + inProgress + resolved,
    breakdown: {
      open: Number(byStatus.open || 0),
      assigned: Number(byStatus.assigned || 0),
      in_progress: Number(byStatus.in_progress || 0),
      pending: Number(byStatus.pending || 0),
      resolved: Number(byStatus.resolved || 0),
      closed: Number(byStatus.closed || 0),
    },
  };
}
