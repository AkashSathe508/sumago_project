-- Module 3 Non-Destructive Migration: Indexes & Date Integrity Constraints
-- Safe to run multiple times (idempotent).

-- 1. Indexes for Module 3 foreign keys and frequent query filters
CREATE INDEX IF NOT EXISTS idx_projects_manager_active
  ON public.projects (manager_id)
  WHERE is_deleted = FALSE;

CREATE INDEX IF NOT EXISTS idx_tasks_project_active
  ON public.tasks (project_id)
  WHERE is_deleted = FALSE;

CREATE INDEX IF NOT EXISTS idx_tasks_assigned_active
  ON public.tasks (assigned_to)
  WHERE is_deleted = FALSE;

CREATE INDEX IF NOT EXISTS idx_tasks_due_date_active
  ON public.tasks (due_date)
  WHERE is_deleted = FALSE;

CREATE INDEX IF NOT EXISTS idx_subtasks_task_id
  ON public.subtasks (task_id);

CREATE INDEX IF NOT EXISTS idx_subtasks_assigned_to
  ON public.subtasks (assigned_to);

CREATE INDEX IF NOT EXISTS idx_task_comments_task_id
  ON public.task_comments (task_id);

CREATE INDEX IF NOT EXISTS idx_tickets_project_id
  ON public.tickets (project_id);

CREATE INDEX IF NOT EXISTS idx_tickets_raised_by
  ON public.tickets (raised_by);

CREATE INDEX IF NOT EXISTS idx_tickets_assigned_to
  ON public.tickets (assigned_to);

CREATE INDEX IF NOT EXISTS idx_tickets_status
  ON public.tickets (status);

CREATE INDEX IF NOT EXISTS idx_ticket_comments_ticket_id
  ON public.ticket_comments (ticket_id);

CREATE INDEX IF NOT EXISTS idx_ticket_history_ticket_id
  ON public.ticket_history (ticket_id);

CREATE INDEX IF NOT EXISTS idx_attachments_ticket_id
  ON public.attachments (ticket_id)
  WHERE ticket_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_attachments_task_id
  ON public.attachments (task_id)
  WHERE task_id IS NOT NULL;

-- 2. Date range CHECK constraints
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'valid_project_dates'
      AND conrelid = 'public.projects'::regclass
  ) THEN
    ALTER TABLE public.projects
      ADD CONSTRAINT valid_project_dates
      CHECK (
        start_date IS NULL
        OR end_date IS NULL
        OR start_date <= end_date
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'valid_task_dates'
      AND conrelid = 'public.tasks'::regclass
  ) THEN
    ALTER TABLE public.tasks
      ADD CONSTRAINT valid_task_dates
      CHECK (
        start_date IS NULL
        OR due_date IS NULL
        OR start_date <= due_date
      );
  END IF;
END
$$;
