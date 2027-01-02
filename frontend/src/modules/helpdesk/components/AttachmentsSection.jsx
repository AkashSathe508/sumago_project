import { useRef, useState } from 'react';
import {
  AlertCircle,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Image as ImageIcon,
  Link2,
  Paperclip,
  Plus,
  Upload,
} from 'lucide-react';
import { Button } from '../../../common/Button';
import { EmptyState } from '../../../common/EmptyState';
import { ErrorState } from '../../../common/ErrorState';
import { Input } from '../../../common/Input';
import { LoadingState } from '../../../common/LoadingState';
import { useToast } from '../../../context/useToast';
import {
  useAddLinkMutation,
  useAttachmentSignedUrlQuery,
  useAttachmentsQuery,
  useFetchDownloadUrlMutation,
  useUploadAttachmentMutation,
} from '../hooks/useHelpdeskQueries';
import {
  ACCEPT_ATTR,
  formatFileSize,
  getAttachmentMimeLabel,
  isImageMimeType,
  validateAttachmentFile,
  validateExternalLink,
} from '../utils/attachmentValidation';
import { formatDateTime } from '../utils/dateAndSla';
import { ImagePreviewModal } from './ImagePreviewModal';

function ImageThumbnail({ attachment, onPreview }) {
  const signedUrlQuery = useAttachmentSignedUrlQuery(attachment.id, {
    enabled: Boolean(attachment?.id),
  });
  const signedUrl = signedUrlQuery.data?.signedUrl;

  if (signedUrlQuery.isLoading) {
    return (
      <div
        aria-label={`Loading thumbnail for ${attachment.file_name}`}
        className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border border-[#E2E5E9] bg-[#F5F6F8] text-[#94A3B8]"
      >
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#E2E5E9] border-t-[#599BC9]" />
      </div>
    );
  }

  if (signedUrlQuery.error || !signedUrl) {
    return (
      <button
        type="button"
        onClick={() => onPreview(attachment)}
        aria-label={`Preview ${attachment.file_name}`}
        className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border border-[#E2E5E9] bg-[#F8F9FB] text-[#599BC9] hover:bg-[#E6F2FA] cursor-pointer"
      >
        <ImageIcon className="h-5 w-5" aria-hidden="true" />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onPreview(attachment)}
      aria-label={`Preview ${attachment.file_name}`}
      className="group relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-[#E2E5E9] bg-[#F8F9FB] focus:outline-none focus:ring-2 focus:ring-[#619DBF]/40 cursor-pointer"
    >
      <img
        src={signedUrl}
        alt={attachment.file_name || 'Image thumbnail'}
        className="h-full w-full object-cover transition-transform duration-150 group-hover:scale-105"
      />
    </button>
  );
}

export function AttachmentsSection({
  entityType,
  entityId,
  canView = true,
  canContribute = false,
}) {
  const { showToast } = useToast();
  const fileInputRef = useRef(null);

  const attachmentsQuery = useAttachmentsQuery({
    entityType,
    entityId,
    enabled: Boolean(canView && entityId),
  });
  const uploadMutation = useUploadAttachmentMutation({ entityType, entityId });
  const addLinkMutation = useAddLinkMutation({ entityType, entityId });
  const downloadMutation = useFetchDownloadUrlMutation();

  const [isUploadingBatch, setIsUploadingBatch] = useState(false);
  const [uploadErrors, setUploadErrors] = useState([]);

  const [isLinkFormOpen, setIsLinkFormOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const [linkTitle, setLinkTitle] = useState('');
  const [linkErrors, setLinkErrors] = useState({});
  const [linkSubmitError, setLinkSubmitError] = useState('');

  const [previewAttachment, setPreviewAttachment] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);

  const attachments = attachmentsQuery.data || [];
  const isUploading = isUploadingBatch || uploadMutation.isPending;

  const handleFileSelection = async (event) => {
    const selectedFiles = Array.from(event.target.files || []);
    event.target.value = '';
    if (selectedFiles.length === 0 || isUploading) return;

    setUploadErrors([]);
    const validFiles = [];
    const failures = [];

    for (const file of selectedFiles) {
      const check = validateAttachmentFile(file);
      if (!check.valid) {
        failures.push({
          name: file?.name || 'Unnamed file',
          reason: check.error,
        });
      } else {
        validFiles.push(file);
      }
    }

    let uploadedCount = 0;
    if (validFiles.length > 0) {
      setIsUploadingBatch(true);
      try {
        for (const file of validFiles) {
          const formData = new FormData();
          formData.append('file', file);
          try {
            await uploadMutation.mutateAsync(formData);
            uploadedCount += 1;
          } catch (err) {
            failures.push({
              name: file.name,
              reason: err?.message || 'Upload failed.',
            });
          }
        }
      } finally {
        setIsUploadingBatch(false);
      }
    }

    if (failures.length > 0) {
      setUploadErrors(failures);
    }

    if (uploadedCount > 0 && failures.length === 0) {
      showToast({
        variant: 'success',
        title: uploadedCount === 1 ? 'File uploaded' : `${uploadedCount} files uploaded`,
        description: 'Attachment saved successfully.',
      });
    } else if (uploadedCount > 0 && failures.length > 0) {
      showToast({
        variant: 'error',
        title: `${uploadedCount} uploaded, ${failures.length} failed`,
        description: 'Review the upload errors below.',
      });
    } else if (failures.length > 0) {
      showToast({
        variant: 'error',
        title: 'Upload failed',
        description: failures[0].reason,
      });
    }
  };

  const handleAddLinkSubmit = async (event) => {
    event.preventDefault();
    if (addLinkMutation.isPending) return;
    setLinkErrors({});
    setLinkSubmitError('');

    const urlCheck = validateExternalLink(linkUrl);
    const errors = {};
    if (!urlCheck.valid) {
      errors.url = urlCheck.error;
    }
    if (linkTitle.trim().length > 255) {
      errors.title = 'Title must not exceed 255 characters.';
    }

    if (Object.keys(errors).length > 0) {
      setLinkErrors(errors);
      return;
    }

    const payload = {
      url: urlCheck.url,
      ...(linkTitle.trim() ? { title: linkTitle.trim() } : {}),
    };

    try {
      await addLinkMutation.mutateAsync(payload);
      setLinkUrl('');
      setLinkTitle('');
      setIsLinkFormOpen(false);
      showToast({
        variant: 'success',
        title: 'External link added',
        description: 'Web link attached successfully.',
      });
    } catch (err) {
      const msg = err?.message || 'Unable to add web link.';
      setLinkSubmitError(msg);
      showToast({
        variant: 'error',
        title: 'Link creation failed',
        description: msg,
      });
    }
  };

  const handleDownload = async (attachment) => {
    if (!attachment?.id || attachment.attachment_type === 'link') {
      showToast({
        variant: 'error',
        title: 'Download unavailable',
        description: 'External web links open directly in a new tab.',
      });
      return;
    }

    setDownloadingId(attachment.id);
    try {
      const result = await downloadMutation.mutateAsync(attachment.id);
      const signedUrl = result?.signedUrl;
      if (!signedUrl) {
        throw new Error('Download URL was not returned by the server.');
      }

      const anchor = document.createElement('a');
      anchor.href = signedUrl;
      anchor.download = attachment.file_name || 'download';
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();

      showToast({
        variant: 'success',
        title: 'Download started',
        description: attachment.file_name || 'Attachment ready.',
      });
    } catch (err) {
      showToast({
        variant: 'error',
        title: 'Download failed',
        description: err?.message || 'Unable to retrieve file download link.',
      });
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <section
      aria-label="Attachments and Web Links"
      className="rounded-[12px] border border-[#E2E5E9] bg-white p-5 shadow-[var(--shadow-card)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E5E9] pb-3.5">
        <div className="flex items-start gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F1EAF7] text-[#9872B4]">
            <Paperclip className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h3 className="text-[15px] font-bold text-[#17212B]">
              Attachments &amp; Web Links
              {canView && !attachmentsQuery.isLoading ? ` (${attachments.length})` : ''}
            </h3>
            <p className="text-xs text-[#64748B]">
              JPEG, PNG, WEBP, PDF, TXT, DOC, or DOCX up to 10 MB, plus HTTP/HTTPS links.
            </p>
          </div>
        </div>

        {canView && canContribute && (
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept={ACCEPT_ATTR}
              disabled={isUploading}
              onChange={handleFileSelection}
              aria-label="Select files to upload"
              className="sr-only"
            />
            <Button
              type="button"
              variant="primary"
              size="sm"
              disabled={isUploading}
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isUploading ? 'Uploading...' : 'Upload Files'}</span>
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={addLinkMutation.isPending}
              onClick={() => {
                setIsLinkFormOpen((prev) => !prev);
                setLinkErrors({});
                setLinkSubmitError('');
              }}
            >
              <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isLinkFormOpen ? 'Cancel Link' : 'Add Link'}</span>
            </Button>
          </div>
        )}
      </div>

      {!canView ? (
        <p className="mt-4 text-xs text-[#64748B]">
          Attachments are restricted to authorized participants.
        </p>
      ) : (
        <div className="mt-4 space-y-4">
          {!canContribute && (
            <p className="rounded-lg border border-[#E2E5E9] bg-[#F8F9FB] px-3 py-2 text-xs text-[#64748B]">
              Read-only access: you can view, preview, and download existing attachments on this item.
            </p>
          )}

          {uploadErrors.length > 0 && (
            <div
              role="alert"
              className="rounded-lg border border-[#F3C5C5] bg-[#FBEAEA] p-3 text-xs text-[#8E2F2F]"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <div className="space-y-1">
                    <p className="font-semibold">
                      Some files could not be uploaded:
                    </p>
                    <ul className="list-disc pl-4 space-y-0.5">
                      {uploadErrors.map((err, idx) => (
                        <li key={`${err.name}-${idx}`}>
                          <span className="font-medium">{err.name}:</span>{' '}
                          {err.reason}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setUploadErrors([])}
                  className="text-[11px] font-semibold underline hover:no-underline cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}

          {canContribute && isLinkFormOpen && (
            <form
              onSubmit={handleAddLinkSubmit}
              noValidate
              className="rounded-[10px] border border-[#E2E5E9] bg-[#F8F9FB] p-4 space-y-3"
            >
              {linkSubmitError && (
                <div
                  role="alert"
                  className="rounded-lg border border-[#F3C5C5] bg-[#FBEAEA] px-3 py-2 text-xs font-medium text-[#8E2F2F]"
                >
                  {linkSubmitError}
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Input
                  id={`external-link-url-${entityId}`}
                  type="url"
                  label="Web URL *"
                  placeholder="https://example.com/documentation"
                  value={linkUrl}
                  onChange={(e) => {
                    setLinkUrl(e.target.value);
                    if (linkErrors.url) {
                      setLinkErrors((p) => ({ ...p, url: '' }));
                    }
                  }}
                  error={linkErrors.url}
                  disabled={addLinkMutation.isPending}
                />
                <Input
                  id={`external-link-title-${entityId}`}
                  type="text"
                  label="Link Title (Optional)"
                  placeholder="e.g., Error log dashboard"
                  maxLength={255}
                  value={linkTitle}
                  onChange={(e) => {
                    setLinkTitle(e.target.value);
                    if (linkErrors.title) {
                      setLinkErrors((p) => ({ ...p, title: '' }));
                    }
                  }}
                  error={linkErrors.title}
                  disabled={addLinkMutation.isPending}
                />
              </div>

              <div className="flex items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={addLinkMutation.isPending}
                  onClick={() => {
                    setIsLinkFormOpen(false);
                    setLinkErrors({});
                    setLinkSubmitError('');
                  }}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={addLinkMutation.isPending}
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {addLinkMutation.isPending ? 'Adding Link...' : 'Save Link'}
                  </span>
                </Button>
              </div>
            </form>
          )}

          {attachmentsQuery.isLoading ? (
            <LoadingState message="Loading attachments..." rows={2} />
          ) : attachmentsQuery.error ? (
            <ErrorState
              title="Unable to load attachments"
              message={
                attachmentsQuery.error?.message ||
                'Failed to retrieve attachments and links.'
              }
              onRetry={attachmentsQuery.refetch}
            />
          ) : attachments.length === 0 ? (
            <EmptyState
              icon={Paperclip}
              title="No attachments or links yet"
              description={
                canContribute
                  ? 'Upload supporting files, screenshots, or attach external HTTP/HTTPS links.'
                  : 'No files or web links have been attached to this item.'
              }
            />
          ) : (
            <ul className="divide-y divide-[#EEF1F4]">
              {attachments.map((item) => {
                const isLink = item.attachment_type === 'link';
                const isImage = !isLink && isImageMimeType(item.file_type);
                const sizeText = formatFileSize(item.file_size);

                return (
                  <li
                    key={item.id}
                    className="flex flex-col gap-3 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 flex-1 items-start gap-3">
                      {isImage ? (
                        <ImageThumbnail
                          attachment={item}
                          onPreview={setPreviewAttachment}
                        />
                      ) : isLink ? (
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#D4E3EE] bg-[#E6F2FA] text-[#3477A3]">
                          <Link2 className="h-5 w-5" aria-hidden="true" />
                        </div>
                      ) : (
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#E2E5E9] bg-[#F5F6F8] text-[#475569]">
                          <FileText className="h-5 w-5" aria-hidden="true" />
                        </div>
                      )}

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="truncate text-sm font-semibold text-[#17212B]">
                            {item.file_name || item.link_url || 'Attachment'}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                              isLink
                                ? 'bg-[#E6F2FA] text-[#3477A3]'
                                : isImage
                                  ? 'bg-[#F1EAF7] text-[#7A5498]'
                                  : 'bg-[#F1F5F9] text-[#475569]'
                            }`}
                          >
                            {isLink
                              ? 'Web Link'
                              : getAttachmentMimeLabel(item.file_type)}
                          </span>
                        </div>

                        {isLink && item.link_url && (
                          <p className="truncate text-xs text-[#3B82B0]">
                            {item.link_url}
                          </p>
                        )}

                        <p className="text-[11px] text-[#64748B]">
                          {!isLink && sizeText ? `${sizeText} • ` : ''}
                          {item.uploaded_by_name
                            ? `Added by ${item.uploaded_by_name}`
                            : 'Added'}
                          {item.created_at
                            ? ` • ${formatDateTime(item.created_at)}`
                            : ''}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      {isLink ? (
                        <a
                          href={item.link_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E5E9] bg-white px-2.5 py-1.5 text-xs font-medium text-[#203F50] hover:bg-[#F8F9FB] transition-colors"
                        >
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Open Link</span>
                        </a>
                      ) : (
                        <>
                          {isImage && (
                            <Button
                              type="button"
                              variant="secondary"
                              size="sm"
                              onClick={() => setPreviewAttachment(item)}
                            >
                              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Preview</span>
                            </Button>
                          )}
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            disabled={downloadingId === item.id}
                            onClick={() => handleDownload(item)}
                          >
                            <Download className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>
                              {downloadingId === item.id
                                ? 'Fetching...'
                                : 'Download'}
                            </span>
                          </Button>
                        </>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}

      <ImagePreviewModal
        isOpen={Boolean(previewAttachment)}
        onClose={() => setPreviewAttachment(null)}
        attachment={previewAttachment}
        onDownload={handleDownload}
        isDownloading={
          Boolean(previewAttachment) && downloadingId === previewAttachment.id
        }
      />
    </section>
  );
}
