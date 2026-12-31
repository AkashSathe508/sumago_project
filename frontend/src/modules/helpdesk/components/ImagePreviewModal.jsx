import { Download, Image as ImageIcon } from 'lucide-react';
import { Button } from '../../../common/Button';
import { ErrorState } from '../../../common/ErrorState';
import { LoadingState } from '../../../common/LoadingState';
import { Modal } from '../../../common/Modal';
import { useAttachmentSignedUrlQuery } from '../hooks/useHelpdeskQueries';
import {
  formatFileSize,
  getAttachmentMimeLabel,
  isImageMimeType,
} from '../utils/attachmentValidation';

export function ImagePreviewModal({
  isOpen,
  onClose,
  attachment,
  onDownload,
  isDownloading = false,
}) {
  const isValidImage = Boolean(
    attachment?.id &&
      attachment?.attachment_type !== 'link' &&
      isImageMimeType(attachment?.file_type)
  );

  const signedUrlQuery = useAttachmentSignedUrlQuery(attachment?.id, {
    enabled: Boolean(isOpen && isValidImage),
  });

  const signedUrl = signedUrlQuery.data?.signedUrl || '';
  const sizeLabel = formatFileSize(attachment?.file_size);
  const subtitleParts = [
    getAttachmentMimeLabel(attachment?.file_type),
    sizeLabel,
  ].filter(Boolean);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={attachment?.file_name || 'Image Preview'}
      subtitle={subtitleParts.join(' • ') || undefined}
      maxWidthClass="max-w-3xl"
      footer={
        <>
          {isValidImage && onDownload && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={isDownloading}
              onClick={() => onDownload(attachment)}
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isDownloading ? 'Preparing...' : 'Download'}</span>
            </Button>
          )}
          <Button type="button" variant="primary" size="sm" onClick={onClose}>
            Close
          </Button>
        </>
      }
    >
      {!attachment || !isValidImage ? (
        <ErrorState
          title="Preview unavailable"
          message="This attachment is missing or is not a supported image (JPEG, PNG, WEBP)."
        />
      ) : signedUrlQuery.isLoading ? (
        <LoadingState message="Loading full-size image preview..." rows={3} />
      ) : signedUrlQuery.error ? (
        <ErrorState
          title="Unable to load image preview"
          message={
            signedUrlQuery.error?.message ||
            'Failed to retrieve signed preview URL.'
          }
          onRetry={signedUrlQuery.refetch}
        />
      ) : !signedUrl ? (
        <ErrorState
          title="Preview URL missing"
          message="The server did not return a valid image preview URL."
          onRetry={signedUrlQuery.refetch}
        />
      ) : (
        <div className="flex flex-col items-center justify-center rounded-[10px] border border-[#E2E5E9] bg-[#F8F9FB] p-3">
          <img
            src={signedUrl}
            alt={attachment.file_name || 'Attachment preview'}
            className="max-h-[65vh] w-auto max-w-full rounded-lg object-contain"
          />
          {attachment.uploaded_by_name && (
            <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] text-[#64748B]">
              <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Uploaded by {attachment.uploaded_by_name}</span>
            </p>
          )}
        </div>
      )}
    </Modal>
  );
}
