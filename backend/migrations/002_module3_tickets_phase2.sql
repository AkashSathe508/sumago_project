-- Module 3 Phase 2 Migration: Ticket codes (TKT-0001) and SLA due_at tracking
-- Idempotent and non-destructive.

-- 1. Formatted unique ticket code backed by the existing ticket_number identity sequence
ALTER TABLE public.tickets
  ADD COLUMN IF NOT EXISTS ticket_code VARCHAR(32)
  GENERATED ALWAYS AS ('TKT-' || LPAD(ticket_number::TEXT, 4, '0')) STORED;

CREATE UNIQUE INDEX IF NOT EXISTS idx_tickets_ticket_code_unique
  ON public.tickets (ticket_code);

-- 2. Track whether due_at was set manually vs derived from priority SLA
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'tickets'
      AND column_name = 'due_at_manual'
  ) THEN
    ALTER TABLE public.tickets
      ADD COLUMN due_at_manual BOOLEAN NOT NULL DEFAULT FALSE;

    -- Preserve any pre-existing explicit due_at values as manual
    UPDATE public.tickets
      SET due_at_manual = TRUE
      WHERE due_at IS NOT NULL;
  END IF;
END
$$;

-- 3. Backfill missing due_at on existing tickets using priority SLA from created_at
UPDATE public.tickets
SET due_at = COALESCE(created_at, NOW()) + CASE priority
  WHEN 'urgent' THEN INTERVAL '4 hours'
  WHEN 'high' THEN INTERVAL '8 hours'
  WHEN 'medium' THEN INTERVAL '24 hours'
  WHEN 'low' THEN INTERVAL '72 hours'
  ELSE INTERVAL '24 hours'
END
WHERE due_at IS NULL;
