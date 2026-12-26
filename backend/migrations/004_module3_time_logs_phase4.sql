-- Module 3 Phase 4 Migration: Time tracking (time_logs)
-- Idempotent and non-destructive.

CREATE TABLE IF NOT EXISTS public.time_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id UUID NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  start_time TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  end_time TIMESTAMPTZ,
  minutes NUMERIC(10, 2),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT valid_time_log_range CHECK (end_time IS NULL OR end_time >= start_time),
  CONSTRAINT valid_time_log_minutes CHECK (minutes IS NULL OR minutes >= 0),
  CONSTRAINT valid_time_log_completion CHECK (
    (end_time IS NULL AND minutes IS NULL)
    OR (end_time IS NOT NULL AND minutes IS NOT NULL)
  )
);

-- Enforce at most one running timer (end_time IS NULL) per user at the database level
CREATE UNIQUE INDEX IF NOT EXISTS idx_time_logs_one_running_per_user
  ON public.time_logs (user_id)
  WHERE end_time IS NULL;

CREATE INDEX IF NOT EXISTS idx_time_logs_task_id
  ON public.time_logs (task_id);

CREATE INDEX IF NOT EXISTS idx_time_logs_user_id
  ON public.time_logs (user_id);

ALTER TABLE public.time_logs ENABLE ROW LEVEL SECURITY;
