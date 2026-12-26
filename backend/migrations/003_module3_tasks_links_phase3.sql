-- Module 3 Phase 3 Migration: Task estimated_hours/source and Attachment web links
-- Idempotent and non-destructive.

-- 1. Add estimated_hours and source to public.tasks
ALTER TABLE public.tasks
  ADD COLUMN IF NOT EXISTS estimated_hours NUMERIC(8, 2);

ALTER TABLE public.tasks
  ADD COLUMN IF NOT EXISTS source VARCHAR(20) NOT NULL DEFAULT 'manual';

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'valid_task_estimated_hours'
      AND conrelid = 'public.tasks'::regclass
  ) THEN
    ALTER TABLE public.tasks
      ADD CONSTRAINT valid_task_estimated_hours
      CHECK (estimated_hours IS NULL OR estimated_hours >= 0);
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'valid_task_source'
      AND conrelid = 'public.tasks'::regclass
  ) THEN
    ALTER TABLE public.tasks
      ADD CONSTRAINT valid_task_source
      CHECK (source IN ('manual', 'meeting', 'field'));
  END IF;
END
$$;

-- 2. Support web links alongside file uploads in public.attachments
-- Only file_path NOT NULL is relaxed because web links do not store a storage object path.
ALTER TABLE public.attachments
  ALTER COLUMN file_path DROP NOT NULL;

ALTER TABLE public.attachments
  ADD COLUMN IF NOT EXISTS attachment_type VARCHAR(20) NOT NULL DEFAULT 'file';

ALTER TABLE public.attachments
  ADD COLUMN IF NOT EXISTS link_url TEXT;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'valid_attachment_type'
      AND conrelid = 'public.attachments'::regclass
  ) THEN
    ALTER TABLE public.attachments
      ADD CONSTRAINT valid_attachment_type
      CHECK (attachment_type IN ('file', 'link'));
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'valid_attachment_payload'
      AND conrelid = 'public.attachments'::regclass
  ) THEN
    ALTER TABLE public.attachments
      ADD CONSTRAINT valid_attachment_payload
      CHECK (
        (attachment_type = 'file' AND file_path IS NOT NULL)
        OR (attachment_type = 'link' AND link_url IS NOT NULL)
      );
  END IF;
END
$$;
