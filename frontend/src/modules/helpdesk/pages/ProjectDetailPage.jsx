import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Columns3,
  Info,
  Pencil,
  Trash2,
  UserMinus,
  UserPlus,
} from 'lucide-react';
import { Button } from '../../../common/Button';
import { ConfirmDialog } from '../../../common/ConfirmDialog';
import { DataTable } from '../../../common/DataTable';
import { ErrorState } from '../../../common/ErrorState';
import { LoadingState } from '../../../common/LoadingState';
import { PriorityBadge } from '../../../common/PriorityBadge';
import { ProgressBar } from '../../../common/ProgressBar';
import { StatusBadge } from '../../../common/StatusBadge';
import { Tabs } from '../../../common/Tabs';
import { UserAvatar } from '../../../common/UserAvatar';
import { useAuth } from '../../../context/useAuth';
import { useToast } from '../../../context/useToast';
import { DeadlineIndicator } from '../components/DeadlineIndicator';
import { ProjectFormModal } from '../components/ProjectFormModal';
import {
  useDeleteProjectMutation,
  useProjectDetailQuery,
  useProjectMembersQuery,
  useProjectsQuery,
  useRemoveProjectMemberMutation,
  useTasksQuery,
} from '../hooks/useHelpdeskQueries';
import { formatDateShort } from '../utils/dateAndSla';
import {
  canManageProject,
  canManageProjectMembers,
} from '../utils/helpdeskPermissions';

export function ProjectDetailPage() {
  const { id: projectId } = useParams();
  const navigate = useNavigate();
  const { profile } = useAuth();
  const { showToast } = useToast();

  const projectQuery = useProjectDetailQuery(projectId);
  const projectsListQuery = useProjectsQuery();
  const membersQuery = useProjectMembersQuery(projectId, {
    enabled: Boolean(projectQuery.data),
  });
  const tasksQuery = useTasksQuery({
    enabled: Boolean(projectQuery.data),
  });

  const deleteMutation = useDeleteProjectMutation();
  const removeMemberMutation = useRemoveProjectMemberMutation(projectId);

  const [activeTab, setActiveTab] = useState('overview');
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [memberToRemove, setMemberToRemove] = useState(null);

  const project = projectQuery.data;
  const projectSummaryFromList = useMemo(
    () => (projectsListQuery.data || []).find((p) => p.id === projectId),
    [projectsListQuery.data, projectId]
  );
  const members = membersQuery.data || [];

  const projectTasks = useMemo(
    () => (tasksQuery.data || []).filter((t) => t.project_id === projectId),
    [tasksQuery.data, projectId]
  );

  if (projectQuery.isLoading) {
    return <LoadingState message="Loading project details..." rows={5} />;
  }

  if (projectQuery.error) {
    return (
      <ErrorState
        title="Unable to load project"
        message={projectQuery.error.message || 'Project could not be loaded.'}
        onRetry={projectQuery.refetch}
      />
    );
  }

  if (!project) {
    return (
      <ErrorState
        title="Project not found"
        message="This project does not exist or has been deleted."
      />
    );
  }

  const canManage = canManageProject(profile, project);
  const canManageMembers = canManageProjectMembers(profile, project);
  const managerDisplayName =
    projectSummaryFromList?.manager_name ||
    (project.manager_id === profile?.id ? profile?.full_name : null);

  const handleDeleteProject = async () => {
    try {
      await deleteMutation.mutateAsync(project.id);
      showToast({
        variant: 'success',
        title: 'Project deleted',
        description: `${project.project_name} was soft-deleted.`,
      });
      navigate('/helpdesk/projects', { replace: true });
    } catch (err) {
      showToast({
        variant: 'error',
        title: 'Delete failed',
        description: err.message,
      });
    }
  };

  const handleRemoveMember = async () => {
    if (!memberToRemove) return;
    try {
      await removeMemberMutation.mutateAsync(memberToRemove.user_id);
      showToast({
        variant: 'success',
        title: 'Member removed',
        description: `${memberToRemove.full_name} removed from project.`,
      });
      setMemberToRemove(null);
    } catch (err) {
      showToast({
        variant: 'error',
        title: 'Remove member failed',
        description: err.message,
      });
    }
  };

  const memberColumns = [
    {
      key: 'full_name',
      header: 'Member',
      render: (row) => (
        <UserAvatar name={row.full_name} subtitle={row.email} />
      ),
    },
    {
      key: 'role',
      header: 'Role',
      render: (row) => (
        <span className="capitalize text-xs font-medium text-[#334155]">
          {row.role}
        </span>
      ),
    },
    {
      key: 'department',
      header: 'Department',
      render: (row) => row.department || '—',
    },
    {
      key: 'added_at',
      header: 'Added',
      render: (row) => formatDateShort(row.added_at),
    },
    ...(canManageMembers
      ? [
          {
            key: 'action',
            header: 'Action',
            headerClassName: 'text-right',
            cellClassName: 'text-right',
            render: (row) => (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setMemberToRemove(row)}
                className="text-[#C44B4B] hover:bg-[#FBEAEA] hover:text-[#C44B4B]"
              >
                <UserMinus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Remove</span>
              </Button>
            ),
          },
        ]
      : []),
  ];

  const taskColumns = [
    {
      key: 'title',
      header: 'Task',
      render: (row) => (
        <Link
          to={`/helpdesk/tasks/${row.id}`}
          className="font-semibold text-[#17212B] hover:text-[#3B82B0]"
        >
          {row.title}
        </Link>
      ),
    },
    {
      key: 'assigned_to_name',
      header: 'Assignee',
      render: (row) => <UserAvatar name={row.assigned_to_name} />,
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
      key: 'due_date',
      header: 'Deadline',
      render: (row) => (
        <DeadlineIndicator
          dueDate={row.due_date}
          isDone={row.status === 'completed'}
        />
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => navigate('/helpdesk/projects')}
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Projects</span>
        </Button>

        <div className="flex flex-wrap items-center gap-2">
          <Link to="/helpdesk/kanban">
            <Button variant="secondary" size="sm">
              <Columns3 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Kanban (Phase 4)</span>
            </Button>
          </Link>
          <Link to="/helpdesk/calendar">
            <Button variant="secondary" size="sm">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Calendar (Phase 4)</span>
            </Button>
          </Link>
          {canManage && (
            <>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setIsEditOpen(true)}
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Edit</span>
              </Button>
              <Button
                variant="danger"
                size="sm"
                onClick={() => setIsDeleteOpen(true)}
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Delete</span>
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Header Overview Card */}
      <section className="rounded-[12px] border border-[#E2E5E9] bg-white p-5 shadow-[var(--shadow-card)]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={project.status} />
              <span className="text-xs text-[#64748B]">
                {formatDateShort(project.start_date)} →{' '}
                {formatDateShort(project.end_date)}
              </span>
            </div>
            <h2 className="text-xl font-bold text-[#17212B]">
              {project.project_name}
            </h2>
            <p className="text-sm text-[#64748B]">
              {project.description || 'No project description provided.'}
            </p>
          </div>

          <div className="w-full sm:w-64 space-y-3 rounded-[10px] border border-[#EEF1F4] bg-[#F8F9FB] p-3.5">
            <ProgressBar
              value={project.progress_percent}
              label="Task Completion"
            />
            <div className="flex items-center justify-between text-xs pt-1 border-t border-[#E2E5E9]">
              <span className="text-[#64748B]">Manager</span>
              <UserAvatar
                name={managerDisplayName}
                fallbackLabel="Unassigned"
              />
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#64748B]">Members</span>
              <span className="font-semibold text-[#17212B]">
                {members.length}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Tabs: Overview & Members | Tasks */}
      <section className="rounded-[12px] border border-[#E2E5E9] bg-white shadow-[var(--shadow-card)] overflow-hidden">
        <Tabs
          tabs={[
            { id: 'overview', label: `Members (${members.length})` },
            { id: 'tasks', label: `Tasks (${projectTasks.length})` },
          ]}
          activeTab={activeTab}
          onChange={setActiveTab}
        />

        {activeTab === 'overview' ? (
          <div className="p-5 space-y-4">
            {canManageMembers && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-[#D4E3EE] bg-[#F3F8FC] p-3.5">
                <div className="flex items-start gap-2.5 text-xs text-[#203F50]">
                  <Info className="h-4 w-4 shrink-0 mt-0.5 text-[#3B82B0]" />
                  <div>
                    <p className="font-semibold">
                      Add Project Member (Awaiting User Directory)
                    </p>
                    <p className="mt-0.5 text-[#475569]">
                      Member selection is disabled because the backend does not
                      yet provide a user directory endpoint (e.g.,{' '}
                      <code>GET /api/helpdesk/users</code>) to browse eligible{' '}
                      <code>employee</code> profiles.
                    </p>
                  </div>
                </div>
                <Button variant="secondary" size="sm" disabled>
                  <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add Member</span>
                </Button>
              </div>
            )}

            {membersQuery.isLoading ? (
              <LoadingState message="Loading members..." rows={2} />
            ) : membersQuery.error ? (
              <ErrorState
                title="Unable to load project members"
                message={membersQuery.error.message}
                onRetry={membersQuery.refetch}
              />
            ) : (
              <DataTable
                columns={memberColumns}
                data={members}
                emptyMessage="No employee members assigned to this project yet."
              />
            )}
          </div>
        ) : (
          <div className="p-5">
            {tasksQuery.isLoading ? (
              <LoadingState message="Loading project tasks..." rows={3} />
            ) : tasksQuery.error ? (
              <ErrorState
                title="Unable to load project tasks"
                message={tasksQuery.error.message}
                onRetry={tasksQuery.refetch}
              />
            ) : (
              <DataTable
                columns={taskColumns}
                data={projectTasks}
                emptyMessage="No active tasks in this project."
              />
            )}
          </div>
        )}
      </section>

      <ProjectFormModal
        isOpen={isEditOpen}
        project={project}
        onClose={() => setIsEditOpen(false)}
      />

      <ConfirmDialog
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleDeleteProject}
        isLoading={deleteMutation.isPending}
        title="Delete Project"
        confirmLabel="Delete Project"
        message={`Soft-delete "${project.project_name}"? Tasks and tickets in this project will no longer appear in active queues.`}
      />

      <ConfirmDialog
        isOpen={Boolean(memberToRemove)}
        onClose={() => setMemberToRemove(null)}
        onConfirm={handleRemoveMember}
        isLoading={removeMemberMutation.isPending}
        title="Remove Project Member"
        confirmLabel="Remove Member"
        message={`Remove ${memberToRemove?.full_name} from "${project.project_name}"?`}
      />
    </div>
  );
}
