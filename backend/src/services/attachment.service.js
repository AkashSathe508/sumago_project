import { randomUUID } from "crypto";
import path from "path";

import supabase from "../config/supabase.js";
import pool from "../config/db.js";

const BUCKET_NAME = "module3-attachments";

export const uploadAttachment = async (file, data) => {
  if (!file) {
    throw new Error("File is required");
  }

  const { ticket_id, task_id, uploaded_by } = data;

  if (!uploaded_by) {
    throw new Error("Uploader ID is required");
  }

  if ((!ticket_id && !task_id) || (ticket_id && task_id)) {
    throw new Error("Provide either ticket_id or task_id");
  }

  const extension = path.extname(file.originalname);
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
    // Save file metadata in PostgreSQL
    const query = `
      INSERT INTO public.attachments (
        ticket_id,
        task_id,
        uploaded_by,
        file_name,
        file_path,
        file_type,
        file_size
      )
      VALUES (
        $1::UUID,
        $2::UUID,
        $3::UUID,
        $4,
        $5,
        $6,
        $7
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
    await supabase.storage
      .from(BUCKET_NAME)
      .remove([filePath]);

    throw error;
  }
};

export const getAttachments = async (filters) => {
  const { ticket_id, task_id } = filters;

  if ((!ticket_id && !task_id) || (ticket_id && task_id)) {
    throw new Error("Provide either ticket_id or task_id");
  }

  const column = ticket_id ? "ticket_id" : "task_id";
  const id = ticket_id || task_id;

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

export const generateAttachmentUrl = async (attachmentId, userId) => {
  if (!attachmentId || !userId) {
    throw new Error("Attachment ID and user ID are required");
  }

  const query = `
    SELECT a.file_path
    FROM public.attachments a
    LEFT JOIN public.tasks t ON a.task_id = t.id
    LEFT JOIN public.tickets tk ON a.ticket_id = tk.id
    WHERE a.id = $1::UUID
      AND (
        a.uploaded_by = $2::UUID
        OR t.created_by = $2::UUID
        OR t.assigned_to = $2::UUID
        OR tk.raised_by = $2::UUID
        OR tk.assigned_to = $2::UUID
      );
  `;

  const result = await pool.query(query, [attachmentId, userId]);

  if (result.rows.length === 0) {
    return null;
  }

  const filePath = result.rows[0].file_path;

  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .createSignedUrl(filePath, 600);

  if (error) {
    throw error;
  }

  return data.signedUrl;
};