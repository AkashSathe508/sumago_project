import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArchiveRestore,
  ChevronRight,
  ListTodo,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { Button } from '../../../common/Button';
import { ConfirmDialog } from '../../../common/ConfirmDialog';
import { DataTable } from '../../../common/DataTable';
import { EmptyState } from '../../../common/EmptyState';
import { ErrorState } from '../../../common/ErrorState';
import { FilterBar } from '../../../common/FilterBar';
import { Input } from '../../../common/Input';
import { LoadingState } from '../../../common/LoadingState';
import { Pagination } from '../../../common/Pagination';
import { PriorityBadge } from '../../../common/PriorityBadge';
import { SearchInput } from '../../../common/SearchInput';
import { Select } from '../../../common/Select';
import { StatusBadge } from '../../../common/StatusBadge';
import { Tabs } from '../../../common/Tabs';
import { UserAvatar } from '../../../common/UserAvatar';
import { useAuth } from '../../../context/useAuth';
import { useToast } from '../../../context/useToast';
import { isModule3ManagerRole } from '../../../lib/rbac';
import { DeadlineIndicator } from '../components/DeadlineIndicator';
import { TaskFormModal } from '../components/TaskFormModal';
import {
  useDeleteTaskMutation,
  useProjectsQuery,
  useRestoreTaskMutation,
  useTasksQuery,
} from '../hooks/useHelpdeskQueries';
import { formatDateShort, getDeadlineStatus } from '../utils/dateAndSla';
import { canAccessTask, canManageTask } from '../utils/helpdeskPermissions';

const PAGE_SIZE = 10;
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const PRIORITY_WEIGHT = { urgent: 4, high: 3, medium: 2, low: 1 };

const SOURCE_LABELS = {
  manual: 'Manual',
  meeting: 'Meeting',
  field: 'Field Work',
};

export function TasksListPage() {
  const { profile } = useAuth();
  const { showToast } = useToast();
  const isManagerOrAdmin = isModule3ManagerRole(profile?.role);

  const { data: tasks = [], isLoading, error, refetch } = useTasksQuery();
  const { data: projects = [] } = useProjectsQuery();
  const deleteMutation = useDeleteTaskMutation();
  const restoreMutation = useRestoreTaskMutation();

  const [activeTab, setActiveTab] = useState('active');
  const [search, setSearch] = useState('');
  const [projectFilter, setProjectFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [assigneeFilter, setAssigneeFilter] = useState('all');
  const [deadlineFilter, setDeadlineFilter] = useState('all');
  const [sortBy, setSortBy] = useState('due_asc');
  const [page, setPage] = useState(1);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [restoreTaskId, setRestoreTaskId] = useState('');
  const [restoreError, setRestoreError] = useState('');

  const projectsById = useMemo(() => {
    const map = new Map();
    projects.forEach((p) => map.set(p.id, p));
    return map;
  }, [projects]);

  const assigneeOptions = useMemo(() => {
    const map = new Map();
    tasks.forEach((t) => {
      if (t.assigned_to && !map.has(t.assigned_to)) {
        map.set(t.assigned_to, {
          value: t.assigned_to,
          label: t.assigned_to_name || 'Assigned User',
        });
      }
    });
    return [
      { value: 'all', label: 'All Assignees' },
      { value: 'unassigned', label: 'Unassigned' },
      ...Array.from(map.values()),
    ];
  }, [tasks]);

  const projectOptions = useMemo(
    () => [
      { value: 'all', label: 'All Projects' },
      ...projects.map((p) => ({
        value: p.id,
        label: p.project_name || p.id,
      })),
    ],
    [projects]
  );

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = tasks.filter((task) => {
      if (projectFilter !== 'all' && task.project_id !== projectFilter) return false;
      if (statusFilter !== 'all' && task.status !== statusFilter) return false;
      if (priorityFilter !== 'all' && task.priority !== priorityFilter) return false;
      if (assigneeFilter === 'unassigned' && task.assigned_to) return false;
      if (
        assigneeFilter !== 'all' &&
        assigneeFilter !== 'unassigned' &&
        task.assigned_to !== assigneeFilter
      ) {
        return false;
      }

      if (deadlineFilter !== 'all') {
        const deadlineInfo = getDeadlineStatus(
          task.due_date,
          task.status === 'completed'
        );
        if (deadlineFilter === 'overdue' && !deadlineInfo.isOverdue) return false;
        if (deadlineFilter === 'due_today' && deadlineInfo.label !== 'Due Today') {
          return false;
        }
        if (
          deadlineFilter === 'upcoming' &&
          (!task.due_date ||
            deadlineInfo.isOverdue ||
            deadlineInfo.label === 'Due Today')
        ) {
          return false;
        }
        if (deadlineFilter === 'no_deadline' && task.due_date) return false;
      }

      if (q) {
        const hay = `${task.title || ''} ${task.description || ''} ${
          task.project_name || ''
        } ${task.assigned_to_name || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'due_asc') {
        return (a.due_date || '9999-12-31').localeCompare(
          b.due_date || '9999-12-31'
        );
      }
      if (sortBy === 'due_desc') {
        return (b.due_date || '0000-01-01').localeCompare(
          a.due_date || '0000-01-01'
        );
      }
      if (sortBy === 'priority_desc') {
        return (
          (PRIORITY_WEIGHT[b.priority] || 0) - (PRIORITY_WEIGHT[a.priority] || 0)
        );
      }
      return Date.parse(b.created_at || 0) - Date.parse(a.created_at || 0);
    });
  }, [
    tasks,
    search,
    projectFilter,
    statusFilter,
    priorityFilter,
    assigneeFilter,
    deadlineFilter,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredTasks.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedTasks = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredTasks.slice(start, start + PAGE_SIZE);
  }, [filteredTasks, safePage]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      showToast({
        variant: 'success',
        title: 'Task moved to trash',
        description: `"${deleteTarget.title}" was soft-deleted.`,
      });
      setDeleteTarget(null);
    } catch (err) {
      showToast({
        variant: 'error',
        title: 'Delete failed',
        description: err?.message || 'Unable to delete task.',
      });
    }
  };

  const handleRestoreById = async (event) => {
    event.preventDefault();
    setRestoreError('');
    const trimmed = restoreTaskId.trim();
    if (!UUID_REGEX.test(trimmed)) {
      setRestoreError('Enter a valid task UUID to restore.');
      return;
    }

    try {
      await restoreMutation.mutateAsync(trimmed);
      showToast({
        variant: 'success',
        title: 'Task restored',
        description: 'Task has been restored to active tasks.',
      });
      setRestoreTaskId('');
      setActiveTab('active');
    } catch (err) {
      setRestoreError(err?.message || 'Unable to restore task.');
    }
  };

  const resetFilters = () => {
    setSearch('');
    setProjectFilter('all');
    setStatusFilter('all');
    setPriorityFilter('all');
    setAssigneeFilter('all');
    setDeadlineFilter('all');
    setPage(1);
  };

  if (isLoading) {
    return <LoadingState message="Loading tasks..." rows={6} />;
  }

  if (error) {
    return (
      <ErrorState
        title="Unable to load tasks"
        message={error.message || 'Failed to retrieve tasks.'}
        onRetry={refetch}
      />
    );
  }

  const columns = [
    {
      key: 'title',
      header: 'Task',
      render: (row) => (
        <div className="max-w-[240px]">
          <Link
            to={`/helpdesk/tasks/${row.id}`}
            className="block truncate font-medium text-[#17212B] hover:text-[#3E7CA3]"
          >
            {row.title}
          </Link>
          <span className="text-[11px] text-[#64748B]">
            {SOURCE_LABELS[row.source] || row.source || 'Manual'}
          </span>
        </div>
      ),
    },
    {
      key: 'project_name',
      header: 'Project',
      render: (row) =>
        row.project_id ? (
          <Link
            to={`/helpdesk/projects/${row.project_id}`}
            className="text-xs font-medium text-[#3E7CA3] hover:underline"
          >
            {row.project_name || 'Project'}
          </Link>
        ) : (
          <span className="text-xs text-[#64748B]">Standalone</span>
        ),
    },
    {
      key: 'assigned_to_name',
      header: 'Assignee',
      render: (row) =>
        row.assigned_to_name ? (
          <div className="flex items-center gap-2">
            <UserAvatar name={row.assigned_to_name} size="sm" />
            <span className="whitespace-nowrap text-xs text-[#17212B]">
              {row.assigned_to_name}
            </span>
          </div>
        ) : (
          <span className="text-xs text-[#94A3B8]">Unassigned</span>
        ),
    },
    {
      key: 'priority',
      header: 'Priority',
      render: (row) => <PriorityBadge priority={row.priority} />,
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'start_date',
      header: 'Start',
      render: (row) => (
        <span className="whitespace-nowrap text-xs text-[#64748B]">
          {formatDateShort(row.start_date)}
        </span>
      ),
    },
    {
      key: 'due_date',
      header: 'Deadline',
      render: (row) => (
        <DeadlineIndicator
          dueDate={row.due_date}
          isDone={row.status === 'completed'}
        />
      ),
    },
    {
      key: 'estimated_hours',
      header: 'Est.',
      render: (row) => (
        <span className="whitespace-nowrap text-xs text-[#64748B]">
          {row.estimated_hours !== null && row.estimated_hours !== undefined
            ? `${row.estimated_hours}h`
            : '—'}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => {
        const project = row.project_id ? projectsById.get(row.project_id) : null;
        const isMember = Boolean(profile?.role === 'employee' && project);
        const canEdit = canAccessTask(profile, row, { project, isMember });
        const canDelete = canManageTask(profile, row, project);

        return (
          <div className="flex items-center gap-1.5">
            <Link
              to={`/helpdesk/tasks/${row.id}`}
              className="inline-flex items-center gap-0.5 text-xs font-medium text-[#599BC9] hover:text-[#3E7CA3]"
            >
              <span>View</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </Link>
            {canEdit && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                aria-label={`Edit ${row.title}`}
                onClick={() => setEditingTask(row)}
              >
                <Pencil className="h-3.5 w-3.5" />
              </Button>
            )}
            {canDelete && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                aria-label={`Delete ${row.title}`}
                onClick={() => setDeleteTarget(row)}
                className="text-[#C44B4B] hover:bg-[#FBEAEA] hover:text-[#C44B4B]"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  const tabs = [
    { id: 'active', label: `Active Tasks (${filteredTasks.length})` },
    ...(isManagerOrAdmin
      ? [{ id: 'deleted', label: 'Deleted Tasks & Restoration' }]
      : []),
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-xl border border-[#E2E5E9] bg-white px-5 py-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)] sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-lg font-semibold text-[#17212B]">Tasks</h1>
          <p className="text-xs text-[#64748B]">
            Track deliverables, assignees, priorities, deadlines, and subtasks across authorized projects.
          </p>
        </div>

        <Button type="button" variant="primary" onClick={() => setIsCreateOpen(true)}>
          <Plus className="h-4 w-4" />
          <span>New Task</span>
        </Button>
      </div>

      <section className="rounded-xl border border-[#E2E5E9] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
        <div className="border-b border-[#E2E5E9] px-5 pt-3">
          <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />
        </div>

        {activeTab === 'active' ? (
          <>
            <div className="border-b border-[#E2E5E9] p-4">
              <FilterBar onReset={resetFilters}>
                <SearchInput
                  value={search}
                  onChange={(v) => {
                    setSearch(v);
                    setPage(1);
                  }}
                  placeholder="Search task title, project, assignee..."
                  className="min-w-[210px] flex-1"
                />
                <Select
                  id="tasks-project-filter"
                  aria-label="Filter by project"
                  value={projectFilter}
                  onChange={(e) => {
                    setProjectFilter(e.target.value);
                    setPage(1);
                  }}
                  options={projectOptions}
                  className="min-w-[150px]"
                />
                <Select
                  id="tasks-status-filter"
                  aria-label="Filter by status"
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setPage(1);
                  }}
                  options={[
                    { value: 'all', label: 'All Statuses' },
                    { value: 'todo', label: 'To Do' },
                    { value: 'in_progress', label: 'In Progress' },
                    { value: 'review', label: 'In Review' },
                    { value: 'completed', label: 'Completed' },
                    { value: 'blocked', label: 'Blocked' },
                  ]}
                  className="min-w-[135px]"
                />
                <Select
                  id="tasks-priority-filter"
                  aria-label="Filter by priority"
                  value={priorityFilter}
                  onChange={(e) => {
                    setPriorityFilter(e.target.value);
                    setPage(1);
                  }}
                  options={[
                    { value: 'all', label: 'All Priorities' },
                    { value: 'urgent', label: 'Urgent' },
                    { value: 'high', label: 'High' },
                    { value: 'medium', label: 'Medium' },
                    { value: 'low', label: 'Low' },
                  ]}
                  className="min-w-[130px]"
                />
                <Select
                  id="tasks-assignee-filter"
                  aria-label="Filter by assignee"
                  value={assigneeFilter}
                  onChange={(e) => {
                    setAssigneeFilter(e.target.value);
                    setPage(1);
                  }}
                  options={assigneeOptions}
                  className="min-w-[145px]"
                />
                <Select
                  id="tasks-deadline-filter"
                  aria-label="Filter by deadline"
                  value={deadlineFilter}
                  onChange={(e) => {
                    setDeadlineFilter(e.target.value);
                    setPage(1);
                  }}
                  options={[
                    { value: 'all', label: 'All Deadlines' },
                    { value: 'overdue', label: 'Overdue' },
                    { value: 'due_today', label: 'Due Today' },
                    { value: 'upcoming', label: 'Upcoming' },
                    { value: 'no_deadline', label: 'No Deadline' },
                  ]}
                  className="min-w-[135px]"
                />
                <Select
                  id="tasks-sort"
                  aria-label="Sort tasks"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  options={[
                    { value: 'due_asc', label: 'Deadline (Earliest)' },
                    { value: 'due_desc', label: 'Deadline (Latest)' },
                    { value: 'priority_desc', label: 'Highest Priority' },
                    { value: 'created_desc', label: 'Newest First' },
                  ]}
                  className="min-w-[150px]"
                />
              </FilterBar>
            </div>

            {filteredTasks.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  icon={ListTodo}
                  title="No matching tasks"
                  description="Adjust your search or filters, or create a new task."
                  action={
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      onClick={() => setIsCreateOpen(true)}
                    >
                      New Task
                    </Button>
                  }
                />
              </div>
            ) : (
              <>
                <DataTable
                  columns={columns}
                  data={paginatedTasks}
                  rowKey="id"
                />
                <Pagination
                  currentPage={safePage}
                  totalItems={filteredTasks.length}
                  pageSize={PAGE_SIZE}
                  onPageChange={setPage}
                />
              </>
            )}
          </>
        ) : (
          <div className="space-y-4 p-5">
            <div className="rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-4 text-xs text-[#92400E]">
              <p className="font-semibold">
                Deleted task listing awaits backend endpoint
              </p>
              <p className="mt-1">
                The backend supports soft-deleting tasks (
                <code>DELETE /api/helpdesk/tasks/:id</code>) and restoring them
                via <code>PATCH /api/helpdesk/tasks/:id/restore</code>, but{' '}
                <code>GET /api/helpdesk/tasks</code> excludes soft-deleted
                records (<code>is_deleted = FALSE</code>) and no dedicated
                trash listing endpoint is available yet.
              </p>
            </div>

            <form
              onSubmit={handleRestoreById}
              className="rounded-xl border border-[#E2E5E9] bg-[#F8FAFC] p-4"
            >
              <div className="flex items-center gap-2">
                <ArchiveRestore className="h-4 w-4 text-[#599BC9]" />
                <h2 className="text-sm font-semibold text-[#17212B]">
                  Restore Soft-Deleted Task by ID
                </h2>
              </div>
              <p className="mt-1 text-xs text-[#64748B]">
                Admins and owning managers can restore a soft-deleted task if they have its Task UUID.
              </p>

              <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-start">
                <div className="flex-1">
                  <Input
                    id="restore-task-id"
                    aria-label="Soft-deleted Task ID"
                    placeholder="Enter Task UUID (e.g. 550e8400-e29b-41d4-a716-446655440000)"
                    value={restoreTaskId}
                    onChange={(e) => setRestoreTaskId(e.target.value)}
                    error={restoreError}
                  />
                </div>
                <Button
                  type="submit"
                  variant="primary"
                  disabled={restoreMutation.isPending}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>
                    {restoreMutation.isPending ? 'Restoring...' : 'Restore Task'}
                  </span>
                </Button>
              </div>
            </form>
          </div>
        )}
      </section>

      <TaskFormModal
        isOpen={isCreateOpen || Boolean(editingTask)}
        onClose={() => {
          setIsCreateOpen(false);
          setEditingTask(null);
        }}
        task={editingTask}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Task"
        message={`Soft-delete "${deleteTarget?.title || 'this task'}"? Admins and owning managers can restore soft-deleted tasks later.`}
        confirmLabel="Delete Task"
        variant="danger"
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}
