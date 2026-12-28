import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  MessageSquare,
  Paperclip,
  UserCheck,
} from 'lucide-react';
import { Button } from '../../../common/Button';
import { ErrorState } from '../../../common/ErrorState';
import { LoadingState } from '../../../common/LoadingState';
import { PriorityBadge } from '../../../common/PriorityBadge';
import { Select } from '../../../common/Select';
import { StatusBadge } from '../../../common/StatusBadge';
import { UserAvatar } from '../../../common/UserAvatar';
import { useAuth } from '../../../context/useAuth';
import { useToast } from '../../../context/useToast';
import { ActivityTimeline } from '../components/ActivityTimeline';
import { SLAIndicator } from '../components/SLAIndicator';
import {
  useAssignTicketMutation,
  useProjectDetailQuery,
  useProjectMembersQuery,
  useTicketDetailQuery,
  useTicketHistoryQuery,
  useUpdateTicketPriorityMutation,
  useUpdateTicketStatusMutation,
} from '../hooks/useHelpdeskQueries';
import { formatDateTime } from '../utils/dateAndSla';
import {
  canAssignTicket,
  canUpdateTicketPriority,
  getTicketTransitionPermissions,
} from '../utils/helpdeskPermissions';

export function TicketDetailPage() {
  const { id: ticketId } = useParams();
  const navigate = useNavigate();
  const { profile } = useAuth();
  const { showToast } = useToast();

  const ticketQuery = useTicketDetailQuery(ticketId);
  const historyQuery = useTicketHistoryQuery(ticketId, {
    enabled: Boolean(ticketQuery.data),
  });

  const ticket = ticketQuery.data;
  const projectQuery = useProjectDetailQuery(ticket?.project_id, {
    enabled: Boolean(ticket?.project_id),
  });
  const membersQuery = useProjectMembersQuery(ticket?.project_id, {
    enabled: Boolean(
      ticket?.project_id &&
        (profile?.role === 'admin' || profile?.role === 'manager')
    ),
  });

  const assignMutation = useAssignTicketMutation(ticketId);
  const statusMutation = useUpdateTicketStatusMutation(ticketId);
  const priorityMutation = useUpdateTicketPriorityMutation(ticketId);

  const [selectedAssignee, setSelectedAssignee] = useState('');
  const [selectedPriority, setSelectedPriority] = useState('');

  const project = projectQuery.data || null;

  const assigneeOptions = useMemo(() => {
    if (!ticket?.project_id) return [];
    const members = membersQuery.data || [];
    const opts = members.map((m) => ({
      value: m.user_id,
      label: `${m.full_name} (employee)`,
    }));

    if (
      project?.manager_id &&
      !opts.some((o) => o.value === project.manager_id)
    ) {
      opts.unshift({
        value: project.manager_id,
        label: `${ticket.project_name ? `${ticket.project_name} Manager` : 'Project Manager'} (manager)`,
      });
    }
    return opts;
  }, [ticket, membersQuery.data, project]);

  const availableTransitions = useMemo(() => {
    if (!ticket || !profile) return [];
    const perms = getTicketTransitionPermissions(profile, ticket, project);
    const current = ticket.status;
    const isAdmin = profile.role === 'admin';
    const isProjManager =
      profile.role === 'manager' &&
      Boolean(ticket.project_id && project?.manager_id === profile.id);
    const actions = [];

    if (current === 'open' && ticket.assigned_to && (isAdmin || isProjManager)) {
      actions.push({ status: 'assigned', label: 'Mark Assigned', variant: 'secondary' });
    }
    if (current === 'assigned' && perms.canStartOrPauseWork) {
      actions.push({ status: 'in_progress', label: 'Start Work', variant: 'primary' });
    }
    if (current === 'in_progress') {
      if (perms.canStartOrPauseWork) {
        actions.push({ status: 'pending', label: 'Mark Pending', variant: 'secondary' });
      }
      if (perms.canResolve) {
        actions.push({ status: 'resolved', label: 'Resolve Ticket', variant: 'accent' });
      }
    }
    if (current === 'pending' && perms.canStartOrPauseWork) {
      actions.push({ status: 'in_progress', label: 'Resume Work', variant: 'primary' });
    }
    if (current === 'resolved') {
      if (perms.canClose) {
        actions.push({ status: 'closed', label: 'Close Ticket', variant: 'primary' });
      }
      if (perms.canReopen) {
        actions.push({ status: 'open', label: 'Reopen Ticket', variant: 'secondary' });
      }
    }
    if (current === 'closed' && perms.canReopen) {
      actions.push({ status: 'open', label: 'Reopen Ticket', variant: 'secondary' });
    }
    return actions;
  }, [ticket, profile, project]);

  if (ticketQuery.isLoading) {
    return <LoadingState message="Loading ticket details..." rows={5} />;
  }

  if (ticketQuery.error) {
    return (
      <ErrorState
        title="Unable to load ticket"
        message={ticketQuery.error.message || 'Ticket could not be retrieved.'}
        onRetry={ticketQuery.refetch}
      />
    );
  }

  if (!ticket) {
    return (
      <ErrorState
        title="Ticket not found"
        message="This ticket does not exist or its project has been removed."
      />
    );
  }

  const allowAssign = canAssignTicket(profile, ticket, project);
  const allowPriority = canUpdateTicketPriority(profile, ticket, project);
  const effectivePriority = selectedPriority || ticket.priority;

  const handleAssignSubmit = async (event) => {
    event.preventDefault();
    if (!selectedAssignee) return;
    try {
      await assignMutation.mutateAsync(selectedAssignee);
      setSelectedAssignee('');
      showToast({
        variant: 'success',
        title: 'Ticket assigned',
        description: `${ticket.ticket_code} assignment updated.`,
      });
    } catch (error) {
      showToast({
        variant: 'error',
        title: 'Assignment failed',
        description: error.message,
      });
    }
  };

  const handleStatusTransition = async (nextStatus) => {
    try {
      await statusMutation.mutateAsync(nextStatus);
      showToast({
        variant: 'success',
        title: 'Status updated',
        description: `${ticket.ticket_code} moved to ${nextStatus.replaceAll('_', ' ')}.`,
      });
    } catch (error) {
      showToast({
        variant: 'error',
        title: 'Status update failed',
        description: error.message,
      });
    }
  };

  const handlePriorityUpdate = async (event) => {
    event.preventDefault();
    if (!effectivePriority || effectivePriority === ticket.priority) return;
    try {
      await priorityMutation.mutateAsync(effectivePriority);
      setSelectedPriority('');
      showToast({
        variant: 'success',
        title: 'Priority updated',
        description: `${ticket.ticket_code} priority set to ${effectivePriority}.`,
      });
    } catch (error) {
      showToast({
        variant: 'error',
        title: 'Priority update failed',
        description: error.message,
      });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => navigate('/helpdesk/tickets')}
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Tickets</span>
        </Button>

        <span className="text-[11px] text-[#64748B]">
          Ticket editing and deletion are not exposed by the Module 3 backend.
        </span>
      </div>

      {/* Main Summary Card */}
      <section className="rounded-[12px] border border-[#E2E5E9] bg-white p-5 shadow-[var(--shadow-card)]">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EEF1F4] pb-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-[#203F50] px-2.5 py-0.5 text-xs font-bold text-white">
                {ticket.ticket_code || ticket.id}
              </span>
              <PriorityBadge priority={ticket.priority} />
              <StatusBadge status={ticket.status} />
              <SLAIndicator ticket={ticket} />
            </div>
            <h2 className="text-xl font-bold text-[#17212B]">{ticket.title}</h2>
          </div>

          {availableTransitions.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              {availableTransitions.map((action) => (
                <Button
                  key={action.status}
                  variant={action.variant}
                  size="sm"
                  disabled={statusMutation.isPending}
                  onClick={() => handleStatusTransition(action.status)}
                >
                  {action.label}
                </Button>
              ))}
            </div>
          )}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-4">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                Description
              </h3>
              <p className="mt-1.5 whitespace-pre-wrap text-sm text-[#1E293B] leading-relaxed">
                {ticket.description}
              </p>
            </div>

            {/* Phase 4 Prep Sections */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 pt-2">
              <div className="rounded-[10px] border border-dashed border-[#D5DCE4] bg-[#F8F9FB] p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#17212B]">
                    <MessageSquare className="h-4 w-4 text-[#599BC9]" />
                    <span>Comments &amp; @Mentions</span>
                  </div>
                  <span className="rounded-full bg-[#E6EAF0] px-2 py-0.5 text-[10px] font-semibold text-[#475569]">
                    Phase 4
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] text-[#64748B]">
                  Ticket comments and accessible <code>@Full Name</code> mention
                  notifications will be wired in Phase 4.
                </p>
              </div>

              <div className="rounded-[10px] border border-dashed border-[#D5DCE4] bg-[#F8F9FB] p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#17212B]">
                    <Paperclip className="h-4 w-4 text-[#9872B4]" />
                    <span>Attachments &amp; Links</span>
                  </div>
                  <span className="rounded-full bg-[#E6EAF0] px-2 py-0.5 text-[10px] font-semibold text-[#475569]">
                    Phase 4
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] text-[#64748B]">
                  Signed file uploads and web links will be wired in Phase 4.
                </p>
              </div>
            </div>
          </div>

          {/* Metadata & SLA Details */}
          <dl className="space-y-3 rounded-[10px] border border-[#EEF1F4] bg-[#F8F9FB] p-4 text-xs">
            <div className="flex items-center justify-between gap-2">
              <dt className="text-[#64748B]">Category</dt>
              <dd className="font-semibold text-[#17212B]">
                {ticket.category || 'Uncategorized'}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-[#64748B]">Project</dt>
              <dd className="font-semibold text-[#17212B]">
                {ticket.project_id ? (
                  <Link
                    to={`/helpdesk/projects/${ticket.project_id}`}
                    className="text-[#3B82B0] hover:underline"
                  >
                    {ticket.project_name || 'View Project'}
                  </Link>
                ) : (
                  'General (No Project)'
                )}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-[#64748B]">Raised By</dt>
              <dd>
                <UserAvatar name={ticket.raised_by_name} fallbackLabel="—" />
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-[#64748B]">Assigned To</dt>
              <dd>
                <UserAvatar name={ticket.assigned_to_name} />
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-[#64748B]">Created</dt>
              <dd className="font-medium text-[#17212B]">
                {formatDateTime(ticket.created_at)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-[#64748B]">SLA Due At</dt>
              <dd className="text-right font-medium text-[#17212B]">
                {formatDateTime(ticket.due_at)}
                <span className="block text-[10px] text-[#64748B]">
                  {ticket.due_at_manual ? 'Manual override' : 'Auto priority SLA'}
                </span>
              </dd>
            </div>
            {ticket.resolved_at && (
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[#64748B]">Resolved At</dt>
                <dd className="font-medium text-[#3D8C4D]">
                  {formatDateTime(ticket.resolved_at)}
                </dd>
              </div>
            )}
          </dl>
        </div>
      </section>

      {/* Role-Gated Management Controls + Audit History */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {(allowAssign || allowPriority) && (
          <section className="lg:col-span-5 space-y-4 rounded-[12px] border border-[#E2E5E9] bg-white p-5 shadow-[var(--shadow-card)]">
            <h3 className="text-[15px] font-bold text-[#17212B]">
              Ticket Controls
            </h3>

            {allowAssign && (
              <form onSubmit={handleAssignSubmit} className="space-y-2.5">
                <Select
                  id="assign-ticket-select"
                  label="Assign Ticket"
                  value={selectedAssignee}
                  onChange={(e) => setSelectedAssignee(e.target.value)}
                  disabled={
                    assignMutation.isPending ||
                    !ticket.project_id ||
                    assigneeOptions.length === 0
                  }
                >
                  <option value="">
                    {!ticket.project_id
                      ? 'Projectless ticket — global user directory pending'
                      : assigneeOptions.length === 0
                        ? 'No eligible project members found'
                        : 'Select project member...'}
                  </option>
                  {assigneeOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </Select>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={!selectedAssignee || assignMutation.isPending}
                >
                  <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {assignMutation.isPending ? 'Assigning...' : 'Assign User'}
                  </span>
                </Button>
              </form>
            )}

            {allowPriority && (
              <form
                onSubmit={handlePriorityUpdate}
                className="space-y-2.5 border-t border-[#EEF1F4] pt-4"
              >
                <Select
                  id="update-ticket-priority"
                  label="Update Priority"
                  value={effectivePriority}
                  onChange={(e) => setSelectedPriority(e.target.value)}
                  disabled={priorityMutation.isPending}
                  options={[
                    { value: 'low', label: 'Low (72h SLA)' },
                    { value: 'medium', label: 'Medium (24h SLA)' },
                    { value: 'high', label: 'High (8h SLA)' },
                    { value: 'urgent', label: 'Urgent (4h SLA)' },
                  ]}
                />
                <p className="text-[11px] text-[#64748B]">
                  {ticket.due_at_manual
                    ? 'Manual due date is locked and will not recalculate.'
                    : 'Recalculates SLA due_at from ticket creation timestamp.'}
                </p>
                <Button
                  type="submit"
                  variant="secondary"
                  size="sm"
                  disabled={
                    priorityMutation.isPending ||
                    effectivePriority === ticket.priority
                  }
                >
                  {priorityMutation.isPending ? 'Updating...' : 'Save Priority'}
                </Button>
              </form>
            )}
          </section>
        )}

        <section
          className={`${
            allowAssign || allowPriority ? 'lg:col-span-7' : 'lg:col-span-12'
          } rounded-[12px] border border-[#E2E5E9] bg-white p-5 shadow-[var(--shadow-card)]`}
        >
          <h3 className="mb-4 text-[15px] font-bold text-[#17212B]">
            Status &amp; Assignment History
          </h3>
          {historyQuery.isLoading ? (
            <LoadingState message="Loading history..." rows={2} />
          ) : historyQuery.error ? (
            <ErrorState
              title="Unable to load ticket history"
              message={historyQuery.error.message}
              onRetry={historyQuery.refetch}
            />
          ) : (
            <ActivityTimeline items={historyQuery.data || []} type="ticket" />
          )}
        </section>
      </div>
    </div>
  );
}
