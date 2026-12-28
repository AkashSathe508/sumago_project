import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronRight,
  FolderKanban,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { Button } from '../../../common/Button';
import { ConfirmDialog } from '../../../common/ConfirmDialog';
import { DataTable } from '../../../common/DataTable';
import { EmptyState } from '../../../common/EmptyState';
import { ErrorState } from '../../../common/ErrorState';
import { FilterBar } from '../../../common/FilterBar';
import { LoadingState } from '../../../common/LoadingState';
import { ProgressBar } from '../../../common/ProgressBar';
import { SearchInput } from '../../../common/SearchInput';
import { Select } from '../../../common/Select';
import { StatusBadge } from '../../../common/StatusBadge';
import { UserAvatar } from '../../../common/UserAvatar';
import { useAuth } from '../../../context/useAuth';
import { useToast } from '../../../context/useToast';
import { isModule3ManagerRole } from '../../../lib/rbac';
import { ProjectFormModal } from '../components/ProjectFormModal';
import {
  useDeleteProjectMutation,
  useProjectsQuery,
} from '../hooks/useHelpdeskQueries';
import { formatDateShort } from '../utils/dateAndSla';
import { canManageProject } from '../utils/helpdeskPermissions';

export function ProjectsListPage() {
  const { profile } = useAuth();
  const { showToast } = useToast();
  const canCreate = isModule3ManagerRole(profile?.role);

  const { data: projects = [], isLoading, error, refetch } = useProjectsQuery();
  const deleteMutation = useDeleteProjectMutation();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('created_desc');
  const [modalProject, setModalProject] = useState(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = projects.filter((p) => {
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (q) {
        const hay = `${p.project_name || ''} ${p.description || ''} ${p.manager_name || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'name_asc') {
        return (a.project_name || '').localeCompare(b.project_name || '');
      }
      if (sortBy === 'progress_desc') {
        return Number(b.progress_percent || 0) - Number(a.progress_percent || 0);
      }
      if (sortBy === 'deadline_asc') {
        return (a.end_date || '9999-12-31').localeCompare(
          b.end_date || '9999-12-31'
        );
      }
      return Date.parse(b.created_at || 0) - Date.parse(a.created_at || 0);
    });
  }, [projects, search, statusFilter, sortBy]);

  if (isLoading) {
    return <LoadingState message="Loading projects..." rows={5} />;
  }

  if (error) {
    return (
      <ErrorState
        title="Unable to load projects"
        message={error.message || 'Failed to retrieve accessible projects.'}
        onRetry={refetch}
      />
    );
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      showToast({
        variant: 'success',
        title: 'Project deleted',
        description: `${deleteTarget.project_name} was soft-deleted.`,
      });
      setDeleteTarget(null);
    } catch (err) {
      showToast({
        variant: 'error',
        title: 'Delete failed',
        description: err.message,
      });
    }
  };

  const columns = [
    {
      key: 'project_name',
      header: 'Project',
      render: (row) => (
        <div className="min-w-0 max-w-[240px]">
          <Link
            to={`/helpdesk/projects/${row.id}`}
            className="font-semibold text-[#17212B] hover:text-[#3B82B0]"
          >
            {row.project_name}
          </Link>
          {row.description && (
            <p className="truncate text-[11px] text-[#64748B]">
              {row.description}
            </p>
          )}
        </div>
      ),
    },
    {
      key: 'manager_name',
      header: 'Manager',
      render: (row) => (
        <UserAvatar name={row.manager_name} fallbackLabel="Unassigned" />
      ),
    },
    {
      key: 'dates',
      header: 'Timeline',
      cellClassName: 'text-xs text-[#475569]',
      render: (row) =>
        `${formatDateShort(row.start_date)} → ${formatDateShort(row.end_date)}`,
    },
    {
      key: 'progress_percent',
      header: 'Progress',
      cellClassName: 'min-w-[140px]',
      render: (row) => (
        <ProgressBar
          value={row.progress_percent}
          label=""
          showPercentage
          className="w-32"
        />
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'action',
      header: 'Actions',
      headerClassName: 'text-right',
      cellClassName: 'text-right',
      render: (row) => {
        const canManage = canManageProject(profile, row);
        return (
          <div className="inline-flex items-center justify-end gap-2">
            {canManage && (
              <>
                <button
                  type="button"
                  aria-label={`Edit ${row.project_name}`}
                  onClick={() => setModalProject(row)}
                  className="rounded p-1 text-[#64748B] hover:bg-[#F5F6F8] hover:text-[#17212B] cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label={`Delete ${row.project_name}`}
                  onClick={() => setDeleteTarget(row)}
                  className="rounded p-1 text-[#C44B4B] hover:bg-[#FBEAEA] cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </>
            )}
            <Link
              to={`/helpdesk/projects/${row.id}`}
              className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#3B82B0] hover:text-[#256085]"
            >
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              <span>View</span>
            </Link>
          </div>
        );
      },
    },
  ];

  const hasFilters = Boolean(search) || statusFilter !== 'all';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#17212B]">Projects</h2>
          <p className="text-xs text-[#64748B]">
            Role-scoped projects with live task completion progress.
          </p>
        </div>

        {canCreate && (
          <Button variant="primary" onClick={() => setIsCreateOpen(true)}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>New Project</span>
          </Button>
        )}
      </div>

      <FilterBar
        hasActiveFilters={hasFilters}
        onReset={() => {
          setSearch('');
          setStatusFilter('all');
        }}
      >
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search project name, description, manager..."
          ariaLabel="Search projects"
          className="w-full sm:w-72"
        />
        <Select
          aria-label="Filter by project status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          options={[
            { value: 'all', label: 'All Statuses' },
            { value: 'active', label: 'Active' },
            { value: 'on_hold', label: 'On Hold' },
            { value: 'completed', label: 'Completed' },
          ]}
        />
        <Select
          aria-label="Sort projects"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          options={[
            { value: 'created_desc', label: 'Newest First' },
            { value: 'name_asc', label: 'Name: A–Z' },
            { value: 'progress_desc', label: 'Progress: Highest' },
            { value: 'deadline_asc', label: 'End Date: Earliest' },
          ]}
        />
      </FilterBar>

      {filteredProjects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title={projects.length === 0 ? 'No projects accessible' : 'No matching projects'}
          description={
            projects.length === 0
              ? canCreate
                ? 'Create a project to organize tasks, members, and tickets.'
                : 'You have not been added to any active projects yet.'
              : 'Try clearing your search or status filter.'
          }
          action={
            projects.length === 0 && canCreate ? (
              <Button
                variant="primary"
                size="sm"
                onClick={() => setIsCreateOpen(true)}
              >
                Create Project
              </Button>
            ) : null
          }
        />
      ) : (
        <section className="rounded-[12px] border border-[#E2E5E9] bg-white shadow-[var(--shadow-card)] overflow-hidden">
          <DataTable columns={columns} data={filteredProjects} />
        </section>
      )}

      <ProjectFormModal
        isOpen={isCreateOpen || Boolean(modalProject)}
        project={modalProject}
        onClose={() => {
          setIsCreateOpen(false);
          setModalProject(null);
        }}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        isLoading={deleteMutation.isPending}
        title="Delete Project"
        confirmLabel="Delete Project"
        message={`Soft-delete "${deleteTarget?.project_name}"? Active tasks and tickets inside this project will be hidden from active views without purging historical database records.`}
      />
    </div>
  );
}
