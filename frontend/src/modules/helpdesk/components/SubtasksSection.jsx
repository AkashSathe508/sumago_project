import { useMemo, useState } from 'react';
import { CheckSquare, Pencil, Plus, Trash2 } from 'lucide-react';
import { Button } from '../../../common/Button';
import { ConfirmDialog } from '../../../common/ConfirmDialog';
import { DateField } from '../../../common/DateField';
import { EmptyState } from '../../../common/EmptyState';
import { ErrorState } from '../../../common/ErrorState';
import { FormField } from '../../../common/FormField';
import { Input } from '../../../common/Input';
import { LoadingState } from '../../../common/LoadingState';
import { Modal } from '../../../common/Modal';
import { ProgressBar } from '../../../common/ProgressBar';
import { Select } from '../../../common/Select';
import { StatusBadge } from '../../../common/StatusBadge';
import { UserAvatar } from '../../../common/UserAvatar';
import { useAuth } from '../../../context/useAuth';
import { useToast } from '../../../context/useToast';
import { isModule3ManagerRole } from '../../../lib/rbac';
import {
  useCreateSubtaskMutation,
  useDeleteSubtaskMutation,
  useUpdateSubtaskMutation,
} from '../hooks/useHelpdeskQueries';
import { formatDateShort, toDateInputValue } from '../utils/dateAndSla';
import {
  canAccessTask,
  getSubtaskPermissions,
} from '../utils/helpdeskPermissions';

const SUBTASK_STATUS_OPTIONS = [
  { value: 'todo', label: 'To Do' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
  { value: 'blocked', label: 'Blocked' },
];

function SubtaskFormContent({
  taskId,
  subtask,
  assigneeOptions,
  canAssign,
  onClose,
}) {
  const isEdit = Boolean(subtask);
  const { showToast } = useToast();
  const createMutation = useCreateSubtaskMutation(taskId);
  const updateMutation = useUpdateSubtaskMutation(taskId);
  const isPending = createMutation.isPending || updateMutation.isPending;

  const [title, setTitle] = useState(subtask?.title || '');
  const [description, setDescription] = useState(subtask?.description || '');
  const [status, setStatus] = useState(subtask?.status || 'todo');
  const [dueDate, setDueDate] = useState(toDateInputValue(subtask?.due_date));
  const [assignedTo, setAssignedTo] = useState(subtask?.assigned_to || '');
  const [titleError, setTitleError] = useState('');
  const [submitError, setSubmitError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setTitleError('');
    setSubmitError('');

    if (!title.trim()) {
      setTitleError('Subtask title is required');
      return;
    }

    const payload = {
      title: title.trim(),
      description: description.trim() || null,
      status,
      due_date: dueDate || null,
    };

    // Only admin/manager may set assigned_to; employees receive 403 if non-null assigned_to is sent
    if (canAssign) {
      payload.assigned_to = assignedTo || null;
    }

    try {
      if (isEdit) {
        await updateMutation.mutateAsync({
          subtaskId: subtask.id,
          payload,
        });
        showToast({
          variant: 'success',
          title: 'Subtask updated',
          description: `"${payload.title}" saved.`,
        });
      } else {
        await createMutation.mutateAsync(payload);
        showToast({
          variant: 'success',
          title: 'Subtask added',
          description: `"${payload.title}" added to this task.`,
        });
      }
      onClose?.();
    } catch (error) {
      setSubmitError(error?.message || 'Unable to save subtask.');
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
      {submitError && (
        <div
          role="alert"
          className="rounded-lg border border-[#F5C6C6] bg-[#FBEAEA] px-3 py-2 text-xs font-medium text-[#C44B4B]"
        >
          {submitError}
        </div>
      )}

      <Input
        id="subtask-title"
        label="Subtask Title *"
        placeholder="e.g. Write unit tests for validation helper"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        error={titleError}
        required
      />

      <FormField label="Description" htmlFor="subtask-description">
        <textarea
          id="subtask-description"
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Optional implementation details..."
          className="w-full rounded-lg border border-[#E2E5E9] bg-white px-3 py-2 text-sm text-[#17212B] placeholder:text-[#94A3B8] focus:border-[#599BC9] focus:outline-none focus:ring-2 focus:ring-[#619DBF]/20"
        />
      </FormField>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Select
          id="subtask-status"
          label="Status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          options={SUBTASK_STATUS_OPTIONS}
        />

        <DateField
          id="subtask-due-date"
          label="Due Date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
        />
      </div>

      {canAssign && (
        <Select
          id="subtask-assignee"
          label="Assignee"
          value={assignedTo}
          onChange={(e) => setAssignedTo(e.target.value)}
          options={assigneeOptions}
        />
      )}

      <div className="flex items-center justify-end gap-2 border-t border-[#E2E5E9] pt-3">
        <Button type="button" variant="secondary" onClick={onClose} disabled={isPending}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" disabled={isPending}>
          {isPending ? 'Saving...' : isEdit ? 'Save Subtask' : 'Add Subtask'}
        </Button>
      </div>
    </form>
  );
}

export function SubtasksSection({
  task,
  subtasks = [],
  isLoading,
  error,
  onRetry,
  project = null,
  isMember = false,
  projectMembers = [],
}) {
  const { profile } = useAuth();
  const { showToast } = useToast();

  const canAccessParent = canAccessTask(profile, task, { project, isMember });
  const canAssign = isModule3ManagerRole(profile?.role);

  const updateMutation = useUpdateSubtaskMutation(task?.id);
  const deleteMutation = useDeleteSubtaskMutation(task?.id);

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingSubtask, setEditingSubtask] = useState(null);
  const [deletingSubtask, setDeletingSubtask] = useState(null);

  const completedCount = useMemo(
    () => subtasks.filter((s) => s.status === 'completed').length,
    [subtasks]
  );

  const completionPercent = subtasks.length
    ? Math.round((completedCount / subtasks.length) * 100)
    : 0;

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
    if (editingSubtask?.assigned_to && !map.has(editingSubtask.assigned_to)) {
      map.set(editingSubtask.assigned_to, {
        value: editingSubtask.assigned_to,
        label: editingSubtask.assigned_to_name || editingSubtask.assigned_to,
      });
    }
    return [{ value: '', label: 'Unassigned' }, ...Array.from(map.values())];
  }, [project, projectMembers, editingSubtask]);

  const handleStatusChange = async (subtask, newStatus) => {
    if (!newStatus || newStatus === subtask.status) return;
    try {
      await updateMutation.mutateAsync({
        subtaskId: subtask.id,
        payload: { status: newStatus },
      });
      showToast({
        variant: 'success',
        title: 'Subtask status updated',
        description: `"${subtask.title}" marked ${newStatus.replaceAll('_', ' ')}.`,
      });
    } catch (err) {
      showToast({
        variant: 'error',
        title: 'Update failed',
        description: err?.message || 'Unable to update subtask status.',
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingSubtask) return;
    try {
      await deleteMutation.mutateAsync(deletingSubtask.id);
      showToast({
        variant: 'success',
        title: 'Subtask deleted',
        description: `"${deletingSubtask.title}" was removed.`,
      });
      setDeletingSubtask(null);
    } catch (err) {
      showToast({
        variant: 'error',
        title: 'Delete failed',
        description: err?.message || 'Unable to delete subtask.',
      });
    }
  };

  return (
    <section className="rounded-xl border border-[#E2E5E9] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E5E9] pb-3.5">
        <div>
          <h2 className="text-sm font-semibold text-[#17212B]">
            Subtasks ({completedCount}/{subtasks.length})
          </h2>
          <p className="text-xs text-[#64748B]">
            Actionable checklist steps under this parent task.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {subtasks.length > 0 && (
            <div className="w-32">
              <ProgressBar value={completionPercent} showLabel />
            </div>
          )}
          {canAccessParent && (
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => setIsAddOpen(true)}
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Subtask</span>
            </Button>
          )}
        </div>
      </div>

      <div className="mt-4">
        {isLoading ? (
          <LoadingState message="Loading subtasks..." rows={2} />
        ) : error ? (
          <ErrorState
            title="Unable to load subtasks"
            message={error?.message || 'Failed to retrieve subtasks.'}
            onRetry={onRetry}
          />
        ) : subtasks.length === 0 ? (
          <EmptyState
            icon={CheckSquare}
            title="No subtasks yet"
            description={
              canAccessParent
                ? 'Break this task down into smaller deliverables.'
                : 'No subtasks are currently visible to you for this task.'
            }
          />
        ) : (
          <ul className="divide-y divide-[#E2E5E9]">
            {subtasks.map((subtask) => {
              const perms = getSubtaskPermissions(profile, subtask, task, {
                project,
                isMember,
              });
              const canChangeStatus = perms.canEditAll || perms.canUpdateStatusOnly;

              return (
                <li
                  key={subtask.id}
                  className="flex flex-col gap-3 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p
                        className={`text-sm font-medium ${
                          subtask.status === 'completed'
                            ? 'text-[#64748B] line-through'
                            : 'text-[#17212B]'
                        }`}
                      >
                        {subtask.title}
                      </p>
                      <StatusBadge status={subtask.status} />
                      {perms.canUpdateStatusOnly && !perms.canEditAll && (
                        <span className="rounded-full bg-[#EEF2FF] px-2 py-0.5 text-[10px] font-medium text-[#4F46E5]">
                          Status update only
                        </span>
                      )}
                    </div>
                    {subtask.description && (
                      <p className="text-xs text-[#64748B] line-clamp-2">
                        {subtask.description}
                      </p>
                    )}
                    <div className="flex flex-wrap items-center gap-3 text-xs text-[#64748B]">
                      {subtask.assigned_to_name ? (
                        <span className="inline-flex items-center gap-1.5">
                          <UserAvatar name={subtask.assigned_to_name} size="sm" />
                          <span>{subtask.assigned_to_name}</span>
                        </span>
                      ) : (
                        <span>Unassigned</span>
                      )}
                      {subtask.due_date && (
                        <span>Due {formatDateShort(subtask.due_date)}</span>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    {canChangeStatus && (
                      <select
                        aria-label={`Status for ${subtask.title}`}
                        value={subtask.status}
                        disabled={updateMutation.isPending}
                        onChange={(e) => handleStatusChange(subtask, e.target.value)}
                        className="h-8 rounded-lg border border-[#E2E5E9] bg-white px-2 text-xs text-[#17212B] focus:border-[#599BC9] focus:outline-none"
                      >
                        {SUBTASK_STATUS_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    )}

                    {perms.canEditAll && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        aria-label={`Edit ${subtask.title}`}
                        onClick={() => setEditingSubtask(subtask)}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                    )}

                    {perms.canDelete && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        aria-label={`Delete ${subtask.title}`}
                        onClick={() => setDeletingSubtask(subtask)}
                        className="text-[#C44B4B] hover:bg-[#FBEAEA] hover:text-[#C44B4B]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <Modal
        isOpen={isAddOpen || Boolean(editingSubtask)}
        onClose={() => {
          setIsAddOpen(false);
          setEditingSubtask(null);
        }}
        title={editingSubtask ? 'Edit Subtask' : 'Add Subtask'}
        subtitle={`Parent task: ${task?.title || ''}`}
      >
        {(isAddOpen || editingSubtask) && (
          <SubtaskFormContent
            key={editingSubtask?.id || 'new-subtask'}
            taskId={task?.id}
            subtask={editingSubtask}
            assigneeOptions={assigneeOptions}
            canAssign={canAssign}
            onClose={() => {
              setIsAddOpen(false);
              setEditingSubtask(null);
            }}
          />
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deletingSubtask)}
        onClose={() => setDeletingSubtask(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Subtask"
        message={`Are you sure you want to remove "${deletingSubtask?.title || 'this subtask'}"?`}
        confirmLabel="Delete Subtask"
        variant="danger"
        isLoading={deleteMutation.isPending}
      />
    </section>
  );
}
