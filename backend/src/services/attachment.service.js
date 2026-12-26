import { randomUUID } from "crypto";
import path from "path";

import supabase from "../config/supabase.js";
import pool from "../config/db.js";
import {
  assertValidUUID,
  createHttpError,
  parseHttpUrl,
} from "../utils/validation.js";

const BUCKET_NAME = "module3-attachments";

export const uploadAttachment = async (file, data) => {
  if (!file) {
    throw createHttpError(400, "File is required");
  }

  const { ticket_id, task_id, uploaded_by } = data;

  if (!uploaded_by) {
    throw createHttpError(400, "Uploader ID is required");
  }

  if ((!ticket_id && !task_id) || (ticket_id && task_id)) {
    throw createHttpError(400, "Provide either ticket_id or task_id");
  }

  const extension = path
    .extname(file.originalname || "")
    .replace(/[^a-zA-Z0-9.]/g, "");
  const filePath = `${randomUUID()}${extension}`;

  // Upload file to Supabase Storage
  const { error: uploadError } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(filePath, file.buffer, {
      contentType: file.mimetype,
      upsert: false,
    });

  if (uploadError) {
    throw uploadError;
  }

  try {
    const query = `
      INSERT INTO public.attachments (
        ticket_id,
        task_id,
        uploaded_by,
        file_name,
        file_path,
        file_type,
        file_size,
        attachment_type
      )
      VALUES (
        $1::UUID,
        $2::UUID,
        $3::UUID,
        $4,
        $5,
        $6,
        $7,
        'file'
      )
      RETURNING *;
    `;

    const values = [
      ticket_id || null,
      task_id || null,
      uploaded_by,
      file.originalname,
      filePath,
      file.mimetype,
      file.size,
    ];

    const result = await pool.query(query, values);
    return result.rows[0];
  } catch (error) {
    // Roll back the Storage upload if metadata insertion fails
    await supabase.storage.from(BUCKET_NAME).remove([filePath]);
    throw error;
  }
};

export const addWebLink = async (data) => {
  const { ticket_id, task_id, uploaded_by, url, title } = data;

  if (!uploaded_by) {
    throw createHttpError(400, "Uploader ID is required");
  }

  if ((!ticket_id && !task_id) || (ticket_id && task_id)) {
    throw createHttpError(400, "Provide either ticket_id or task_id");
  }

  const validUrl = parseHttpUrl(url, "url");
  const displayTitle =
    typeof title === "string" && title.trim()
      ? title.trim().slice(0, 255)
      : validUrl.slice(0, 255);

  const query = `
    INSERT INTO public.attachments (
      ticket_id,
      task_id,
      uploaded_by,
      file_name,
      file_path,
      file_type,
      file_size,
      attachment_type,
      link_url
    )
    VALUES (
      $1::UUID,
      $2::UUID,
      $3::UUID,
      $4,
      NULL,
      'text/uri-list',
      NULL,
      'link',
      $5
    )
    RETURNING *;
  `;

  const result = await pool.query(query, [
    ticket_id || null,
    task_id || null,
    uploaded_by,
    displayTitle,
    validUrl,
  ]);

  return result.rows[0];
};

export const getAttachments = async (filters) => {
  const { ticket_id, task_id } = filters;

  if ((!ticket_id && !task_id) || (ticket_id && task_id)) {
    throw createHttpError(400, "Provide either ticket_id or task_id");
  }

  const column = ticket_id ? "ticket_id" : "task_id";
  const id = assertValidUUID(ticket_id || task_id, column);

  const query = `
    SELECT
      a.*,
      p.full_name AS uploaded_by_name
    FROM public.attachments a
    LEFT JOIN public.profiles p
      ON a.uploaded_by = p.id
    WHERE a.${column} = $1::UUID
    ORDER BY a.created_at DESC;
  `;

  const result = await pool.query(query, [id]);
  return result.rows;
};

export const generateAttachmentUrl = async (attachmentId) => {
  const validId = assertValidUUID(attachmentId, "attachment ID");

  const query = `
    SELECT file_path, attachment_type
    FROM public.attachments
    WHERE id = $1::UUID;
  `;

  const result = await pool.query(query, [validId]);

  if (result.rows.length === 0) {
    return null;
  }

  const row = result.rows[0];
  if (row.attachment_type === "link" || !row.file_path) {
    throw createHttpError(400, "Web links do not have downloadable storage files");
  }

  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .createSignedUrl(row.file_path, 600);

  if (error) {
    throw error;
  }

  return data.signedUrl;
};

export const fetchAttachmentById = async (attachmentId) => {
  const validId = assertValidUUID(attachmentId, "attachment ID");

  const query = `
    SELECT *
    FROM public.attachments
    WHERE id = $1::UUID;
  `;

  const result = await pool.query(query, [validId]);
  return result.rows[0];
};
