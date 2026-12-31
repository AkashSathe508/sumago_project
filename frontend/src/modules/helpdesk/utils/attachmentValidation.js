export const ALLOWED_ATTACHMENT_MIME_TYPES = Object.freeze([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
  'text/plain',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);

export const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024; // 10 MB

export const ACCEPT_ATTR = ALLOWED_ATTACHMENT_MIME_TYPES.join(',');

const MIME_LABELS = {
  'image/jpeg': 'JPEG image',
  'image/png': 'PNG image',
  'image/webp': 'WEBP image',
  'application/pdf': 'PDF document',
  'text/plain': 'Text file',
  'application/msword': 'Word document (.doc)',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
    'Word document (.docx)',
};

export function isImageMimeType(fileType) {
  return ['image/jpeg', 'image/png', 'image/webp'].includes(
    String(fileType || '').toLowerCase()
  );
}

export function getAttachmentMimeLabel(fileType) {
  const key = String(fileType || '').toLowerCase();
  return MIME_LABELS[key] || fileType || 'File';
}

export function formatFileSize(bytes) {
  if (bytes === null || bytes === undefined || Number.isNaN(Number(bytes))) {
    return '';
  }
  const num = Number(bytes);
  if (num < 1024) return `${num} B`;
  const kb = num / 1024;
  if (kb < 1024) return `${kb.toFixed(kb >= 100 ? 0 : 1)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(mb >= 10 ? 1 : 2)} MB`;
}

export function validateAttachmentFile(file) {
  if (!file || typeof file !== 'object') {
    return { valid: false, error: 'Please select a file to upload.' };
  }

  const mimeType = String(file.type || '').toLowerCase();
  if (!ALLOWED_ATTACHMENT_MIME_TYPES.includes(mimeType)) {
    return {
      valid: false,
      error:
        'Unsupported file type. Allowed formats: JPEG, PNG, WEBP, PDF, TXT, DOC, or DOCX.',
    };
  }

  if (typeof file.size !== 'number' || file.size > MAX_ATTACHMENT_BYTES) {
    return {
      valid: false,
      error: 'File size exceeds the 10 MB maximum limit.',
    };
  }

  return { valid: true, error: null };
}

export function validateExternalLink(url) {
  if (typeof url !== 'string' || !url.trim()) {
    return { valid: false, url: null, error: 'Please enter a web link URL.' };
  }

  const trimmed = url.trim();
  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      valid: false,
      url: null,
      error: 'Enter a valid URL including http:// or https://.',
    };
  }

  if (!['http:', 'https:'].includes(parsed.protocol)) {
    return {
      valid: false,
      url: null,
      error: 'External links must start with http:// or https://.',
    };
  }

  return { valid: true, url: parsed.toString(), error: null };
}
