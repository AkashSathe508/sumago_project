import { randomUUID } from "crypto";
import supabase from "../config/supabase.js";
import { assertValidUUID, createHttpError, validateAllowedFields } from "../utils/validation.js";
import {
  assertNonEmptyString,
  assertValidYouTubeUrl,
  parsePagination,
  resolveLang,
  sanitizeHtml,
} from "../utils/examValidation.js";
import { findExamByIdAnyStatus } from "../models/exam.model.js";
import {
  deleteNoteById,
  deleteVideoById,
  findNoteById,
  findPublishedNotes,
  findPublishedVideos,
  findVideoById,
  insertNote,
  insertVideo,
  updateNoteById,
  updateVideoById,
} from "../models/examContent.model.js";

export const MODULE4_BUCKET = "module4-content";

const uploadFileToModule4Bucket = async (file, folder) => {
  const ext = file.mimetype === "application/pdf" ? ".pdf" : "";
  const filePath = `${folder}/${randomUUID()}${ext}`;

  const { error } = await supabase.storage
    .from(MODULE4_BUCKET)
    .upload(filePath, file.buffer, {
      contentType: file.mimetype,
      upsert: false,
    });

  if (error) {
    throw error;
  }
  return filePath;
};

const localizeContent = (row, lang) => {
  if (!row || lang !== "mr") return row;
  return {
    ...row,
    title: row.title_mr || row.title,
    content: row.content_mr || row.content,
  };
};

export const listNotesService = async (query) => {
  const { page, limit, offset } = parsePagination(query);
  const lang = resolveLang(query);
  const examRaw = query.exam_id || query.exam;
  const examId = examRaw ? assertValidUUID(examRaw, "exam_id") : null;
  const subject = query.subject ? String(query.subject).trim() : null;
  const topic = query.topic ? String(query.topic).trim() : null;

  const { rows, total } = await findPublishedNotes({ examId, subject, topic, limit, offset });

  return {
    items: rows.map((r) => localizeContent(r, lang)),
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit) || 0,
  };
};

export const listNotesAdminService = async (query) => {
  const { page, limit, offset } = parsePagination(query);
  const examRaw = query.exam_id || query.exam;
  const examId = examRaw ? assertValidUUID(examRaw, "exam_id") : null;
  const subject = query.subject ? String(query.subject).trim() : null;
  const topic = query.topic ? String(query.topic).trim() : null;

  const { rows, total } = await findPublishedNotes({
    examId,
    subject,
    topic,
    limit,
    offset,
    publishedOnly: false,
  });

  return {
    items: rows,
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit) || 0,
  };
};

export const getNoteAdminByIdService = async (noteId) => {
  const id = assertValidUUID(noteId, "note ID");
  const note = await findNoteById(id);
  if (!note) {
    throw createHttpError(404, "Note not found");
  }
  return note;
};

export const deleteNoteAdminService = async (noteId) => {
  const id = assertValidUUID(noteId, "note ID");
  const existing = await findNoteById(id);
  if (!existing) {
    throw createHttpError(404, "Note not found");
  }
  await deleteNoteById(id);
  if (existing.pdf_path) {
    await supabase.storage.from(MODULE4_BUCKET).remove([existing.pdf_path]);
  }
  return { deleted: true, id };
};

export const listVideosAdminService = async (query) => {
  const { page, limit, offset } = parsePagination(query);
  const examRaw = query.exam_id || query.exam;
  const examId = examRaw ? assertValidUUID(examRaw, "exam_id") : null;
  const subject = query.subject ? String(query.subject).trim() : null;
  const topic = query.topic ? String(query.topic).trim() : null;

  const { rows, total } = await findPublishedVideos({
    examId,
    subject,
    topic,
    limit,
    offset,
    publishedOnly: false,
  });

  return {
    items: rows,
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit) || 0,
  };
};

export const getVideoAdminByIdService = async (videoId) => {
  const id = assertValidUUID(videoId, "video ID");
  const video = await findVideoById(id);
  if (!video) {
    throw createHttpError(404, "Video not found");
  }
  return video;
};

export const deleteVideoAdminService = async (videoId) => {
  const id = assertValidUUID(videoId, "video ID");
  const existing = await findVideoById(id);
  if (!existing) {
    throw createHttpError(404, "Video not found");
  }
  await deleteVideoById(id);
  return { deleted: true, id };
};

export const getNoteDownloadUrlService = async (noteId, userRole) => {
  const id = assertValidUUID(noteId, "note ID");
  const note = await findNoteById(id);

  if (!note || (note.exam_status !== "published" && userRole !== "admin" && userRole !== "content_writer")) {
    throw createHttpError(404, "Note not found");
  }
  if (!note.pdf_path) {
    throw createHttpError(404, "No PDF attached to this note");
  }

  const { data, error } = await supabase.storage
    .from(MODULE4_BUCKET)
    .createSignedUrl(note.pdf_path, 600);

  if (error) {
    throw error;
  }
  return { signedUrl: data.signedUrl, note_id: note.id, title: note.title };
};

export const createNoteService = async (body, file) => {
  const data = validateAllowedFields(
    body,
    ["exam_id", "subject", "topic", "title", "title_mr", "content", "content_mr"],
    { requireNonEmpty: true }
  );

  const examId = assertValidUUID(data.exam_id, "exam_id");
  const exam = await findExamByIdAnyStatus(examId);
  if (!exam) {
    throw createHttpError(404, "Exam not found");
  }

  const title = assertNonEmptyString(data.title, "title");
  const cleanContent = data.content ? sanitizeHtml(data.content) : null;
  const cleanContentMr = data.content_mr ? sanitizeHtml(data.content_mr) : null;

  let pdfPath = null;
  if (file) {
    pdfPath = await uploadFileToModule4Bucket(file, "notes");
  }

  try {
    return await insertNote({
      ...data,
      exam_id: examId,
      title,
      content: cleanContent,
      content_mr: cleanContentMr,
      pdf_path: pdfPath,
    });
  } catch (err) {
    if (pdfPath) {
      await supabase.storage.from(MODULE4_BUCKET).remove([pdfPath]);
    }
    throw err;
  }
};

export const updateNoteService = async (noteId, body, file) => {
  const id = assertValidUUID(noteId, "note ID");
  const existing = await findNoteById(id);
  if (!existing) {
    throw createHttpError(404, "Note not found");
  }

  const data = validateAllowedFields(
    body,
    ["exam_id", "subject", "topic", "title", "title_mr", "content", "content_mr"],
    { requireNonEmpty: !file }
  );

  if (data.exam_id !== undefined) {
    const examId = assertValidUUID(data.exam_id, "exam_id");
    const exam = await findExamByIdAnyStatus(examId);
    if (!exam) throw createHttpError(404, "Exam not found");
    data.exam_id = examId;
  }
  if (data.title !== undefined) {
    data.title = assertNonEmptyString(data.title, "title");
  }
  if (data.content !== undefined) {
    data.content = sanitizeHtml(data.content);
  }
  if (data.content_mr !== undefined) {
    data.content_mr = sanitizeHtml(data.content_mr);
  }

  let newPdfPath = null;
  if (file) {
    newPdfPath = await uploadFileToModule4Bucket(file, "notes");
    data.pdf_path = newPdfPath;
  }

  try {
    const updated = await updateNoteById(id, data);
    if (newPdfPath && existing.pdf_path) {
      await supabase.storage.from(MODULE4_BUCKET).remove([existing.pdf_path]);
    }
    return updated;
  } catch (err) {
    if (newPdfPath) {
      await supabase.storage.from(MODULE4_BUCKET).remove([newPdfPath]);
    }
    throw err;
  }
};

export const listVideosService = async (query) => {
  const { page, limit, offset } = parsePagination(query);
  const lang = resolveLang(query);
  const examRaw = query.exam_id || query.exam;
  const examId = examRaw ? assertValidUUID(examRaw, "exam_id") : null;
  const subject = query.subject ? String(query.subject).trim() : null;
  const topic = query.topic ? String(query.topic).trim() : null;

  const { rows, total } = await findPublishedVideos({ examId, subject, topic, limit, offset });

  return {
    items: rows.map((r) => (lang === "mr" ? { ...r, title: r.title_mr || r.title } : r)),
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit) || 0,
  };
};

export const createVideoService = async (body) => {
  const data = validateAllowedFields(
    body,
    ["exam_id", "subject", "topic", "title", "title_mr", "youtube_url"],
    { requireNonEmpty: true }
  );

  const examId = assertValidUUID(data.exam_id, "exam_id");
  const exam = await findExamByIdAnyStatus(examId);
  if (!exam) {
    throw createHttpError(404, "Exam not found");
  }

  const title = assertNonEmptyString(data.title, "title");
  const { youtubeUrl, youtubeId } = assertValidYouTubeUrl(data.youtube_url);

  return insertVideo({
    ...data,
    exam_id: examId,
    title,
    youtube_url: youtubeUrl,
    youtube_id: youtubeId,
  });
};

export const updateVideoService = async (videoId, body) => {
  const id = assertValidUUID(videoId, "video ID");
  const existing = await findVideoById(id);
  if (!existing) {
    throw createHttpError(404, "Video not found");
  }

  const data = validateAllowedFields(
    body,
    ["exam_id", "subject", "topic", "title", "title_mr", "youtube_url"],
    { requireNonEmpty: true }
  );

  if (data.exam_id !== undefined) {
    const examId = assertValidUUID(data.exam_id, "exam_id");
    const exam = await findExamByIdAnyStatus(examId);
    if (!exam) throw createHttpError(404, "Exam not found");
    data.exam_id = examId;
  }
  if (data.title !== undefined) {
    data.title = assertNonEmptyString(data.title, "title");
  }
  if (data.youtube_url !== undefined) {
    const { youtubeUrl, youtubeId } = assertValidYouTubeUrl(data.youtube_url);
    data.youtube_url = youtubeUrl;
    data.youtube_id = youtubeId;
  }

  return updateVideoById(id, data);
};
