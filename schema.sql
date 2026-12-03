-- ============================================================================
-- SantaClaude — Cloud Database Schema (PostgreSQL / Supabase)
-- Stores subjects, lessons, flashcards, revision logs, quiz attempts,
-- mistake notebooks, and customer/student workspaces.
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. Workspaces / Potential Customers
create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete cascade,
  name text not null,
  role text not null default 'student' check (role in ('owner', 'student', 'customer')),
  email text,
  plan text not null default 'free' check (plan in ('free', 'pro', 'cohort')),
  created_at timestamptz not null default now()
);

-- 2. Subjects (Môn học)
create table if not exists public.subjects (
  id text primary key,
  workspace_id uuid references public.workspaces(id) on delete cascade,
  title text not null,
  code text,
  category text,
  accent_color text default '#6366f1',
  description text,
  exam_date date,
  source_origin text default 'manual', -- 'manual' | 'notebooklm' | 'gemini'
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Lessons / Study Guides (Bài học & Ghi chú ôn tập)
create table if not exists public.lessons (
  id text primary key,
  subject_id text not null references public.subjects(id) on delete cascade,
  order_index int not null default 0,
  title text not null,
  summary text not null,
  key_points jsonb not null default '[]'::jsonb,
  formulas_or_articles jsonb not null default '[]'::jsonb,
  user_notes text default '',
  is_revised boolean not null default false,
  last_revised_at timestamptz,
  created_at timestamptz not null default now()
);

-- 4. Flashcards (SM-2 Spaced Repetition)
create table if not exists public.flashcards (
  id text primary key,
  subject_id text not null references public.subjects(id) on delete cascade,
  lesson_id text references public.lessons(id) on delete set null,
  front text not null,
  back text not null,
  tag text default 'Khái niệm',
  ease_factor numeric(4,2) not null default 2.50,
  interval_days int not null default 0,
  repetitions int not null default 0,
  next_review_at timestamptz not null default now(),
  last_rating text
);

-- 5. Quiz Questions & Attempt History
create table if not exists public.quiz_questions (
  id text primary key,
  subject_id text not null references public.subjects(id) on delete cascade,
  lesson_id text references public.lessons(id) on delete set null,
  question text not null,
  options jsonb not null, -- array of 4 strings
  correct_index int not null check (correct_index between 0 and 3),
  explanation text not null
);

create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid references public.workspaces(id) on delete cascade,
  subject_id text not null references public.subjects(id) on delete cascade,
  score int not null,
  total_questions int not null,
  duration_seconds int not null default 0,
  wrong_question_ids jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- 6. Revision Activity Log (Lịch sử ôn tập)
create table if not exists public.revision_logs (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid references public.workspaces(id) on delete cascade,
  subject_id text references public.subjects(id) on delete cascade,
  activity_type text not null, -- 'lesson_revised' | 'flashcard_session' | 'quiz_completed' | 'tutor_chat' | 'import'
  detail text,
  minutes_spent int not null default 5,
  created_at timestamptz not null default now()
);

-- Enable Row Level Security for customer multi-tenancy
alter table public.workspaces enable row level security;
alter table public.subjects enable row level security;
alter table public.lessons enable row level security;
alter table public.flashcards enable row level security;
alter table public.quiz_questions enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.revision_logs enable row level security;

-- Basic owner policy (customize per cohort/customer sharing model)
create policy "Users manage own workspaces"
  on public.workspaces for all
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

create policy "Users manage subjects in own workspaces"
  on public.subjects for all
  using (
    workspace_id in (select id from public.workspaces where owner_id = auth.uid())
  )
  with check (
    workspace_id in (select id from public.workspaces where owner_id = auth.uid())
  );
