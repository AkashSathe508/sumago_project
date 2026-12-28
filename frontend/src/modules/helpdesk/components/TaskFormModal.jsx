import { useMemo, useState } from 'react';
import { Modal } from '../../../common/Modal';
import { Input } from '../../../common/Input';
import { Select } from '../../../common/Select';
import { DateField } from '../../../common/DateField';
import { FormField } from '../../../common/FormField';
import { Button } from '../../../common/Button';
import { useAuth } from '../../../context/useAuth';
import { useToast } from '../../../context/useToast';
import { isModule3ManagerRole } from '../../../lib/rbac';
import {
  useCreateTaskMutation,
  useProjectMembersQuery,
  useProjectsQuery,
  useUpdateTaskMutation,
} from '../hooks/useHelpdeskQueries';
import { toDateInputValue } from '../utils/dateAndSla';

const BASE_PRIORITIES = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
];

const ALL_PRIORITIES = [
  ...BASE_PRIORITIES,
  { value: 'urgent', label: 'Urgent' },
];

const TASK_STATUSES_MANAGER = [
  { value: 'todo', label: 'To Do' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'review', label: 'In Review' },
  { value: 'completed', label: 'Completed' },
  { value: 'blocked', label: 'Blocked' },
];

const TASK_STATUSES_EMPLOYEE = [
  { value: 'todo', label: 'To Do' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'review', label: 'In Review' },
  { value: 'blocked', label: 'Blocked' },
];

const SOURCE_OPTIONS = [
  { value: 'manual', label: 'Manual' },
  { value: 'meeting', label: 'Meeting' },
  { value: 'field', label: 'Field Work' },
];

function TaskFormContent({
  task,
  defaultProjectId = '',
  assigneeNameHint = '',
  onClose,
}) {
  const isEdit = Boolean(task);
  const { profile } = useAuth();
  const { showToast } = useToast();
  const isManagerOrAdmin = isModule3ManagerRole(profile?.role);
  const isAdmin = profile?.role === 'admin';

  const { data: projects = [] } = useProjectsQuery();
  const createMutation = useCreateTaskMutation();
  const updateMutation = useUpdateTaskMutation(task?.id);
  const isPending = createMutation.isPending || updateMutation.isPending;

  const [projectId, setProjectId] = useState(
    task?.project_id || defaultProjectId || ''
  );
  const [title, setTitle] = useState(task?.title || '');
  const [description, setDescription] = useState(task?.description || '');
  const [priority, setPriority] = useState(task?.priority || 'medium');
  const [status, setStatus] = useState(task?.status || 'todo');
  const [assignedTo, setAssignedTo] = useState(task?.assigned_to || '');
  const [startDate, setStartDate] = useState(toDateInputValue(task?.start_date));
  const [dueDate, setDueDate] = useState(toDateInputValue(task?.due_date));
  const [estimatedHours, setEstimatedHours] = useState(
    task?.estimated_hours !== null && task?.estimated_hours !== undefined
      ? String(task.estimated_hours)
      : ''
  );
  const [source, setSource] = useState(task?.source || 'manual');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');

  const { data: projectMembers = [] } = useProjectMembersQuery(projectId, {
    enabled: Boolean(projectId && isManagerOrAdmin),
  });

  const selectedProject = useMemo(
    () => projects.find((p) => p.id === projectId) || null,
    [projects, projectId]
  );

  const projectOptions = useMemo(() => {
    const list =
      profile?.role === 'manager'
        ? projects.filter((p) => p.manager_id === profile?.id)
        : projects;
    return list.map((p) => ({
      value: p.id,
      label: p.project_name || p.id,
    }));
  }, [projects, profile?.role, profile?.id]);

  const assigneeOptions = useMemo(() => {
    const map = new Map();
    if (selectedProject?.manager_id) {
      map.set(selectedProject.manager_id, {
        value: selectedProject.manager_id,
        label: selectedProject.manager_name
          ? `${selectedProject.manager_name} (Manager)`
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
        label: assigneeNameHint || task.assigned_to_name || task.assigned_to,
      });
    }
    return [
      { value: '', label: 'Unassigned' },
      ...Array.from(map.values()),
    ];
  }, [selectedProject, projectMembers, task, assigneeNameHint]);

  const priorityOptions =
    isManagerOrAdmin || task?.priority === 'urgent'
      ? ALL_PRIORITIES
      : BASE_PRIORITIES;

  const statusOptions = isManagerOrAdmin
    ? TASK_STATUSES_MANAGER
    : TASK_STATUSES_EMPLOYEE;

  const validate = () => {
    const errors = {};
    if (!title.trim()) {
      errors.title = 'Task title is required';
    }
    if (!isEdit && !isAdmin && !projectId) {
      errors.projectId = 'Project selection is required';
    }
    if (startDate && dueDate && startDate > dueDate) {
      errors.dueDate = 'Deadline cannot be earlier than start date';
    }
    if (estimatedHours !== '') {
      const parsed = Number(estimatedHours);
      if (Number.isNaN(parsed) || parsed < 0) {
        errors.estimatedHours = 'Estimated hours must be 0 or greater';
      }
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError('');
    if (!validate()) return;

    const parsedHours =
      estimatedHours === '' ? null : Number(estimatedHours);

    try {
      if (isEdit) {
        const payload = {
          title: title.trim(),
          description: description.trim() || null,
          status,
          start_date: startDate || null,
          due_date: dueDate || null,
          estimated_hours: parsedHours,
          source,
        };
        if (isManagerOrAdmin) {
          payload.priority = priority;
          payload.assigned_to = assignedTo || null;
        }
        await updateMutation.mutateAsync(payload);
        showToast({
          variant: 'success',
          title: 'Task updated',
          description: `"${payload.title}" changes saved.`,
        });
      } else {
        const payload = {
          title: title.trim(),
          description: description.trim() || null,
          priority,
          status,
          start_date: startDate || null,
          due_date: dueDate || null,
          estimated_hours: parsedHours,
          source,
        };
        if (projectId) {
          payload.project_id = projectId;
        } else if (isAdmin) {
          payload.project_id = null;
        }
        // Employees must never send non-null assigned_to (backend enforces self-assignment)
        if (isManagerOrAdmin && assignedTo) {
          payload.assigned_to = assignedTo;
        }
        await createMutation.mutateAsync(payload);
        showToast({
          variant: 'success',
          title: 'Task created',
          description: `"${payload.title}" has been created.`,
        });
      }
      onClose?.();
    } catch (error) {
      setSubmitError(error?.message || 'Unable to save task.');
    }
  };

  return (
    <form
      id="task-form"
      onSubmit={handleSubmit}
      noValidate
      className="space-y-3.5"
    >
      {submitError && (
        <div
          role="alert"
          className="rounded-lg border border-[#F5C6C6] bg-[#FBEAEA] px-3 py-2 text-xs font-medium text-[#C44B4B]"
        >
          {submitError}
        </div>
      )}

      <Select
        id="task-project"
        label={isAdmin ? 'Project (Optional for Admin)' : 'Project *'}
        value={projectId}
        onChange={(e) => {
          setProjectId(e.target.value);
          setAssignedTo('');
        }}
        placeholder={isAdmin ? 'No project (Standalone task)' : 'Select a project'}
        options={projectOptions}
        disabled={isEdit || Boolean(defaultProjectId)}
        error={fieldErrors.projectId}
      />

      <Input
        id="task-title"
        label="Task Title *"
        placeholder="e.g. Implement password reset email validation"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        error={fieldErrors.title}
        required
      />

      <FormField label="Description" htmlFor="task-description">
        <textarea
          id="task-description"
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Outline deliverables, dependencies, or acceptance criteria..."
          className="w-full rounded-lg border border-[#E2E5E9] bg-white px-3 py-2 text-sm text-[#17212B] placeholder:text-[#94A3B8] focus:border-[#599BC9] focus:outline-none focus:ring-2 focus:ring-[#619DBF]/20"
        />
      </FormField>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Select
          id="task-priority"
          label="Priority"
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
          options={priorityOptions}
          disabled={isEdit && !isManagerOrAdmin}
        />

        <Select
          id="task-status"
          label="Status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          options={statusOptions}
        />
      </div>

      {isEdit && !isManagerOrAdmin && (
        <p className="text-[11px] text-[#64748B]">
          Only admins and owning managers can modify task priority, assignment, or mark parent tasks completed.
        </p>
      )}

      {isManagerOrAdmin ? (
        <Select
          id="task-assignee"
          label="Assignee"
          value={assignedTo}
          onChange={(e) => setAssignedTo(e.target.value)}
          options={assigneeOptions}
          disabled={!projectId && assigneeOptions.length <= 1}
        />
      ) : (
        <div className="rounded-lg border border-[#E2E5E9] bg-[#F8FAFC] px-3 py-2 text-xs text-[#64748B]">
          {isEdit
            ? `Assignee: ${assigneeNameHint || task?.assigned_to_name || 'Assigned to you'}`
            : 'New employee tasks are automatically assigned to your account.'}
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <DateField
          id="task-start-date"
          label="Start Date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
        />
        <DateField
          id="task-due-date"
          label="Deadline"
          value={dueDate}
          min={startDate || undefined}
          onChange={(e) => setDueDate(e.target.value)}
          error={fieldErrors.dueDate}
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Input
          id="task-estimated-hours"
          type="number"
          min="0"
          step="0.5"
          label="Estimated Hours"
          placeholder="e.g. 6"
          value={estimatedHours}
          onChange={(e) => setEstimatedHours(e.target.value)}
          error={fieldErrors.estimatedHours}
        />

        <Select
          id="task-source"
          label="Source"
          value={source}
          onChange={(e) => setSource(e.target.value)}
          options={SOURCE_OPTIONS}
        />
      </div>

      <div className="flex items-center justify-end gap-2 border-t border-[#E2E5E9] pt-3">
        <Button type="button" variant="secondary" onClick={onClose} disabled={isPending}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" disabled={isPending}>
          {isPending
            ? isEdit
              ? 'Saving...'
              : 'Creating...'
            : isEdit
              ? 'Save Task'
              : 'Create Task'}
        </Button>
      </div>
    </form>
  );
}

export function TaskFormModal({
  isOpen,
  onClose,
  task = null,
  defaultProjectId = '',
  assigneeNameHint = '',
}) {
  const modalKey = `${task?.id || 'new'}-${defaultProjectId}-${isOpen ? 'open' : 'closed'}`;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={task ? 'Edit Task' : 'New Task'}
      subtitle={
        task
          ? 'Update task details, timeline, or workflow status.'
          : 'Create a project task tracked under Module 3.'
      }
      maxWidthClass="max-w-xl"
    >
      {isOpen && (
        <TaskFormContent
          key={modalKey}
          task={task}
          defaultProjectId={defaultProjectId}
          assigneeNameHint={assigneeNameHint}
          onClose={onClose}
        />
      )}
    </Modal>
  );
}
