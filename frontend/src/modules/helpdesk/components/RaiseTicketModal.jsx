import { useEffect, useMemo, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  Link2,
  Paperclip,
  Plus,
  RefreshCw,
  Trash2,
  Upload,
} from 'lucide-react';
import { Button } from '../../../common/Button';
import { ConfirmDialog } from '../../../common/ConfirmDialog';
import { FormField } from '../../../common/FormField';
import { Input } from '../../../common/Input';
import { Modal } from '../../../common/Modal';
import { Select } from '../../../common/Select';
import { useAuth } from '../../../context/useAuth';
import { useToast } from '../../../context/useToast';
import { isModule3ManagerRole } from '../../../lib/rbac';
import { helpdeskQueryKeys } from '../hooks/queryKeys';
import {
  useCreateTicketMutation,
  useProjectMembersQuery,
  useProjectsQuery,
} from '../hooks/useHelpdeskQueries';
import { attachmentsService } from '../services/attachmentsService';
import {
  ACCEPT_ATTR,
  formatFileSize,
  getAttachmentMimeLabel,
  isImageMimeType,
  validateAttachmentFile,
  validateExternalLink,
} from '../utils/attachmentValidation';

function createLocalId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `staged-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function createFilePreviewUrl(file) {
  if (
    !file ||
    !isImageMimeType(file.type) ||
    typeof URL === 'undefined' ||
    typeof URL.createObjectURL !== 'function'
  ) {
    return null;
  }
  try {
    return URL.createObjectURL(file);
  } catch {
    return null;
  }
}

function revokeFilePreviewUrl(previewUrl) {
  if (
    previewUrl &&
    typeof URL !== 'undefined' &&
    typeof URL.revokeObjectURL === 'function'
  ) {
    try {
      URL.revokeObjectURL(previewUrl);
    } catch {
      // Ignore cleanup errors in non-browser environments
    }
  }
}

export function RaiseTicketModal({ isOpen, onClose, defaultProjectId = '' }) {
  const { profile, user } = useAuth();
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const canSetAdminFields = isModule3ManagerRole(profile?.role);

  const fileInputRef = useRef(null);
  const submitInFlightRef = useRef(false);
  const stagedFilesRef = useRef([]);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [projectId, setProjectId] = useState(defaultProjectId);
  const [category, setCategory] = useState('');
  const [priority, setPriority] = useState('medium');
  const [assignedTo, setAssignedTo] = useState('');
  const [dueAtLocal, setDueAtLocal] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');

  const [stagedFiles, setStagedFiles] = useState([]);
  const [fileStageErrors, setFileStageErrors] = useState([]);
  const [stagedLinks, setStagedLinks] = useState([]);
  const [linkUrl, setLinkUrl] = useState('');
  const [linkTitle, setLinkTitle] = useState('');
  const [linkFieldErrors, setLinkFieldErrors] = useState({});

  const [createdTicket, setCreatedTicket] = useState(null);
  const [submissionPhase, setSubmissionPhase] = useState('idle');
  const [closeBlockedNotice, setCloseBlockedNotice] = useState(false);
  const [isDiscardConfirmOpen, setIsDiscardConfirmOpen] = useState(false);

  const projectsQuery = useProjectsQuery({ enabled: isOpen });
  const membersQuery = useProjectMembersQuery(projectId, {
    enabled: Boolean(isOpen && canSetAdminFields && projectId),
  });
  const createMutation = useCreateTicketMutation();

  const isSubmitting =
    submissionPhase !== 'idle' || createMutation.isPending;

  const hasFailedAttachments = useMemo(
    () =>
      stagedFiles.some((item) => item.status === 'failed') ||
      stagedLinks.some((item) => item.status === 'failed'),
    [stagedFiles, stagedLinks]
  );
  const hasFailedAfterTicketCreation = Boolean(
    createdTicket && hasFailedAttachments
  );

  useEffect(() => {
    stagedFilesRef.current = stagedFiles;
  }, [stagedFiles]);

  useEffect(() => {
    return () => {
      for (const item of stagedFilesRef.current) {
        revokeFilePreviewUrl(item.previewUrl);
      }
    };
  }, []);

  const projects = useMemo(() => projectsQuery.data || [], [projectsQuery.data]);
  const selectedProject = useMemo(
    () => projects.find((p) => p.id === projectId) || null,
    [projects, projectId]
  );

  const assigneeOptions = useMemo(() => {
    if (!canSetAdminFields || !projectId) return [];
    const members = membersQuery.data || [];
    const list = members.map((m) => ({
      value: m.user_id,
      label: `${m.full_name} (employee)`,
    }));

    if (
      selectedProject?.manager_id &&
      !list.some((opt) => opt.value === selectedProject.manager_id)
    ) {
      list.unshift({
        value: selectedProject.manager_id,
        label: `${selectedProject.manager_name || 'Project Manager'} (manager)`,
      });
    }
    return list;
  }, [canSetAdminFields, projectId, membersQuery.data, selectedProject]);

  const resetForm = () => {
    for (const item of stagedFilesRef.current) {
      revokeFilePreviewUrl(item.previewUrl);
    }
    setTitle('');
    setDescription('');
    setProjectId(defaultProjectId);
    setCategory('');
    setPriority('medium');
    setAssignedTo('');
    setDueAtLocal('');
    setFieldErrors({});
    setSubmitError('');
    setStagedFiles([]);
    setFileStageErrors([]);
    setStagedLinks([]);
    setLinkUrl('');
    setLinkTitle('');
    setLinkFieldErrors({});
    setCreatedTicket(null);
    setSubmissionPhase('idle');
    setCloseBlockedNotice(false);
    setIsDiscardConfirmOpen(false);
  };

  const handleClose = () => {
    if (isSubmitting || submitInFlightRef.current) return;
    if (isDiscardConfirmOpen) return;
    if (hasFailedAfterTicketCreation) {
      setCloseBlockedNotice(true);
      return;
    }
    resetForm();
    onClose?.();
  };

  const handleConfirmDiscard = () => {
    if (isSubmitting || submitInFlightRef.current) return;
    setIsDiscardConfirmOpen(false);
    resetForm();
    onClose?.();
  };

  const handleStageFiles = (event) => {
    const selected = Array.from(event.target.files || []);
    event.target.value = '';
    if (selected.length === 0 || isSubmitting || createdTicket) return;

    const nextValid = [];
    const nextErrors = [];

    for (const file of selected) {
      const isDuplicate =
        stagedFiles.some(
          (item) =>
            item.file.name === file.name &&
            item.file.size === file.size &&
            item.file.lastModified === file.lastModified
        ) ||
        nextValid.some(
          (item) =>
            item.file.name === file.name &&
            item.file.size === file.size &&
            item.file.lastModified === file.lastModified
        );

      if (isDuplicate) {
        nextErrors.push({
          name: file.name || 'Unnamed file',
          reason: 'This file is already staged.',
        });
        continue;
      }

      const check = validateAttachmentFile(file);
      if (!check.valid) {
        nextErrors.push({
          name: file?.name || 'Unnamed file',
          reason: check.error,
        });
        continue;
      }

      nextValid.push({
        localId: createLocalId(),
        file,
        previewUrl: createFilePreviewUrl(file),
        status: 'pending',
        error: null,
      });
    }

    if (nextValid.length > 0) {
      setStagedFiles((prev) => [...prev, ...nextValid]);
    }
    setFileStageErrors(nextErrors);
  };

  const handleRemoveStagedFile = (localId) => {
    if (isSubmitting) return;
    setStagedFiles((prev) => {
      const target = prev.find((item) => item.localId === localId);
      if (target) revokeFilePreviewUrl(target.previewUrl);
      return prev.filter((item) => item.localId !== localId);
    });
  };

  const handleStageLink = () => {
    if (isSubmitting || createdTicket) return;
    setLinkFieldErrors({});

    const urlCheck = validateExternalLink(linkUrl);
    const errors = {};
    if (!urlCheck.valid) {
      errors.url = urlCheck.error;
    } else if (stagedLinks.some((item) => item.url === urlCheck.url)) {
      errors.url = 'This web link is already staged.';
    }

    const trimmedTitle = linkTitle.trim();
    if (trimmedTitle.length > 255) {
      errors.title = 'Title must not exceed 255 characters.';
    }

    if (Object.keys(errors).length > 0) {
      setLinkFieldErrors(errors);
      return;
    }

    setStagedLinks((prev) => [
      ...prev,
      {
        localId: createLocalId(),
        url: urlCheck.url,
        title: trimmedTitle,
        status: 'pending',
        error: null,
      },
    ]);
    setLinkUrl('');
    setLinkTitle('');
  };

  const handleRemoveStagedLink = (localId) => {
    if (isSubmitting) return;
    setStagedLinks((prev) => prev.filter((item) => item.localId !== localId));
  };

  const processPendingAttachments = async (ticket, filesSnapshot, linksSnapshot) => {
    const ticketId = ticket?.id;
    const filesToUpload = filesSnapshot.filter(
      (item) => item.status === 'pending' || item.status === 'failed'
    );
    const linksToAdd = linksSnapshot.filter(
      (item) => item.status === 'pending' || item.status === 'failed'
    );

    if (filesToUpload.length === 0 && linksToAdd.length === 0) {
      return { failedFilesCount: 0, failedLinksCount: 0 };
    }

    setSubmissionPhase('uploading_attachments');
    let failedFilesCount = 0;
    let failedLinksCount = 0;

    for (const item of filesToUpload) {
      setStagedFiles((prev) =>
        prev.map((entry) =>
          entry.localId === item.localId
            ? { ...entry, status: 'uploading', error: null }
            : entry
        )
      );

      const formData = new FormData();
      formData.append('file', item.file);

      try {
        await attachmentsService.uploadTicketAttachment(ticketId, formData);
        setStagedFiles((prev) =>
          prev.map((entry) =>
            entry.localId === item.localId
              ? { ...entry, status: 'uploaded', error: null }
              : entry
          )
        );
      } catch (err) {
        failedFilesCount += 1;
        setStagedFiles((prev) =>
          prev.map((entry) =>
            entry.localId === item.localId
              ? {
                  ...entry,
                  status: 'failed',
                  error: err?.message || 'File upload failed.',
                }
              : entry
          )
        );
      }
    }

    for (const item of linksToAdd) {
      setStagedLinks((prev) =>
        prev.map((entry) =>
          entry.localId === item.localId
            ? { ...entry, status: 'submitting', error: null }
            : entry
        )
      );

      const linkPayload = {
        url: item.url,
        ...(item.title ? { title: item.title } : {}),
      };

      try {
        await attachmentsService.addTicketLink(ticketId, linkPayload);
        setStagedLinks((prev) =>
          prev.map((entry) =>
            entry.localId === item.localId
              ? { ...entry, status: 'added', error: null }
              : entry
          )
        );
      } catch (err) {
        failedLinksCount += 1;
        setStagedLinks((prev) =>
          prev.map((entry) =>
            entry.localId === item.localId
              ? {
                  ...entry,
                  status: 'failed',
                  error: err?.message || 'Failed to add external link.',
                }
              : entry
          )
        );
      }
    }

    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: helpdeskQueryKeys.ticketAttachments(user?.id, ticketId),
      }),
      queryClient.invalidateQueries({
        queryKey: helpdeskQueryKeys.ticket(user?.id, ticketId),
      }),
      queryClient.invalidateQueries({
        queryKey: helpdeskQueryKeys.tickets(user?.id),
      }),
    ]);

    return { failedFilesCount, failedLinksCount };
  };

  const handleRetryFailed = async () => {
    if (!createdTicket?.id || submitInFlightRef.current || isSubmitting) return;
    submitInFlightRef.current = true;
    setSubmitError('');
    setCloseBlockedNotice(false);

    try {
      const { failedFilesCount, failedLinksCount } =
        await processPendingAttachments(createdTicket, stagedFiles, stagedLinks);

      const totalFailed = failedFilesCount + failedLinksCount;
      const ticketLabel = createdTicket.ticket_code || createdTicket.id;

      if (totalFailed === 0) {
        showToast({
          variant: 'success',
          title: `Ticket ${ticketLabel} attachments synced`,
          description: 'All remaining attachments and links have been saved.',
        });
        resetForm();
        onClose?.();
      } else {
        showToast({
          variant: 'error',
          title: `Ticket ${ticketLabel} updated with ${totalFailed} failure(s)`,
          description: 'Some attachments still failed. You can retry or close and finish on the ticket page.',
        });
      }
    } finally {
      submitInFlightRef.current = false;
      setSubmissionPhase('idle');
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitInFlightRef.current || isSubmitting) return;

    if (createdTicket?.id) {
      await handleRetryFailed();
      return;
    }

    setSubmitError('');
    setFileStageErrors([]);

    const errors = {};
    if (!title.trim()) errors.title = 'Ticket title is required';
    if (!description.trim()) errors.description = 'Description is required';

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    const payload = {
      title: title.trim(),
      description: description.trim(),
      priority,
      ...(projectId ? { project_id: projectId } : {}),
      ...(category.trim() ? { category: category.trim() } : {}),
    };

    if (canSetAdminFields) {
      if (assignedTo) payload.assigned_to = assignedTo;
      if (dueAtLocal) payload.due_at = new Date(dueAtLocal).toISOString();
    }

    submitInFlightRef.current = true;
    setSubmissionPhase('creating_ticket');

    let created;
    try {
      created = await createMutation.mutateAsync(payload);
    } catch (error) {
      setSubmitError(error?.message || 'Unable to create ticket.');
      submitInFlightRef.current = false;
      setSubmissionPhase('idle');
      return;
    }

    if (!created?.id) {
      setSubmitError('Ticket was created without a valid identifier.');
      submitInFlightRef.current = false;
      setSubmissionPhase('idle');
      return;
    }

    setCreatedTicket(created);
    const ticketLabel = created.ticket_code || created.id;

    if (stagedFiles.length === 0 && stagedLinks.length === 0) {
      showToast({
        variant: 'success',
        title: `Ticket ${ticketLabel} created`,
        description: 'Your helpdesk ticket has been submitted.',
      });
      submitInFlightRef.current = false;
      resetForm();
      onClose?.();
      return;
    }

    try {
      const { failedFilesCount, failedLinksCount } =
        await processPendingAttachments(created, stagedFiles, stagedLinks);

      const totalFailed = failedFilesCount + failedLinksCount;
      if (totalFailed === 0) {
        showToast({
          variant: 'success',
          title: `Ticket ${ticketLabel} created`,
          description: `Submitted with ${stagedFiles.length} file(s) and ${stagedLinks.length} link(s).`,
        });
        resetForm();
        onClose?.();
      } else {
        showToast({
          variant: 'error',
          title: `Ticket ${ticketLabel} created with attachment errors`,
          description: `${totalFailed} item(s) could not be attached. Retry below without creating a duplicate ticket.`,
        });
      }
    } finally {
      submitInFlightRef.current = false;
      setSubmissionPhase('idle');
    }
  };

  const fieldsLocked = isSubmitting || Boolean(createdTicket);
  const submitButtonLabel =
    submissionPhase === 'creating_ticket'
      ? 'Creating Ticket...'
      : submissionPhase === 'uploading_attachments'
        ? createdTicket
          ? 'Retrying Attachments...'
          : 'Uploading Attachments...'
        : createdTicket
          ? 'Retry Failed Attachments'
          : 'Submit Ticket';

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={handleClose}
        title="Raise Helpdesk Ticket"
        subtitle="Submit a support request or issue. Ticket ID (TKT-XXXX) and SLA are generated by the server."
        maxWidthClass="max-w-2xl"
        footer={
          <>
            {hasFailedAfterTicketCreation ? (
              <Button
                type="button"
                variant="secondary"
                onClick={() => setIsDiscardConfirmOpen(true)}
                disabled={isSubmitting}
              >
                Discard Remaining
              </Button>
            ) : (
              <Button
                type="button"
                variant="secondary"
                onClick={handleClose}
                disabled={isSubmitting}
              >
                {createdTicket ? 'Close' : 'Cancel'}
              </Button>
            )}
            {(!createdTicket || hasFailedAttachments) && (
              <Button
                type={createdTicket ? 'button' : 'submit'}
                form={createdTicket ? undefined : 'raise-ticket-form'}
                variant="primary"
                onClick={createdTicket ? handleRetryFailed : undefined}
                disabled={isSubmitting}
              >
                {createdTicket && !isSubmitting && (
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{submitButtonLabel}</span>
              </Button>
            )}
          </>
        }
      >
        <form
          id="raise-ticket-form"
          onSubmit={handleSubmit}
          noValidate
          className="max-h-[70vh] space-y-4 overflow-y-auto pr-1"
        >
          {createdTicket && (
            <div
              role="status"
              className="rounded-lg border border-[#F5C27A] bg-[#FFF8EB] p-3 text-xs text-[#7A4B00]"
            >
              <p className="font-semibold">
                Ticket {createdTicket.ticket_code || createdTicket.id} was created successfully.
              </p>
              <p className="mt-1">
                {hasFailedAttachments
                  ? 'One or more attachments failed below. Click "Retry Failed Attachments" to retry only failed items without creating a duplicate ticket.'
                  : 'All remaining attachments are synced. You can close this dialog.'}
              </p>
              {closeBlockedNotice && hasFailedAttachments && (
                <p className="mt-1.5 font-semibold text-[#8E2F2F]">
                  This dialog stays open so you do not lose failed attachments. Retry failed items or click &quot;Discard Remaining&quot; to confirm exit.
                </p>
              )}
            </div>
          )}

        {submitError && (
          <div
            role="alert"
            className="rounded-lg border border-[#F3C5C5] bg-[#FBEAEA] p-3 text-xs text-[#8E2F2F]"
          >
            {submitError}
          </div>
        )}

        <Input
          id="ticket-title"
          label="Subject / Title"
          placeholder="e.g., VPN connection drops every 10 minutes"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (fieldErrors.title) setFieldErrors((p) => ({ ...p, title: '' }));
          }}
          error={fieldErrors.title}
          disabled={fieldsLocked}
        />

        <FormField
          label="Description"
          htmlFor="ticket-description"
          required
          error={fieldErrors.description}
        >
          <textarea
            id="ticket-description"
            rows={3}
            placeholder="Describe the issue, impact, and steps to reproduce..."
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              if (fieldErrors.description) {
                setFieldErrors((p) => ({ ...p, description: '' }));
              }
            }}
            disabled={fieldsLocked}
            className={`w-full rounded-lg border bg-white px-3 py-2 text-sm text-[#17212B] placeholder:text-[#94A3B8] focus:border-[#619DBF] focus:outline-none focus:ring-2 focus:ring-[#619DBF]/20 disabled:bg-[#F5F6F8] disabled:text-[#64748B] ${
              fieldErrors.description ? 'border-[#E66B6B]' : 'border-[#E2E5E9]'
            }`}
          />
        </FormField>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <Select
            id="ticket-project"
            label="Project (Optional)"
            value={projectId}
            onChange={(e) => {
              setProjectId(e.target.value);
              setAssignedTo('');
            }}
            disabled={fieldsLocked || projectsQuery.isLoading}
          >
            <option value="">General / No Project</option>
            {projects.map((proj) => (
              <option key={proj.id} value={proj.id}>
                {proj.project_name}
              </option>
            ))}
          </Select>

          <Input
            id="ticket-category"
            label="Category (Optional)"
            placeholder="e.g., network, access, bug"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            disabled={fieldsLocked}
          />
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <Select
            id="ticket-priority"
            label="Priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            disabled={fieldsLocked}
            options={[
              { value: 'low', label: 'Low (72h SLA)' },
              { value: 'medium', label: 'Medium (24h SLA)' },
              { value: 'high', label: 'High (8h SLA)' },
              { value: 'urgent', label: 'Urgent (4h SLA)' },
            ]}
          />

          {canSetAdminFields && (
            <Input
              id="ticket-due-at"
              type="datetime-local"
              label="Manual SLA Due At (Optional)"
              value={dueAtLocal}
              onChange={(e) => setDueAtLocal(e.target.value)}
              disabled={fieldsLocked}
              hint="Blank = automatic priority SLA"
            />
          )}
        </div>

        {canSetAdminFields && (
          <Select
            id="ticket-assignee"
            label="Initial Assignee (Optional)"
            value={assignedTo}
            onChange={(e) => setAssignedTo(e.target.value)}
            disabled={
              fieldsLocked ||
              !projectId ||
              membersQuery.isLoading ||
              assigneeOptions.length === 0
            }
          >
            <option value="">
              {!projectId
                ? 'Select a project to choose from its members (global directory pending)'
                : assigneeOptions.length === 0
                  ? 'No eligible project members found'
                  : 'Leave unassigned (status: open)'}
            </option>
            {assigneeOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </Select>
        )}

        <div className="rounded-[10px] border border-[#E2E5E9] bg-[#F8F9FB] p-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#F1EAF7] text-[#9872B4]">
                <Paperclip className="h-3.5 w-3.5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-semibold text-[#17212B]">
                  Attachments &amp; Web Links (Optional)
                </p>
                <p className="text-[11px] text-[#64748B]">
                  Staged locally and uploaded after the ticket is created. Max 10 MB per file.
                </p>
              </div>
            </div>

            {!createdTicket && (
              <div>
                <input
                  ref={fileInputRef}
                  id="ticket-attachment-input"
                  type="file"
                  multiple
                  accept={ACCEPT_ATTR}
                  disabled={fieldsLocked}
                  onChange={handleStageFiles}
                  aria-label="Select files to attach"
                  className="sr-only"
                />
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={fieldsLocked}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Select Files</span>
                </Button>
              </div>
            )}
          </div>

          {fileStageErrors.length > 0 && (
            <div
              role="alert"
              className="rounded-lg border border-[#F3C5C5] bg-[#FBEAEA] p-2.5 text-xs text-[#8E2F2F]"
            >
              <div className="flex items-start justify-between gap-2">
                <ul className="list-disc pl-4 space-y-0.5">
                  {fileStageErrors.map((err, idx) => (
                    <li key={`${err.name}-${idx}`}>
                      <span className="font-medium">{err.name}:</span> {err.reason}
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => setFileStageErrors([])}
                  className="text-[11px] font-semibold underline hover:no-underline cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}

          {stagedFiles.length > 0 && (
            <div className="space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                Staged Files ({stagedFiles.length})
              </p>
              <ul className="space-y-2">
                {stagedFiles.map((item) => {
                  const isImage = isImageMimeType(item.file.type);
                  return (
                    <li
                      key={item.localId}
                      className="flex items-center justify-between gap-3 rounded-lg border border-[#E2E5E9] bg-white px-3 py-2"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        {isImage && item.previewUrl ? (
                          <img
                            src={item.previewUrl}
                            alt={item.file.name}
                            className="h-10 w-10 shrink-0 rounded-md border border-[#E2E5E9] object-cover"
                          />
                        ) : (
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[#E2E5E9] bg-[#F5F6F8] text-[#599BC9]">
                            {isImage ? (
                              <ImageIcon className="h-4 w-4" aria-hidden="true" />
                            ) : (
                              <FileText className="h-4 w-4" aria-hidden="true" />
                            )}
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="truncate text-xs font-medium text-[#17212B]">
                            {item.file.name}
                          </p>
                          <p className="text-[11px] text-[#64748B]">
                            {getAttachmentMimeLabel(item.file.type)} •{' '}
                            {formatFileSize(item.file.size)}
                          </p>
                          {item.error && (
                            <p className="mt-0.5 text-[11px] font-medium text-[#C54646]">
                              {item.error}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        {item.status === 'uploading' && (
                          <span className="text-[11px] font-medium text-[#599BC9]">
                            Uploading...
                          </span>
                        )}
                        {item.status === 'uploaded' && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#EAF7ED] px-2 py-0.5 text-[11px] font-semibold text-[#2E7D3E]">
                            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                            Uploaded
                          </span>
                        )}
                        {item.status === 'failed' && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#FBEAEA] px-2 py-0.5 text-[11px] font-semibold text-[#8E2F2F]">
                            <AlertCircle className="h-3 w-3" aria-hidden="true" />
                            Failed
                          </span>
                        )}
                        {!createdTicket &&
                          item.status !== 'uploaded' &&
                          item.status !== 'uploading' &&
                          !isSubmitting && (
                          <button
                            type="button"
                            onClick={() => handleRemoveStagedFile(item.localId)}
                            aria-label={`Remove ${item.file.name}`}
                            className="rounded p-1 text-[#64748B] hover:bg-[#F5F6F8] hover:text-[#C54646] cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {!createdTicket && (
            <div className="border-t border-[#E2E5E9] pt-3 space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                Add External Web Link
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <Input
                  id="ticket-link-url"
                  type="url"
                  label="Web URL"
                  placeholder="https://example.com/logs"
                  value={linkUrl}
                  onChange={(e) => {
                    setLinkUrl(e.target.value);
                    if (linkFieldErrors.url) {
                      setLinkFieldErrors((p) => ({ ...p, url: '' }));
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleStageLink();
                    }
                  }}
                  error={linkFieldErrors.url}
                  disabled={fieldsLocked}
                />
                <Input
                  id="ticket-link-title"
                  type="text"
                  label="Link Title (Optional)"
                  placeholder="e.g., Error Log Snapshot"
                  value={linkTitle}
                  onChange={(e) => {
                    setLinkTitle(e.target.value);
                    if (linkFieldErrors.title) {
                      setLinkFieldErrors((p) => ({ ...p, title: '' }));
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleStageLink();
                    }
                  }}
                  error={linkFieldErrors.title}
                  disabled={fieldsLocked}
                />
              </div>
              <div className="flex justify-end">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={handleStageLink}
                  disabled={fieldsLocked}
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add Link</span>
                </Button>
              </div>
            </div>
          )}

          {stagedLinks.length > 0 && (
            <div className="space-y-2 border-t border-[#E2E5E9] pt-3">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                Staged Links ({stagedLinks.length})
              </p>
              <ul className="space-y-2">
                {stagedLinks.map((item) => (
                  <li
                    key={item.localId}
                    className="flex items-center justify-between gap-3 rounded-lg border border-[#E2E5E9] bg-white px-3 py-2"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#E2E5E9] bg-[#E6F2FA] text-[#599BC9]">
                        <Link2 className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium text-[#17212B]">
                          {item.title || 'External Web Link'}
                        </p>
                        <p className="inline-flex max-w-full items-center gap-1 truncate text-[11px] text-[#64748B]">
                          <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                          <span className="truncate">{item.url}</span>
                        </p>
                        {item.error && (
                          <p className="mt-0.5 text-[11px] font-medium text-[#C54646]">
                            {item.error}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      {item.status === 'submitting' && (
                        <span className="text-[11px] font-medium text-[#599BC9]">
                          Adding...
                        </span>
                      )}
                      {item.status === 'added' && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#EAF7ED] px-2 py-0.5 text-[11px] font-semibold text-[#2E7D3E]">
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                          Added
                        </span>
                      )}
                      {item.status === 'failed' && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#FBEAEA] px-2 py-0.5 text-[11px] font-semibold text-[#8E2F2F]">
                          <AlertCircle className="h-3 w-3" aria-hidden="true" />
                          Failed
                        </span>
                      )}
                      {!createdTicket &&
                        item.status !== 'added' &&
                        item.status !== 'submitting' &&
                        !isSubmitting && (
                        <button
                          type="button"
                          onClick={() => handleRemoveStagedLink(item.localId)}
                          aria-label={`Remove ${item.title || item.url}`}
                          className="rounded p-1 text-[#64748B] hover:bg-[#F5F6F8] hover:text-[#C54646] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(isOpen && isDiscardConfirmOpen)}
        onClose={() => setIsDiscardConfirmOpen(false)}
        onConfirm={handleConfirmDiscard}
        title="Discard remaining attachments?"
        message={`Ticket ${createdTicket?.ticket_code || createdTicket?.id || ''} has already been created and saved. Discarding will only remove the remaining failed local files and links from this form; you can still upload them later on the ticket details page.`}
        confirmLabel="Discard Remaining"
        cancelLabel="Back to Retry"
        variant="danger"
      />
    </>
  );
}
