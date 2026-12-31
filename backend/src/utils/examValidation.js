import sanitizeHtmlLib from "sanitize-html";
import { createHttpError, parseStrictDate } from "./validation.js";

export const EXAM_CATEGORIES = [
  "State",
  "Central",
  "Banking",
  "Railway",
  "Police",
  "Teaching",
];

export const EXAM_STATUSES = ["draft", "published"];
export const DATE_TYPES = [
  "notification",
  "form_start",
  "last_date",
  "admit_card",
  "exam",
  "result",
];
export const DIFFICULTIES = ["easy", "medium", "hard"];
export const TEST_TYPES = ["mini", "mock", "daily"];
export const GK_CATEGORIES = ["national", "state", "sports", "science", "economy"];
export const QUESTION_OPTIONS = ["A", "B", "C", "D"];

export const parsePagination = (query = {}) => {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const rawLimit = parseInt(query.limit, 10) || 10;
  const limit = Math.min(Math.max(rawLimit, 1), 50);
  const offset = (page - 1) * limit;
  return { page, limit, offset };
};

export const getTodayIST = () => {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
};

export const addDaysToDateStr = (dateStr, days) => {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
};

export const parsePositiveInt = (value, label = "value") => {
  const num = Number(value);
  if (!Number.isInteger(num) || num <= 0) {
    throw createHttpError(400, `Invalid ${label}. Must be a positive integer`);
  }
  return num;
};

export const assertNonEmptyString = (value, label = "field") => {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw createHttpError(400, `${label} is required`);
  }
  return value.trim();
};

export const assertValidHttpUrl = (value, label = "URL") => {
  const trimmed = assertNonEmptyString(value, label);
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      throw new Error("Invalid protocol");
    }
    return trimmed;
  } catch {
    throw createHttpError(400, `${label} must be a valid http or https URL`);
  }
};

export const extractYouTubeId = (url) => {
  if (typeof url !== "string") return null;
  const pattern =
    /^(?:https?:\/\/)?(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})(?:[?&#/].*)?$/;
  const match = url.trim().match(pattern);
  return match ? match[1] : null;
};

export const assertValidYouTubeUrl = (url) => {
  const trimmed = assertNonEmptyString(url, "youtube_url");
  const youtubeId = extractYouTubeId(trimmed);
  if (!youtubeId) {
    throw createHttpError(
      400,
      "Invalid youtube_url. Supported formats: youtube.com/watch?v=, youtu.be/, or youtube.com/shorts/"
    );
  }
  return { youtubeUrl: trimmed, youtubeId };
};

export const sanitizeHtml = (input) => {
  if (typeof input !== "string") return "";
  return sanitizeHtmlLib(input, {
    allowedTags: [
      "p", "br", "b", "i", "em", "strong", "u", "s",
      "ul", "ol", "li", "blockquote",
      "h1", "h2", "h3", "h4", "h5", "h6",
      "a", "code", "pre", "hr",
      "table", "thead", "tbody", "tr", "th", "td",
    ],
    allowedAttributes: {
      a: ["href", "title", "target", "rel"],
    },
    allowedSchemes: ["http", "https", "mailto"],
    disallowedTagsMode: "discard",
  }).trim();
};

export const validateQuestionPayload = (data, isPartial = false) => {
  if (!isPartial || data.question !== undefined) {
    assertNonEmptyString(data.question, "question");
  }

  const optionKeys = ["option_a", "option_b", "option_c", "option_d"];
  const hasAnyOption = optionKeys.some((k) => data[k] !== undefined);
  if (!isPartial || hasAnyOption) {
    const values = optionKeys.map((k) =>
      data[k] === undefined || data[k] === null ? "" : String(data[k]).trim()
    );
    if (values.some((v) => v.length === 0)) {
      throw createHttpError(
        400,
        "All 4 options (option_a, option_b, option_c, option_d) are required and non-empty"
      );
    }
    const uniqueCount = new Set(values.map((v) => v.toLowerCase())).size;
    if (uniqueCount !== 4) {
      throw createHttpError(400, "All 4 options must be different from each other");
    }
  }

  if (!isPartial || data.correct_option !== undefined) {
    const opt = String(data.correct_option || "").trim().toUpperCase();
    if (!QUESTION_OPTIONS.includes(opt)) {
      throw createHttpError(400, "correct_option must be A, B, C, or D");
    }
  }

  if (data.difficulty !== undefined && data.difficulty !== "") {
    const diff = String(data.difficulty).trim().toLowerCase();
    if (!DIFFICULTIES.includes(diff)) {
      throw createHttpError(
        400,
        `difficulty must be one of: ${DIFFICULTIES.join(", ")}`
      );
    }
  }
};

export const calculateLevel = (percentage) => {
  if (percentage < 40) return "Beginner";
  if (percentage <= 70) return "Intermediate";
  return "Advanced";
};

export const getLevelRecommendation = (level) => {
  if (level === "Beginner") return "Read basic notes, watch videos, and retry";
  if (level === "Intermediate") return "Practise weak topics";
  return "Take mock tests";
};

export const resolveLang = (query = {}) => {
  return String(query.lang || "").trim().toLowerCase() === "mr" ? "mr" : "en";
};

export const assertStrictDateParam = (value, label = "date") => {
  return parseStrictDate(value, label);
};
