-- Module 4: Spardha Pariksha hardening migration (idempotent)
-- Captures schema objects already present in the live database that were missing from 101_module4_tables.sql.
-- DO NOT run automatically against the shared database without explicit approval.

-- 1. Store autosaved answers on open test attempts (M4-10)
ALTER TABLE public.test_attempts
  ADD COLUMN IF NOT EXISTS answers JSONB NOT NULL DEFAULT '{}'::jsonb;

-- 2. Enforce at most one open (unsubmitted) attempt per (test, user)
CREATE UNIQUE INDEX IF NOT EXISTS uq_test_attempts_open
  ON public.test_attempts (test_id, user_id)
  WHERE submitted_at IS NULL;

-- 3. Enforce at most one daily quiz per calendar quiz_date
CREATE UNIQUE INDEX IF NOT EXISTS uq_tests_daily_quiz_date
  ON public.tests (quiz_date)
  WHERE type = 'daily' AND quiz_date IS NOT NULL;
