import xlsx from "xlsx";
import { assertValidUUID, createHttpError, isValidUUID, validateAllowedFields } from "../utils/validation.js";
import {
  DIFFICULTIES,
  parsePagination,
  validateQuestionPayload,
} from "../utils/examValidation.js";
import { findExamByIdAnyStatus } from "../models/exam.model.js";
import {
  bulkInsertQuestions,
  findQuestionById,
  findQuestionsAdmin,
  insertQuestion,
  updateQuestionById,
} from "../models/question.model.js";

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

  return updateQuestionById(id, data);
};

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

  const workbook = xlsx.read(file.buffer, { type: "buffer" });
  const sheetName = workbook.SheetNames[0];
  if (!sheetName) {
    throw createHttpError(400, "Excel workbook contains no sheets");
  }

  const rows = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName], { defval: "" });
  if (rows.length === 0) {
    throw createHttpError(400, "Excel sheet is empty");
  }

  const validRows = [];
  const failed = [];
  const examExistsCache = new Map();
  if (defaultExamId) examExistsCache.set(defaultExamId, true);

  for (let i = 0; i < rows.length; i += 1) {
    const rowNum = i + 2;
    const row = rows[i];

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

    validRows.push({
      exam_id: rowExamId,
      topic: row.topic ? String(row.topic).trim() : null,
      question: String(row.question).trim(),
      option_a: String(row.option_a).trim(),
      option_b: String(row.option_b).trim(),
      option_c: String(row.option_c).trim(),
      option_d: String(row.option_d).trim(),
      correct_option: String(row.correct_option).trim().toUpperCase(),
      explanation: row.explanation ? String(row.explanation).trim() : null,
      difficulty: row.difficulty
        ? String(row.difficulty).trim().toLowerCase()
        : "medium",
    });
  }

  const inserted = validRows.length > 0 ? await bulkInsertQuestions(validRows) : [];
  return {
    inserted: inserted.length,
    failed,
  };
};
