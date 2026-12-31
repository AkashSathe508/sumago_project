import { assertValidUUID, createHttpError, parseStrictDate, validateAllowedFields } from "../utils/validation.js";
import {
  DATE_TYPES,
  EXAM_CATEGORIES,
  EXAM_STATUSES,
  addDaysToDateStr,
  assertNonEmptyString,
  assertValidHttpUrl,
  calculateLevel,
  getLevelRecommendation,
  getTodayIST,
  parsePagination,
  parsePositiveInt,
  resolveLang,
} from "../utils/examValidation.js";
import {
  deleteExamById,
  deleteExamDateById,
  deleteFollow,
  fetchStudentDashboardData,
  fetchStudentSummaryData,
  findCalendarDates,
  findClosingSoonDates,
  findDatesByExamId,
  findExamByIdAnyStatus,
  findExamDateById,
  findExamDatesAdmin,
  findExamsAdmin,
  findPublishedExamById,
  findPublishedExams,
  getExamDependencyCounts,
  insertExam,
  insertExamDate,
  insertFollow,
  updateExamById,
  updateExamDateById,
} from "../models/exam.model.js";

const ALLOWED_EXAM_FIELDS = [
  "name",
  "name_mr",
  "short_name",
  "category",
  "conducted_by",
  "eligibility",
  "eligibility_mr",
  "age_limit",
  "pattern",
  "pattern_mr",
  "syllabus",
  "syllabus_mr",
  "selection_process",
  "selection_process_mr",
  "fees",
  "official_link",
  "status",
];

const localizeExam = (row, lang) => {
  if (!row || lang !== "mr") return row;
  return {
    ...row,
    name: row.name_mr || row.name,
    eligibility: row.eligibility_mr || row.eligibility,
    pattern: row.pattern_mr || row.pattern,
    syllabus: row.syllabus_mr || row.syllabus,
    selection_process: row.selection_process_mr || row.selection_process,
  };
};

export const listPublishedExamsService = async (query) => {
  const { page, limit, offset } = parsePagination(query);
  const lang = resolveLang(query);

  let category = null;
  if (query.category) {
    category = String(query.category).trim();
    if (!EXAM_CATEGORIES.includes(category)) {
      throw createHttpError(
        400,
        `Invalid category. Must be one of: ${EXAM_CATEGORIES.join(", ")}`
      );
    }
  }

  const q = query.q ? String(query.q).trim() : null;
  const { rows, total } = await findPublishedExams({ category, q, limit, offset });

  return {
    items: rows.map((r) => localizeExam(r, lang)),
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit) || 0,
  };
};

export const getPublishedExamDetailsService = async (examId, query = {}) => {
  const id = assertValidUUID(examId, "exam ID");
  const lang = resolveLang(query);

  const exam = await findPublishedExamById(id);
  if (!exam) {
    throw createHttpError(404, "Exam not found");
  }

  const dates = await findDatesByExamId(id);
  return {
    ...localizeExam(exam, lang),
    dates: dates.map((d) => ({
      ...d,
      date: typeof d.date === "string" ? d.date : d.date.toISOString().slice(0, 10),
    })),
  };
};

export const listCalendarDatesService = async (query) => {
  const today = getTodayIST();
  const lang = resolveLang(query);
  let startDate = today;
  let endDate = null;

  if (query.month !== undefined || query.year !== undefined) {
    const year = query.year
      ? parsePositiveInt(query.year, "year")
      : Number(today.slice(0, 4));
    const month = query.month ? parsePositiveInt(query.month, "month") : null;

    if (month && (month < 1 || month > 12)) {
      throw createHttpError(400, "Invalid month. Must be between 1 and 12");
    }

    if (month) {
      startDate = `${year}-${String(month).padStart(2, "0")}-01`;
      const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
      endDate = `${year}-${String(month).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;
    } else {
      startDate = `${year}-01-01`;
      endDate = `${year}-12-31`;
    }
  }

  const rows = await findCalendarDates({ startDate, endDate });
  return rows.map((r) => ({
    ...r,
    exam_name: lang === "mr" ? r.exam_name_mr || r.exam_name : r.exam_name,
  }));
};

export const listClosingSoonService = async (query) => {
  const today = getTodayIST();
  const lang = resolveLang(query);
  const days = query.days !== undefined ? parsePositiveInt(query.days, "days") : 7;
  const clampedDays = Math.min(days, 90);
  const endDate = addDaysToDateStr(today, clampedDays);

  const rows = await findClosingSoonDates({ today, endDate });
  return rows.map((r) => ({
    ...r,
    exam_name: lang === "mr" ? r.exam_name_mr || r.exam_name : r.exam_name,
  }));
};

export const listExamsAdminService = async (query) => {
  const { page, limit, offset } = parsePagination(query);

  let category = null;
  if (query.category) {
    category = String(query.category).trim();
    if (!EXAM_CATEGORIES.includes(category)) {
      throw createHttpError(
        400,
        `Invalid category. Must be one of: ${EXAM_CATEGORIES.join(", ")}`
      );
    }
  }

  let status = null;
  if (query.status) {
    status = String(query.status).trim().toLowerCase();
    if (!EXAM_STATUSES.includes(status)) {
      throw createHttpError(400, `status must be draft or published`);
    }
  }

  const q = query.q ? String(query.q).trim() : null;
  const { rows, total } = await findExamsAdmin({ category, status, q, limit, offset });

  return {
    items: rows,
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit) || 0,
  };
};

export const getExamAdminByIdService = async (examId) => {
  const id = assertValidUUID(examId, "exam ID");
  const exam = await findExamByIdAnyStatus(id);
  if (!exam) {
    throw createHttpError(404, "Exam not found");
  }
  const dates = await findDatesByExamId(id);
  return {
    ...exam,
    dates: dates.map((d) => ({
      ...d,
      date: typeof d.date === "string" ? d.date : d.date.toISOString().slice(0, 10),
    })),
  };
};

export const deleteExamAdminService = async (examId) => {
  const id = assertValidUUID(examId, "exam ID");
  const existing = await findExamByIdAnyStatus(id);
  if (!existing) {
    throw createHttpError(404, "Exam not found");
  }

  const deps = await getExamDependencyCounts(id);
  const blockers = [];
  if (deps.follows > 0) blockers.push(`${deps.follows} follow(s)`);
  if (deps.dates > 0) blockers.push(`${deps.dates} date(s)`);
  if (deps.notes > 0) blockers.push(`${deps.notes} note(s)`);
  if (deps.videos > 0) blockers.push(`${deps.videos} video(s)`);
  if (deps.questions > 0) blockers.push(`${deps.questions} question(s)`);
  if (deps.tests > 0) blockers.push(`${deps.tests} test(s)`);

  if (blockers.length > 0) {
    throw createHttpError(
      409,
      `Cannot delete exam with linked records (${blockers.join(", ")}). Unpublish it instead.`
    );
  }

  await deleteExamById(id);
  return { deleted: true, id };
};

export const listExamDatesAdminService = async (query) => {
  const { page, limit, offset } = parsePagination(query);
  const examId = query.exam_id ? assertValidUUID(query.exam_id, "exam_id") : null;

  let dateType = null;
  if (query.date_type) {
    dateType = String(query.date_type).trim();
    if (!DATE_TYPES.includes(dateType)) {
      throw createHttpError(400, `date_type must be one of: ${DATE_TYPES.join(", ")}`);
    }
  }

  let startDate = null;
  let endDate = null;
  if (query.month !== undefined || query.year !== undefined) {
    const today = getTodayIST();
    const year = query.year
      ? parsePositiveInt(query.year, "year")
      : Number(today.slice(0, 4));
    const month = query.month ? parsePositiveInt(query.month, "month") : null;
    if (month && (month < 1 || month > 12)) {
      throw createHttpError(400, "Invalid month. Must be between 1 and 12");
    }
    if (month) {
      startDate = `${year}-${String(month).padStart(2, "0")}-01`;
      const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
      endDate = `${year}-${String(month).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;
    } else {
      startDate = `${year}-01-01`;
      endDate = `${year}-12-31`;
    }
  }

  const { rows, total } = await findExamDatesAdmin({
    examId,
    dateType,
    startDate,
    endDate,
    limit,
    offset,
  });

  return {
    items: rows,
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit) || 0,
  };
};

export const getExamDateAdminByIdService = async (dateId) => {
  const id = assertValidUUID(dateId, "exam date ID");
  const dateRow = await findExamDateById(id);
  if (!dateRow) {
    throw createHttpError(404, "Exam date not found");
  }
  return dateRow;
};

export const deleteExamDateAdminService = async (dateId) => {
  const id = assertValidUUID(dateId, "exam date ID");
  const existing = await findExamDateById(id);
  if (!existing) {
    throw createHttpError(404, "Exam date not found");
  }
  await deleteExamDateById(id);
  return { deleted: true, id };
};

export const createExamService = async (body) => {
  const data = validateAllowedFields(body, ALLOWED_EXAM_FIELDS, { requireNonEmpty: true });

  const name = assertNonEmptyString(data.name, "name");
  if (!EXAM_CATEGORIES.includes(data.category)) {
    throw createHttpError(
      400,
      `category must be one of: ${EXAM_CATEGORIES.join(", ")}`
    );
  }
  if (data.status !== undefined && !EXAM_STATUSES.includes(data.status)) {
    throw createHttpError(400, `status must be draft or published`);
  }
  if (data.official_link !== undefined && data.official_link !== null && data.official_link !== "") {
    assertValidHttpUrl(data.official_link, "official_link");
  }

  return insertExam({
    ...data,
    name,
    status: data.status || "draft",
  });
};

export const updateExamService = async (examId, body) => {
  const id = assertValidUUID(examId, "exam ID");
  const existing = await findExamByIdAnyStatus(id);
  if (!existing) {
    throw createHttpError(404, "Exam not found");
  }

  const data = validateAllowedFields(body, ALLOWED_EXAM_FIELDS, { requireNonEmpty: true });

  if (data.name !== undefined) {
    data.name = assertNonEmptyString(data.name, "name");
  }
  if (data.category !== undefined && !EXAM_CATEGORIES.includes(data.category)) {
    throw createHttpError(
      400,
      `category must be one of: ${EXAM_CATEGORIES.join(", ")}`
    );
  }
  if (data.status !== undefined && !EXAM_STATUSES.includes(data.status)) {
    throw createHttpError(400, `status must be draft or published`);
  }
  if (data.official_link !== undefined && data.official_link !== null && data.official_link !== "") {
    data.official_link = assertValidHttpUrl(data.official_link, "official_link");
  }

  return updateExamById(id, data);
};

export const createExamDateService = async (body) => {
  const data = validateAllowedFields(
    body,
    ["exam_id", "date_type", "date", "official_link"],
    { requireNonEmpty: true }
  );

  const examId = assertValidUUID(data.exam_id, "exam_id");
  const exam = await findExamByIdAnyStatus(examId);
  if (!exam) {
    throw createHttpError(404, "Exam not found");
  }

  if (!DATE_TYPES.includes(data.date_type)) {
    throw createHttpError(400, `date_type must be one of: ${DATE_TYPES.join(", ")}`);
  }

  const validDate = parseStrictDate(data.date, "date");
  const officialLink = assertValidHttpUrl(data.official_link, "official_link");

  return insertExamDate({
    exam_id: examId,
    date_type: data.date_type,
    date: validDate,
    official_link: officialLink,
  });
};

export const updateExamDateService = async (dateId, body) => {
  const id = assertValidUUID(dateId, "exam date ID");
  const existing = await findExamDateById(id);
  if (!existing) {
    throw createHttpError(404, "Exam date not found");
  }

  const data = validateAllowedFields(
    body,
    ["exam_id", "date_type", "date", "official_link"],
    { requireNonEmpty: true }
  );

  if (data.exam_id !== undefined) {
    const examId = assertValidUUID(data.exam_id, "exam_id");
    const exam = await findExamByIdAnyStatus(examId);
    if (!exam) {
      throw createHttpError(404, "Exam not found");
    }
    data.exam_id = examId;
  }

  if (data.date_type !== undefined && !DATE_TYPES.includes(data.date_type)) {
    throw createHttpError(400, `date_type must be one of: ${DATE_TYPES.join(", ")}`);
  }

  if (data.date !== undefined) {
    data.date = parseStrictDate(data.date, "date");
  }

  if (data.official_link !== undefined) {
    data.official_link = assertValidHttpUrl(data.official_link, "official_link");
  }

  const dateChanged = data.date !== undefined && data.date !== existing.date;
  return updateExamDateById(id, data, { clearReminders: dateChanged });
};

export const followExamService = async (userId, examId) => {
  const validExamId = assertValidUUID(examId, "exam ID");
  const exam = await findPublishedExamById(validExamId);
  if (!exam) {
    throw createHttpError(404, "Exam not found");
  }
  return insertFollow(userId, validExamId);
};

export const unfollowExamService = async (userId, examId) => {
  const validExamId = assertValidUUID(examId, "exam ID");
  return deleteFollow(userId, validExamId);
};

export const getStudentDashboardService = async (userId, query = {}) => {
  const today = getTodayIST();
  const lang = resolveLang(query);
  const { followedExams, recentResults, stats } = await fetchStudentDashboardData(userId, today);

  const overallLevel =
    stats.tests_taken > 0 ? calculateLevel(stats.average_percentage) : null;

  return {
    followed_exams: followedExams.map((e) => ({
      id: e.id,
      name: lang === "mr" ? e.name_mr || e.name : e.name,
      short_name: e.short_name,
      category: e.category,
      next_date: e.next_date
        ? {
            date_type: e.next_date_type,
            date: e.next_date,
            official_link: e.next_official_link,
          }
        : null,
      days_left: e.days_left,
    })),
    recent_results: recentResults.map((r) => ({
      ...r,
      test_title: lang === "mr" ? r.test_title_mr || r.test_title : r.test_title,
      percentage:
        r.total > 0 ? Number(((r.correct / r.total) * 100).toFixed(2)) : 0,
    })),
    tests_taken: stats.tests_taken,
    average_percentage:
      stats.tests_taken > 0 ? Number(stats.average_percentage.toFixed(2)) : null,
    average_level: overallLevel,
    recommendation: overallLevel ? getLevelRecommendation(overallLevel) : null,
  };
};

export const getStudentSummaryService = async (userId) => {
  const today = getTodayIST();
  const sevenDaysLater = addDaysToDateStr(today, 7);
  return fetchStudentSummaryData(userId, today, sevenDaysLater);
};
