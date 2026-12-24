-- Module 4: Spardha Pariksha tables (idempotent; no changes to existing Module 3 tables)

CREATE TABLE IF NOT EXISTS public.exams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  name_mr TEXT,
  short_name TEXT,
  category TEXT NOT NULL CHECK (category IN ('State', 'Central', 'Banking', 'Railway', 'Police', 'Teaching')),
  conducted_by TEXT,
  eligibility TEXT,
  eligibility_mr TEXT,
  age_limit TEXT,
  pattern TEXT,
  pattern_mr TEXT,
  syllabus TEXT,
  syllabus_mr TEXT,
  selection_process TEXT,
  selection_process_mr TEXT,
  fees TEXT,
  official_link TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.exam_dates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_id UUID NOT NULL REFERENCES public.exams(id) ON DELETE CASCADE,
  date_type TEXT NOT NULL CHECK (date_type IN ('notification', 'form_start', 'last_date', 'admit_card', 'exam', 'result')),
  date DATE NOT NULL,
  official_link TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.follows (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  exam_id UUID NOT NULL REFERENCES public.exams(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_follows_user_exam UNIQUE (user_id, exam_id)
);

CREATE TABLE IF NOT EXISTS public.notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_id UUID NOT NULL REFERENCES public.exams(id) ON DELETE CASCADE,
  subject TEXT,
  topic TEXT,
  title TEXT NOT NULL,
  title_mr TEXT,
  content TEXT,
  content_mr TEXT,
  pdf_path TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.videos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_id UUID NOT NULL REFERENCES public.exams(id) ON DELETE CASCADE,
  subject TEXT,
  topic TEXT,
  title TEXT NOT NULL,
  title_mr TEXT,
  youtube_url TEXT NOT NULL,
  youtube_id TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_id UUID REFERENCES public.exams(id) ON DELETE SET NULL,
  topic TEXT,
  question TEXT NOT NULL,
  question_mr TEXT,
  option_a TEXT NOT NULL,
  option_b TEXT NOT NULL,
  option_c TEXT NOT NULL,
  option_d TEXT NOT NULL,
  option_a_mr TEXT,
  option_b_mr TEXT,
  option_c_mr TEXT,
  option_d_mr TEXT,
  correct_option TEXT NOT NULL CHECK (correct_option IN ('A', 'B', 'C', 'D')),
  explanation TEXT,
  explanation_mr TEXT,
  difficulty TEXT NOT NULL DEFAULT 'medium' CHECK (difficulty IN ('easy', 'medium', 'hard')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.tests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_id UUID REFERENCES public.exams(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  title_mr TEXT,
  type TEXT NOT NULL CHECK (type IN ('mini', 'mock', 'daily')),
  minutes INTEGER NOT NULL CHECK (minutes > 0),
  negative_mark NUMERIC(5,2) NOT NULL DEFAULT 0 CHECK (negative_mark >= 0),
  quiz_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.test_questions (
  test_id UUID NOT NULL REFERENCES public.tests(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES public.questions(id) ON DELETE CASCADE,
  section TEXT,
  PRIMARY KEY (test_id, question_id)
);

CREATE TABLE IF NOT EXISTS public.test_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  test_id UUID NOT NULL REFERENCES public.tests(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL,
  submitted_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS public.results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  test_id UUID NOT NULL REFERENCES public.tests(id) ON DELETE CASCADE,
  attempt_id UUID UNIQUE REFERENCES public.test_attempts(id) ON DELETE SET NULL,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  score NUMERIC(8,2) NOT NULL CHECK (score >= 0),
  correct INTEGER NOT NULL CHECK (correct >= 0),
  wrong INTEGER NOT NULL CHECK (wrong >= 0),
  time_taken INTEGER NOT NULL CHECK (time_taken >= 0),
  level TEXT NOT NULL CHECK (level IN ('Beginner', 'Intermediate', 'Advanced')),
  answers JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.gk_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date DATE NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('national', 'state', 'sports', 'science', 'economy')),
  title TEXT NOT NULL,
  title_mr TEXT,
  content TEXT NOT NULL,
  content_mr TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.blogs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  title_mr TEXT,
  content TEXT NOT NULL,
  content_mr TEXT,
  image_path TEXT,
  author_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.reminder_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  exam_date_id UUID NOT NULL REFERENCES public.exam_dates(id) ON DELETE CASCADE,
  days_before INTEGER NOT NULL CHECK (days_before IN (1, 3)),
  sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_reminder_once UNIQUE (user_id, exam_date_id, days_before)
);

CREATE INDEX IF NOT EXISTS idx_exams_category_status ON public.exams (category, status);
CREATE INDEX IF NOT EXISTS idx_exam_dates_date_type ON public.exam_dates (date, date_type);
CREATE INDEX IF NOT EXISTS idx_exam_dates_exam_id ON public.exam_dates (exam_id);
CREATE INDEX IF NOT EXISTS idx_notes_exam_subject_topic ON public.notes (exam_id, subject, topic);
CREATE INDEX IF NOT EXISTS idx_videos_exam_subject_topic ON public.videos (exam_id, subject, topic);
CREATE INDEX IF NOT EXISTS idx_questions_exam_topic ON public.questions (exam_id, topic);
CREATE INDEX IF NOT EXISTS idx_tests_type_quiz_date ON public.tests (type, quiz_date);
CREATE INDEX IF NOT EXISTS idx_test_attempts_user_test ON public.test_attempts (user_id, test_id);
CREATE INDEX IF NOT EXISTS idx_results_user_created ON public.results (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_gk_posts_date_category ON public.gk_posts (date, category);
CREATE INDEX IF NOT EXISTS idx_blogs_status_created ON public.blogs (status, created_at DESC);

ALTER TABLE public.exams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exam_dates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.follows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.videos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.test_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.test_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gk_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blogs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reminder_log ENABLE ROW LEVEL SECURITY;
