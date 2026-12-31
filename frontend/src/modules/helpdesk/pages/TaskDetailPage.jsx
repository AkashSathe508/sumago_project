import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Clock,
  Lock,
  MessageSquare,
  Pencil,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { Button } from '../../../common/Button';
import { ConfirmDialog } from '../../../common/ConfirmDialog';
import { EmptyState } from '../../../common/EmptyState';
import { ErrorState } from '../../../common/ErrorState';
import { LoadingState } from '../../../common/LoadingState';
import { PriorityBadge } from '../../../common/PriorityBadge';
import { Select } from '../../../common/Select';
import { StatusBadge } from '../../../common/StatusBadge';
import { UserAvatar } from '../../../common/UserAvatar';
import { useAuth } from '../../../context/useAuth';
import { useToast } from '../../../context/useToast';
import { isModule3ManagerRole } from '../../../lib/rbac';
import { ActivityTimeline } from '../components/ActivityTimeline';
import { AttachmentsSection } from '../components/AttachmentsSection';
import { DeadlineIndicator } from '../components/DeadlineIndicator';
import { SubtasksSection } from '../components/SubtasksSection';
import { TaskFormModal } from '../components/TaskFormModal';
import {
  useAssignTaskMutation,
  useDeleteTaskMutation,
  useProjectDetailQuery,
  useProjectMembersQuery,
  useProjectsQuery,
  useSubtasksQuery,
  useTaskDetailQuery,
  useTaskHistoryQuery,
  useTasksQuery,
  useUpdateTaskStatusMutation,
} from '../hooks/useHelpdeskQueries';
import { formatDateShort, formatDateTime } from '../utils/dateAndSla';
import {
  canAccessTask,
  canCompleteParentTask,
  canManageTask,
  canViewTask,
} from '../utils/helpdeskPermissions';

const ALL_STATUS_OPTIONS = [
  { value: 'todo', label: 'To Do' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'review', label: 'In Review' },
  { value: 'completed', label: 'Completed' },
  { value: 'blocked', label: 'Blocked' },
];

const SOURCE_LABELS = {
  manual: 'Manual',
  meeting: 'Meeting',
  field: 'Field Work',
};

export function TaskDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { profile } = useAuth();
  const { showToast } = useToast();
  const isManagerOrAdmin = isModule3ManagerRole(profile?.role);

  const {
    data: task,
    isLoading,
    error,
    refetch,
  } = useTaskDetailQuery(id);

  const { data: tasksList = [] } = useTasksQuery();
  const { data: projects = [] } = useProjectsQuery();
  const { data: projectDetail } = useProjectDetailQuery(task?.project_id, {
    enabled: Boolean(task?.project_id),
  });
  const { data: projectMembers = [] } = useProjectMembersQuery(task?.project_id, {
    enabled: Boolean(task?.project_id && isManagerOrAdmin),
  });

  // Enrich display names from GET /tasks & GET /projects because GET /tasks/:id returns raw columns + actual_hours
  const listMatch = useMemo(
    () => tasksList.find((t) => t.id === id) || null,
    [tasksList, id]
  );
  const project = useMemo(() => {
    if (!task?.project_id) return null;
    return (
      projects.find((p) => p.id === task.project_id) || projectDetail || null
    );
  }, [projects, projectDetail, task]);

  // For employees, GET /projects returns only projects they belong to
  const isMember = useMemo(() => {
    if (!task?.project_id) return false;
    if (profile?.role === 'employee') {
      return projects.some((p) => p.id === task.project_id);
    }
    return projectMembers.some((m) => m.user_id === profile?.id);
  }, [task, profile, projects, projectMembers]);

  const canAccess = canAccessTask(profile, task, { project, isMember });
  const canManage = canManageTask(profile, task, project);
  const canComplete = canCompleteParentTask(profile);

  const {
    data: subtasks = [],
    isLoading: subtasksLoading,
    error: subtasksError,
    refetch: refetchSubtasks,
  } = useSubtasksQuery(id, { enabled: Boolean(task) });

  const hasAssignedSubtask = useMemo(
    () => subtasks.some((s) => s.assigned_to === profile?.id),
    [subtasks, profile]
  );

  const canViewAttachments = canViewTask(profile, task, {
    project,
    isMember,
    hasAssignedSubtask,
  });

  // Subtask-only assignees receive 403 from GET /tasks/:id/history; avoid unnecessary failing requests
  const {
    data: history = [],
    isLoading: historyLoading,
    error: historyError,
    refetch: refetchHistory,
  } = useTaskHistoryQuery(id, { enabled: Boolean(task && canAccess) });

  const statusMutation = useUpdateTaskStatusMutation(id);
  const assignMutation = useAssignTaskMutation(id);
  const deleteMutation = useDeleteTaskMutation();

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedAssignee, setSelectedAssignee] = useState(null);

  const assigneeOptions = useMemo(() => {
    const map = new Map();
    if (project?.manager_id) {
      map.set(project.manager_id, {
        value: project.manager_id,
        label: project.manager_name
          ? `${project.manager_name} (Manager)`
          : 'Project Manager',
      });
    }
    projectMembers.forEach((m) => {
      if (m.user_id && !map.has(m.user_id)) {
        map.set(m.user_id, {
          value: m.user_id,
          label: m.full_name || m.email || m.user_id,
        });
      }
    });
    if (task?.assigned_to && !map.has(task.assigned_to)) {
      map.set(task.assigned_to, {
        value: task.assigned_to,
        label: listMatch?.assigned_to_name || task.assigned_to,
      });
    }
    return [{ value: '', label: 'Unassigned' }, ...Array.from(map.values())];
  }, [project, projectMembers, task, listMatch]);

  const resolvedAssigneeName = useMemo(() => {
    if (!task?.assigned_to) return 'Unassigned';
    if (listMatch?.assigned_to_name) return listMatch.assigned_to_name;
    const match = assigneeOptions.find((o) => o.value === task.assigned_to);
    return match?.label || task.assigned_to;
  }, [task, listMatch, assigneeOptions]);

  const resolvedProjectName =
    listMatch?.project_name || project?.project_name || 'Project';

  const handleStatusChange = async (newStatus) => {
    if (!newStatus || newStatus === task?.status) return;
    if (newStatus === 'completed' && !canComplete) return;
    try {
      await statusMutation.mutateAsync(newStatus);
      showToast({
        variant: 'success',
        title: 'Task status updated',
        description: `Task moved to ${newStatus.replaceAll('_', ' ')}.`,
      });
    } catch (err) {
      showToast({
        variant: 'error',
        title: 'Status update failed',
        description: err?.message || 'Unable to update task status.',
      });
    }
  };

  const handleAssignSubmit = async () => {
    const targetAssignee =
      selectedAssignee !== null ? selectedAssignee : task?.assigned_to || '';
    try {
      await assignMutation.mutateAsync(targetAssignee || null);
      setSelectedAssignee(null);
      showToast({
        variant: 'success',
        title: 'Task assignment updated',
        description: targetAssignee
          ? 'Assignee updated successfully.'
          : 'Task unassigned.',
      });
    } catch (err) {
      showToast({
        variant: 'error',
        title: 'Assignment failed',
        description: err?.message || 'Unable to update assignee.',
      });
    }
  };

  const handleConfirmDelete = async () => {
    try {
      await deleteMutation.mutateAsync(id);
      showToast({
        variant: 'success',
        title: 'Task deleted',
        description: `"${task?.title || 'Task'}" was moved to trash.`,
      });
      navigate('/helpdesk/tasks', { replace: true });
    } catch (err) {
      showToast({
        variant: 'error',
        title: 'Delete failed',
        description: err?.message || 'Unable to delete task.',
      });
    }
  };

  if (isLoading) {
    return <LoadingState message="Loading task details..." rows={6} />;
  }

  if (error) {
    return (
      <ErrorState
        title="Unable to load task"
        message={error.message || 'You may not have access to this task.'}
        onRetry={refetch}
      />
    );
  }

  if (!task) {
    return (
      <EmptyState
        title="Task not found"
        description="The requested task could not be found."
        action={
          <Link
            to="/helpdesk/tasks"
            className="text-xs font-medium text-[#599BC9] hover:underline"
          >
            Back to Tasks
          </Link>
        }
      />
    );
  }

  const currentAssigneeValue =
    selectedAssignee !== null ? selectedAssignee : task.assigned_to || '';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/helpdesk/tasks"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] hover:text-[#17212B]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Tasks</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          {canAccess && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setIsEditOpen(true)}
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>Edit Task</span>
            </Button>
          )}
          {canManage && (
            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={() => setIsDeleteOpen(true)}
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete Task</span>
            </Button>
          )}
        </div>
      </div>

      {/* Main Header & Description Card */}
      <section className="rounded-xl border border-[#E2E5E9] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2E5E9] pb-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <PriorityBadge priority={task.priority} />
              <StatusBadge status={task.status} />
              <DeadlineIndicator
                dueDate={task.due_date}
                isDone={task.status === 'completed'}
              />
              <span className="rounded-full bg-[#F1F5F9] px-2.5 py-0.5 text-xs font-medium text-[#475569]">
                Source: {SOURCE_LABELS[task.source] || task.source || 'Manual'}
              </span>
            </div>
            <h1 className="text-lg font-semibold text-[#17212B]">
              {task.title}
            </h1>
          </div>

          {canAccess && (
            <div className="flex flex-col items-start gap-1 sm:items-end">
              <label
                htmlFor="task-detail-status"
                className="text-[11px] font-medium uppercase tracking-wide text-[#64748B]"
              >
                Workflow Status
              </label>
              <select
                id="task-detail-status"
                value={task.status}
                disabled={statusMutation.isPending}
                onChange={(e) => handleStatusChange(e.target.value)}
                className="h-9 rounded-lg border border-[#E2E5E9] bg-white px-3 text-sm text-[#17212B] focus:border-[#599BC9] focus:outline-none focus:ring-2 focus:ring-[#619DBF]/20"
              >
                {ALL_STATUS_OPTIONS.map((opt) => {
                  const disabledOpt = opt.value === 'completed' && !canComplete;
                  return (
                    <option
                      key={opt.value}
                      value={opt.value}
                      disabled={disabledOpt}
                    >
                      {opt.label}
                      {disabledOpt ? ' (Manager/Admin only)' : ''}
                    </option>
                  );
                })}
              </select>
              {!canComplete && (
                <p className="text-[11px] text-[#64748B]">
                  Move to In Review when finished; managers mark parent tasks completed.
                </p>
              )}
            </div>
          )}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-4">
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">
                Description
              </h2>
              <p className="mt-1.5 whitespace-pre-wrap text-sm text-[#17212B]">
                {task.description || 'No description provided for this task.'}
              </p>
            </div>

            {!canAccess && (
              <div className="flex items-start gap-2 rounded-lg border border-[#E2E5E9] bg-[#F8FAFC] p-3 text-xs text-[#64748B]">
                <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#64748B]" />
                <span>
                  You have subtask-only access on this task. You can update the status of subtasks assigned to you below, while parent task editing and history remain restricted.
                </span>
              </div>
            )}
          </div>

          <dl className="space-y-3 rounded-xl border border-[#E2E5E9] bg-[#F8FAFC] p-4 text-xs">
            <div className="flex items-center justify-between gap-2">
              <dt className="text-[#64748B]">Project</dt>
              <dd className="font-medium text-[#17212B]">
                {task.project_id ? (
                  <Link
                    to={`/helpdesk/projects/${task.project_id}`}
                    className="text-[#3E7CA3] hover:underline"
                  >
                    {resolvedProjectName}
                  </Link>
                ) : (
                  'Standalone'
                )}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-2">
              <dt className="text-[#64748B]">Assignee</dt>
              <dd className="flex items-center gap-1.5 font-medium text-[#17212B]">
                {task.assigned_to ? (
                  <>
                    <UserAvatar name={resolvedAssigneeName} size="sm" />
                    <span>{resolvedAssigneeName}</span>
                  </>
                ) : (
                  <span className="text-[#94A3B8]">Unassigned</span>
                )}
              </dd>
            </div>

            {listMatch?.created_by_name && (
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[#64748B]">Created By</dt>
                <dd className="font-medium text-[#17212B]">
                  {listMatch.created_by_name}
                </dd>
              </div>
            )}

            <div className="flex items-center justify-between gap-2">
              <dt className="text-[#64748B]">Start Date</dt>
              <dd className="font-medium text-[#17212B]">
                {formatDateShort(task.start_date)}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-2">
              <dt className="text-[#64748B]">Deadline</dt>
              <dd className="font-medium text-[#17212B]">
                {formatDateShort(task.due_date)}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-2">
              <dt className="text-[#64748B]">Estimated Hours</dt>
              <dd className="font-medium text-[#17212B]">
                {task.estimated_hours !== null &&
                task.estimated_hours !== undefined
                  ? `${task.estimated_hours} hrs`
                  : '—'}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-2">
              <dt className="text-[#64748B]">Logged Hours</dt>
              <dd className="font-medium text-[#17212B]">
                {task.actual_hours !== null && task.actual_hours !== undefined
                  ? `${task.actual_hours} hrs`
                  : '0 hrs'}
              </dd>
            </div>

            {task.completed_at && (
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[#64748B]">Completed At</dt>
                <dd className="font-medium text-[#17212B]">
                  {formatDateTime(task.completed_at)}
                </dd>
              </div>
            )}

            {canManage && (
              <div className="border-t border-[#E2E5E9] pt-3">
                <label
                  htmlFor="task-assign-select"
                  className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide text-[#64748B]"
                >
                  Reassign Task
                </label>
                <div className="flex items-center gap-2">
                  <Select
                    id="task-assign-select"
                    value={currentAssigneeValue}
                    onChange={(e) => setSelectedAssignee(e.target.value)}
                    options={assigneeOptions}
                    className="flex-1"
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={
                      assignMutation.isPending ||
                      currentAssigneeValue === (task.assigned_to || '')
                    }
                    onClick={handleAssignSubmit}
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    <span>{assignMutation.isPending ? 'Saving...' : 'Assign'}</span>
                  </Button>
                </div>
              </div>
            )}
          </dl>
        </div>
      </section>

      {/* Subtasks Section (Milestone I) */}
      <SubtasksSection
        task={task}
        subtasks={subtasks}
        isLoading={subtasksLoading}
        error={subtasksError}
        onRetry={refetchSubtasks}
        project={project}
        isMember={isMember}
        projectMembers={projectMembers}
      />

      {/* Attachments & Web Links */}
      <AttachmentsSection
        entityType="task"
        entityId={task.id}
        canView={canViewAttachments}
        canContribute={canAccess}
      />

      {/* Status & Activity History */}
      <section className="rounded-xl border border-[#E2E5E9] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
        <h2 className="text-sm font-semibold text-[#17212B]">
          Status & Activity History
        </h2>
        <p className="mb-4 text-xs text-[#64748B]">
          Audit log of task status, assignment, and detail changes.
        </p>

        {!canAccess ? (
          <p className="text-xs text-[#64748B]">
            Parent task history is restricted to task assignees, project members, managers, and admins.
          </p>
        ) : historyLoading ? (
          <LoadingState message="Loading task history..." rows={3} />
        ) : historyError ? (
          <ErrorState
            title="Unable to load task history"
            message={historyError.message || 'Failed to load history.'}
            onRetry={refetchHistory}
          />
        ) : (
          <ActivityTimeline items={history} type="task" />
        )}
      </section>

      {/* Phase 4 Integration Placeholders */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-white p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#17212B]">
            <MessageSquare className="h-4 w-4 text-[#599BC9]" />
            <span>Comments & @Mentions</span>
          </div>
          <p className="mt-1.5 text-xs text-[#64748B]">
            Discussion threads and team @mentions for this task will be enabled in Phase 4.
          </p>
        </div>

        <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-white p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#17212B]">
            <Clock className="h-4 w-4 text-[#69BE78]" />
            <span>Time Tracking & Logs</span>
          </div>
          <p className="mt-1.5 text-xs text-[#64748B]">
            Live work timer and manual time-log entries ({task.actual_hours ?? 0}h recorded) will be connected in Phase 4.
          </p>
        </div>
      </div>

      <TaskFormModal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        task={task}
        assigneeNameHint={listMatch?.assigned_to_name || ''}
      />

      <ConfirmDialog
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Delete Task"
        message={`Soft-delete "${task.title}"? Admins and owning managers can restore soft-deleted tasks later.`}
        confirmLabel="Delete Task"
        variant="danger"
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}
