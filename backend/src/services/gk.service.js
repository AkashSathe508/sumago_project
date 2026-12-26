import { assertValidUUID, createHttpError, parseStrictDate, validateAllowedFields } from "../utils/validation.js";
import {
  GK_CATEGORIES,
  assertNonEmptyString,
  getTodayIST,
  parsePagination,
  resolveLang,
} from "../utils/examValidation.js";
import {
  findGkPostById,
  findGkPosts,
  insertGkPost,
  updateGkPostById,
} from "../models/gk.model.js";

const localizeGk = (row, lang) => {
  if (!row || lang !== "mr") return row;
  return {
    ...row,
    title: row.title_mr || row.title,
    content: row.content_mr || row.content,
  };
};

export const listGkPostsService = async (query) => {
  const { page, limit, offset } = parsePagination(query);
  const lang = resolveLang(query);
  const today = getTodayIST();
  const targetDate = query.date ? parseStrictDate(query.date, "date") : today;

  let category = null;
  if (query.category) {
    category = String(query.category).trim().toLowerCase();
    if (!GK_CATEGORIES.includes(category)) {
      throw createHttpError(
        400,
        `Invalid GK category. Must be one of: ${GK_CATEGORIES.join(", ")}`
      );
    }
  }

  const { rows, total } = await findGkPosts({
    today,
    targetDate,
    category,
    limit,
    offset,
  });

  return {
    items: rows.map((r) => localizeGk(r, lang)),
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit) || 0,
  };
};

export const createGkPostService = async (body) => {
  const data = validateAllowedFields(
    body,
    ["date", "category", "title", "title_mr", "content", "content_mr"],
    { requireNonEmpty: true }
  );

  const date = parseStrictDate(data.date, "date");
  const category = String(data.category || "").trim().toLowerCase();
  if (!GK_CATEGORIES.includes(category)) {
    throw createHttpError(
      400,
      `category must be one of: ${GK_CATEGORIES.join(", ")}`
    );
  }
  const title = assertNonEmptyString(data.title, "title");
  const content = assertNonEmptyString(data.content, "content");

  return insertGkPost({
    date,
    category,
    title,
    title_mr: data.title_mr ?? null,
    content,
    content_mr: data.content_mr ?? null,
  });
};

export const updateGkPostService = async (gkId, body) => {
  const id = assertValidUUID(gkId, "GK post ID");
  const existing = await findGkPostById(id);
  if (!existing) {
    throw createHttpError(404, "GK post not found");
  }

  const data = validateAllowedFields(
    body,
    ["date", "category", "title", "title_mr", "content", "content_mr"],
    { requireNonEmpty: true }
  );

  if (data.date !== undefined) data.date = parseStrictDate(data.date, "date");
  if (data.category !== undefined) {
    data.category = String(data.category).trim().toLowerCase();
    if (!GK_CATEGORIES.includes(data.category)) {
      throw createHttpError(
        400,
        `category must be one of: ${GK_CATEGORIES.join(", ")}`
      );
    }
  }
  if (data.title !== undefined) data.title = assertNonEmptyString(data.title, "title");
  if (data.content !== undefined) data.content = assertNonEmptyString(data.content, "content");

  return updateGkPostById(id, data);
};
