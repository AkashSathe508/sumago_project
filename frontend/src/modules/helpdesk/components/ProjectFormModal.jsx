import { useState } from 'react';
import { Modal } from '../../../common/Modal';
import { Input } from '../../../common/Input';
import { DateField } from '../../../common/DateField';
import { Select } from '../../../common/Select';
import { Button } from '../../../common/Button';
import { FormField } from '../../../common/FormField';
import { useAuth } from '../../../context/useAuth';
import { useToast } from '../../../context/useToast';
import {
  useCreateProjectMutation,
  useUpdateProjectMutation,
} from '../hooks/useHelpdeskQueries';
import { toDateInputValue } from '../utils/dateAndSla';

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function ProjectFormContent({ project, onClose }) {
  const isEdit = Boolean(project);
  const { profile } = useAuth();
  const { showToast } = useToast();
  const isAdmin = profile?.role === 'admin';

  const createMutation = useCreateProjectMutation();
  const updateMutation = useUpdateProjectMutation(project?.id);
  const isPending = createMutation.isPending || updateMutation.isPending;

  const [projectName, setProjectName] = useState(project?.project_name || '');
  const [description, setDescription] = useState(project?.description || '');
  const [status, setStatus] = useState(project?.status || 'active');
  const [startDate, setStartDate] = useState(toDateInputValue(project?.start_date));
  const [endDate, setEndDate] = useState(toDateInputValue(project?.end_date));
  const [managerId, setManagerId] = useState(project?.manager_id || '');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');

  const validate = () => {
    const errors = {};
    if (!projectName.trim()) {
      errors.projectName = 'Project name is required';
    }
    if (startDate && endDate && startDate > endDate) {
      errors.endDate = 'End date cannot be before start date';
    }
    if (isAdmin && managerId.trim() && !UUID_REGEX.test(managerId.trim())) {
      errors.managerId = 'Enter a valid manager UUID or leave blank';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError('');
    if (!validate()) return;

    const payload = {
      project_name: projectName.trim(),
      description: description.trim() || null,
      status,
      start_date: startDate || null,
      end_date: endDate || null,
    };

    // Managers must never send manager_id on PUT (backend rejects with 403)
    if (isAdmin && managerId.trim()) {
      payload.manager_id = managerId.trim();
    }

    try {
      if (isEdit) {
        await updateMutation.mutateAsync(payload);
        showToast({
          variant: 'success',
          title: 'Project updated',
          description: `${payload.project_name} changes saved.`,
        });
      } else {
        await createMutation.mutateAsync(payload);
        showToast({
          variant: 'success',
          title: 'Project created',
          description: `${payload.project_name} is now active.`,
        });
      }
      onClose?.();
    } catch (error) {
      setSubmitError(error?.message || 'Unable to save project.');
    }
  };

  return (
    <form
      id="project-form"
      onSubmit={handleSubmit}
      noValidate
      className="space-y-3.5"
    >
      {submitError && (
        <div
          role="alert"
          className="rounded-lg border border-[#F3C5C5] bg-[#FBEAEA] p-3 text-xs text-[#8E2F2F]"
        >
          {submitError}
        </div>
      )}

      <Input
        id="project-name"
        label="Project Name"
        placeholder="e.g., Module 3 Sprint"
        value={projectName}
        onChange={(e) => {
          setProjectName(e.target.value);
          if (fieldErrors.projectName) {
            setFieldErrors((p) => ({ ...p, projectName: '' }));
          }
        }}
        error={fieldErrors.projectName}
        disabled={isPending}
      />

      <FormField label="Description" htmlFor="project-description">
        <textarea
          id="project-description"
          rows={3}
          placeholder="Scope, goals, and deliverables..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          disabled={isPending}
          className="w-full rounded-lg border border-[#E2E5E9] bg-white px-3 py-2 text-sm text-[#17212B] placeholder:text-[#94A3B8] focus:border-[#619DBF] focus:outline-none focus:ring-2 focus:ring-[#619DBF]/20"
        />
      </FormField>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        <Select
          id="project-status"
          label="Status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          disabled={isPending}
          options={[
            { value: 'active', label: 'Active' },
            { value: 'on_hold', label: 'On Hold' },
            { value: 'completed', label: 'Completed' },
          ]}
        />

        <DateField
          id="project-start-date"
          label="Start Date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          disabled={isPending}
        />

        <DateField
          id="project-end-date"
          label="End Date"
          value={endDate}
          onChange={(e) => {
            setEndDate(e.target.value);
            if (fieldErrors.endDate) {
              setFieldErrors((p) => ({ ...p, endDate: '' }));
            }
          }}
          error={fieldErrors.endDate}
          disabled={isPending}
        />
      </div>

      {isAdmin && (
        <Input
          id="project-manager-id"
          label="Manager ID (Optional UUID — Admin Only)"
          placeholder="Leave blank or enter manager profile UUID"
          value={managerId}
          onChange={(e) => {
            setManagerId(e.target.value);
            if (fieldErrors.managerId) {
              setFieldErrors((p) => ({ ...p, managerId: '' }));
            }
          }}
          error={fieldErrors.managerId}
          hint="Manager picker awaits shared user directory endpoint."
          disabled={isPending}
        />
      )}

      <div className="flex items-center justify-end gap-2.5 border-t border-[#EEF1F4] pt-3">
        <Button variant="secondary" onClick={onClose} disabled={isPending}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" disabled={isPending}>
          {isPending
            ? 'Saving...'
            : isEdit
              ? 'Save Changes'
              : 'Create Project'}
        </Button>
      </div>
    </form>
  );
}

export function ProjectFormModal({ isOpen, onClose, project = null }) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={project ? 'Edit Project' : 'New Project'}
      subtitle={
        project
          ? 'Update project timeline, status, or description.'
          : 'Create an active project workspace for tasks and tickets.'
      }
      maxWidthClass="max-w-xl"
    >
      {isOpen && (
        <ProjectFormContent
          key={project?.id || 'create'}
          project={project}
          onClose={onClose}
        />
      )}
    </Modal>
  );
}
