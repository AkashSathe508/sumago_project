import ExcelJS from "exceljs";
import { assertValidUUID, createHttpError, isValidUUID, validateAllowedFields } from "../utils/validation.js";
import {
  DIFFICULTIES,
  parsePagination,
  validateQuestionPayload,
} from "../utils/examValidation.js";
import { findExamByIdAnyStatus } from "../models/exam.model.js";
import {
  bulkInsertQuestions,
  deleteQuestionById,
  findQuestionById,
  findQuestionsAdmin,
  insertQuestion,
  isQuestionUsedInTest,
  updateQuestionById,
} from "../models/question.model.js";

export const MAX_EXCEL_ROWS = 1000;

const LOCKED_QUESTION_FIELDS = [
  "option_a",
  "option_b",
  "option_c",
  "option_d",
  "option_a_mr",
  "option_b_mr",
  "option_c_mr",
  "option_d_mr",
  "correct_option",
];

const ALLOWED_QUESTION_FIELDS = [
  "exam_id",
  "topic",
  "question",
  "question_mr",
  "option_a",
  "option_b",
  "option_c",
  "option_d",
  "option_a_mr",
  "option_b_mr",
  "option_c_mr",
  "option_d_mr",
  "correct_option",
  "explanation",
  "explanation_mr",
  "difficulty",
];

export const listQuestionsAdminService = async (query) => {
  const { page, limit, offset } = parsePagination(query);
  const examId = query.exam_id ? assertValidUUID(query.exam_id, "exam_id") : null;
  const topic = query.topic ? String(query.topic).trim() : null;

  let difficulty = null;
  if (query.difficulty) {
    difficulty = String(query.difficulty).trim().toLowerCase();
    if (!DIFFICULTIES.includes(difficulty)) {
      throw createHttpError(400, `difficulty must be one of: ${DIFFICULTIES.join(", ")}`);
    }
  }

  const { rows, total } = await findQuestionsAdmin({
    examId,
    topic,
    difficulty,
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

export const getQuestionAdminByIdService = async (questionId) => {
  const id = assertValidUUID(questionId, "question ID");
  const question = await findQuestionById(id);
  if (!question) {
    throw createHttpError(404, "Question not found");
  }
  return question;
};

export const deleteQuestionAdminService = async (questionId) => {
  const id = assertValidUUID(questionId, "question ID");
  const existing = await findQuestionById(id);
  if (!existing) {
    throw createHttpError(404, "Question not found");
  }
  if (await isQuestionUsedInTest(id)) {
    throw createHttpError(409, "Cannot delete a question used in a test");
  }
  await deleteQuestionById(id);
  return { deleted: true, id };
};

export const createQuestionService = async (body) => {
  const data = validateAllowedFields(body, ALLOWED_QUESTION_FIELDS, { requireNonEmpty: true });

  let examId = null;
  if (data.exam_id !== undefined && data.exam_id !== null && data.exam_id !== "") {
    examId = assertValidUUID(data.exam_id, "exam_id");
    const exam = await findExamByIdAnyStatus(examId);
    if (!exam) throw createHttpError(404, "Exam not found");
  }

  validateQuestionPayload(data, false);

  return insertQuestion({
    ...data,
    exam_id: examId,
    question: data.question.trim(),
    option_a: String(data.option_a).trim(),
    option_b: String(data.option_b).trim(),
    option_c: String(data.option_c).trim(),
    option_d: String(data.option_d).trim(),
    correct_option: String(data.correct_option).trim().toUpperCase(),
    difficulty: data.difficulty ? String(data.difficulty).trim().toLowerCase() : "medium",
  });
};

export const updateQuestionService = async (questionId, body) => {
  const id = assertValidUUID(questionId, "question ID");
  const existing = await findQuestionById(id);
  if (!existing) {
    throw createHttpError(404, "Question not found");
  }

  const data = validateAllowedFields(body, ALLOWED_QUESTION_FIELDS, { requireNonEmpty: true });

  if (data.exam_id !== undefined) {
    if (data.exam_id === null || data.exam_id === "") {
      data.exam_id = null;
    } else {
      const examId = assertValidUUID(data.exam_id, "exam_id");
      const exam = await findExamByIdAnyStatus(examId);
      if (!exam) throw createHttpError(404, "Exam not found");
      data.exam_id = examId;
    }
  }

  const merged = {
    question: data.question !== undefined ? data.question : existing.question,
    option_a: data.option_a !== undefined ? data.option_a : existing.option_a,
    option_b: data.option_b !== undefined ? data.option_b : existing.option_b,
    option_c: data.option_c !== undefined ? data.option_c : existing.option_c,
    option_d: data.option_d !== undefined ? data.option_d : existing.option_d,
    correct_option:
      data.correct_option !== undefined ? data.correct_option : existing.correct_option,
    difficulty: data.difficulty !== undefined ? data.difficulty : existing.difficulty,
  };

  validateQuestionPayload(merged, false);

  if (data.question !== undefined) data.question = data.question.trim();
  if (data.option_a !== undefined) data.option_a = String(data.option_a).trim();
  if (data.option_b !== undefined) data.option_b = String(data.option_b).trim();
  if (data.option_c !== undefined) data.option_c = String(data.option_c).trim();
  if (data.option_d !== undefined) data.option_d = String(data.option_d).trim();
  if (data.correct_option !== undefined) {
    data.correct_option = String(data.correct_option).trim().toUpperCase();
  }
  if (data.difficulty !== undefined) {
    data.difficulty = String(data.difficulty).trim().toLowerCase();
  }

  const touchesLockedField = LOCKED_QUESTION_FIELDS.some(
    (field) => data[field] !== undefined && data[field] !== existing[field]
  );
  if (touchesLockedField && (await isQuestionUsedInTest(id))) {
    throw createHttpError(
      409,
      "Cannot edit options or correct answer of a question used in a test"
    );
  }

  return updateQuestionById(id, data);
};

const getCellString = (cellValue) => {
  if (cellValue === null || cellValue === undefined) return "";
  if (typeof cellValue === "object") {
    if (Array.isArray(cellValue.richText)) {
      return cellValue.richText.map((part) => part.text || "").join("");
    }
    if (cellValue.text !== undefined) return String(cellValue.text);
    if (cellValue.result !== undefined) return String(cellValue.result);
    return "";
  }
  return String(cellValue);
};

const toOptionalTrimmed = (val) => {
  const s = getCellString(val).trim();
  return s.length > 0 ? s : null;
};

export const parseQuestionsWorkbookBuffer = async (buffer) => {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(buffer);
  const sheet = workbook.worksheets[0];
  if (!sheet) {
    throw createHttpError(400, "Excel workbook contains no sheets");
  }

  const headerRow = sheet.getRow(1);
  const headers = [];
  headerRow.eachCell({ includeEmpty: true }, (cell, colNumber) => {
    headers[colNumber] = getCellString(cell.value).trim().toLowerCase();
  });

  if (headers.filter(Boolean).length === 0) {
    throw createHttpError(400, "Excel sheet is empty");
  }

  const rows = [];
  sheet.eachRow({ includeEmpty: false }, (row, rowNumber) => {
    if (rowNumber === 1) return;
    const obj = {};
    let hasValue = false;
    for (let col = 1; col < headers.length; col += 1) {
      const key = headers[col];
      if (!key) continue;
      const val = getCellString(row.getCell(col).value);
      if (val.trim() !== "") hasValue = true;
      obj[key] = val;
    }
    if (hasValue) {
      rows.push({ rowNum: rowNumber, data: obj });
    }
  });

  if (rows.length === 0) {
    throw createHttpError(400, "Excel sheet is empty");
  }

  if (rows.length > MAX_EXCEL_ROWS) {
    throw createHttpError(
      400,
      `Excel sheet exceeds the maximum limit of ${MAX_EXCEL_ROWS} rows`
    );
  }

  return rows;
};

export const mapExcelRowToQuestion = (row, examId) => ({
  exam_id: examId,
  topic: toOptionalTrimmed(row.topic),
  question: getCellString(row.question).trim(),
  question_mr: toOptionalTrimmed(row.question_mr),
  option_a: getCellString(row.option_a).trim(),
  option_b: getCellString(row.option_b).trim(),
  option_c: getCellString(row.option_c).trim(),
  option_d: getCellString(row.option_d).trim(),
  option_a_mr: toOptionalTrimmed(row.option_a_mr),
  option_b_mr: toOptionalTrimmed(row.option_b_mr),
  option_c_mr: toOptionalTrimmed(row.option_c_mr),
  option_d_mr: toOptionalTrimmed(row.option_d_mr),
  correct_option: getCellString(row.correct_option).trim().toUpperCase(),
  explanation: toOptionalTrimmed(row.explanation),
  explanation_mr: toOptionalTrimmed(row.explanation_mr),
  difficulty: getCellString(row.difficulty).trim()
    ? getCellString(row.difficulty).trim().toLowerCase()
    : "medium",
});

export const uploadQuestionsExcelService = async (file, body = {}) => {
  if (!file) {
    throw createHttpError(400, "Excel file is required (field name: file)");
  }

  let defaultExamId = null;
  if (body.exam_id) {
    defaultExamId = assertValidUUID(body.exam_id, "exam_id");
    const exam = await findExamByIdAnyStatus(defaultExamId);
    if (!exam) throw createHttpError(404, "Exam not found");
  }

  const parsedRows = await parseQuestionsWorkbookBuffer(file.buffer);

  const validRows = [];
  const failed = [];
  const examExistsCache = new Map();
  if (defaultExamId) examExistsCache.set(defaultExamId, true);

  for (let i = 0; i < parsedRows.length; i += 1) {
    const { rowNum, data: row } = parsedRows[i];

    let rowExamId = defaultExamId;
    if (row.exam_id !== undefined && String(row.exam_id).trim() !== "") {
      const candidate = String(row.exam_id).trim();
      if (!isValidUUID(candidate)) {
        failed.push({ row: rowNum, reason: "Invalid exam_id UUID format" });
        continue;
      }
      if (!examExistsCache.has(candidate)) {
        const exam = await findExamByIdAnyStatus(candidate);
        examExistsCache.set(candidate, Boolean(exam));
      }
      if (!examExistsCache.get(candidate)) {
        failed.push({ row: rowNum, reason: "Referenced exam_id does not exist" });
        continue;
      }
      rowExamId = candidate;
    }

    try {
      validateQuestionPayload(row, false);
    } catch (err) {
      failed.push({ row: rowNum, reason: err.message });
      continue;
    }

    validRows.push(mapExcelRowToQuestion(row, rowExamId));
  }

  const inserted = validRows.length > 0 ? await bulkInsertQuestions(validRows) : [];
  return {
    inserted: inserted.length,
    failed,
  };
};
