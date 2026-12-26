const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const DATE_ONLY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Create an Error instance with an HTTP statusCode and optional metadata.
 */
export const createHttpError = (statusCode, message, extra = {}) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  Object.assign(error, extra);
  return error;
};

/**
 * Check whether a value is a valid UUID string.
 */
export const isValidUUID = (value) => {
  return typeof value === "string" && UUID_REGEX.test(value.trim());
};

/**
 * Validate a UUID value and throw a 400 error if missing or malformed.
 */
export const assertValidUUID = (value, label = "ID") => {
  if (!isValidUUID(value)) {
    throw createHttpError(400, `Invalid ${label} format`);
  }
  return value.trim();
};

/**
 * Validate a strict YYYY-MM-DD calendar date string.
 */
export const parseStrictDate = (value, label = "date") => {
  if (typeof value !== "string" || !DATE_ONLY_REGEX.test(value.trim())) {
    throw createHttpError(400, `Invalid ${label} format. Use YYYY-MM-DD`);
  }

  const trimmed = value.trim();
  const [year, month, day] = trimmed.split("-").map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));

  if (
    Number.isNaN(parsed.getTime()) ||
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) {
    throw createHttpError(400, `Invalid ${label} calendar value`);
  }

  return trimmed;
};

/**
 * Validate an ISO-8601 date or timestamp string.
 */
export const parseStrictTimestamp = (value, label = "date") => {
  if (typeof value !== "string" || !value.trim()) {
    throw createHttpError(400, `Invalid ${label} format`);
  }

  const trimmed = value.trim();
  if (DATE_ONLY_REGEX.test(trimmed)) {
    return parseStrictDate(trimmed, label);
  }

  if (Number.isNaN(Date.parse(trimmed))) {
    throw createHttpError(400, `Invalid ${label} format`);
  }

  return trimmed;
};

/**
 * Ensure req.body is a plain JSON object (not null, array, or primitive).
 */
export const assertPlainObject = (body, message = "Request body must be a JSON object") => {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw createHttpError(400, message);
  }
  return body;
};

/**
 * Ensure req.body is a non-empty plain object containing only allowed keys.
 */
export const validateAllowedFields = (
  body,
  allowedFields,
  { requireNonEmpty = false } = {}
) => {
  const obj = assertPlainObject(body);
  const keys = Object.keys(obj);

  if (requireNonEmpty && keys.length === 0) {
    throw createHttpError(400, "At least one field is required");
  }

  const invalidFields = keys.filter((field) => !allowedFields.includes(field));
  if (invalidFields.length > 0) {
    throw createHttpError(400, "Invalid fields provided", { invalidFields });
  }

  return obj;
};

/**
 * Validate a non-negative finite number.
 */
export const parseNonNegativeNumber = (value, label = "value") => {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    throw createHttpError(400, `${label} must be a non-negative number`);
  }
  return value;
};

/**
 * Validate an HTTP or HTTPS URL string.
 */
export const parseHttpUrl = (value, label = "URL") => {
  if (typeof value !== "string" || !value.trim()) {
    throw createHttpError(400, `${label} is required`);
  }

  let parsed;
  try {
    parsed = new URL(value.trim());
  } catch {
    throw createHttpError(400, `Invalid ${label} format`);
  }

  if (!["http:", "https:"].includes(parsed.protocol)) {
    throw createHttpError(400, `${label} must use http or https protocol`);
  }

  return parsed.toString();
};

/**
 * Format a Date object or date string as YYYY-MM-DD without UTC timezone shift.
 */
export const formatDateOnly = (value) => {
  if (!value) return null;
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null;
    const year = value.getFullYear();
    const month = String(value.getMonth() + 1).padStart(2, "0");
    const day = String(value.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }
  const str = String(value);
  return DATE_ONLY_REGEX.test(str) ? str : str.slice(0, 10);
};
