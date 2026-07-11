-- InterviewVault initial schema.
-- A personal, private knowledge base of real interview experiences. Every row
-- belongs to exactly one user and Row Level Security makes that the only way in.

create extension if not exists "uuid-ossp";
create extension if not exists "pg_trgm";

-- ---------------------------------------------------------------------------
-- Profiles
-- ---------------------------------------------------------------------------
create table user_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  updated_at timestamptz default now(),
  display_name text,
  current_role text,
  years_experience integer,
  primary_language text default 'python',
  target_companies text[] default '{}',
  -- Onboarding and plan
  onboarding_complete boolean default false,
  is_pro boolean default false,
  -- AI usage, reset on the first of each calendar month for the free tier
  ai_generations_used_this_month integer default 0,
  usage_period_start date default (date_trunc('month', now())::date),
  -- Cached stats, kept fresh by the app when entries change
  total_interviews integer default 0,
  total_questions_logged integer default 0,
  avg_self_rating numeric
);

-- ---------------------------------------------------------------------------
-- Interview entries: one row per interview session attended
-- ---------------------------------------------------------------------------
create table interview_entries (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  -- Interview context
  company_name text not null,
  role_title text not null,
  interview_date date not null,
  round_type text check (round_type in (
    'phone_screen', 'technical_online', 'technical_onsite',
    'system_design', 'behavioral', 'case_study', 'pair_programming', 'final', 'other'
  )),
  interviewer_role text,
  -- Format
  duration_minutes integer,
  format text check (format in ('video', 'phone', 'onsite', 'async')),
  platform text,
  -- Overall outcome
  outcome text check (outcome in ('passed', 'failed', 'pending', 'no_show', 'withdrawn')),
  overall_self_rating integer check (overall_self_rating between 1 and 5),
  -- Reflection
  what_went_well text,
  what_went_badly text,
  biggest_mistake text,
  key_lesson text,
  -- Notes
  general_notes text
);

-- ---------------------------------------------------------------------------
-- Interview questions: individual questions asked within an interview
-- ---------------------------------------------------------------------------
create table interview_questions (
  id uuid primary key default uuid_generate_v4(),
  entry_id uuid not null references interview_entries(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz default now(),
  -- Question
  question_text text not null,
  question_type text check (question_type in (
    'algorithm', 'data_structure', 'system_design', 'behavioral',
    'sql', 'debugging', 'code_review', 'estimation', 'domain_knowledge', 'other'
  )),
  topic_tags text[] default '{}',
  difficulty text check (difficulty in ('easy', 'medium', 'hard')),
  company_name text not null,
  -- My performance
  my_answer text,
  self_performance_rating integer check (self_performance_rating between 1 and 5),
  time_taken_minutes integer,
  got_hint boolean default false,
  completed_fully boolean default true,
  -- Ideal answer
  ideal_answer text,
  ideal_answer_generated_by text check (ideal_answer_generated_by in ('claude', 'user', 'both')),
  key_insight text,
  what_i_missed text,
  time_to_solve text,
  -- Learning
  needs_more_practice boolean default false,
  next_review_date date,
  reviewed_count integer default 0,
  -- Full text search over the question, my answer and the tags
  search_vector tsvector generated always as (
    to_tsvector('english',
      coalesce(question_text, '') || ' ' ||
      coalesce(my_answer, '') || ' ' ||
      array_to_string(topic_tags, ' ')
    )
  ) stored
);

-- ---------------------------------------------------------------------------
-- Pattern analysis cache (regenerated on demand)
-- ---------------------------------------------------------------------------
create table pattern_analyses (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  generated_at timestamptz default now(),
  based_on_questions integer,
  strong_topics text[],
  weak_topics text[],
  patterns jsonb not null,
  radar_data jsonb,
  top_recommendation text
);

-- ---------------------------------------------------------------------------
-- Pre-interview briefs
-- ---------------------------------------------------------------------------
create table prep_briefs (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  generated_at timestamptz default now(),
  target_company text not null,
  target_role text not null,
  interview_date date,
  round_type text,
  brief_markdown text not null,
  questions_to_review uuid[],
  focus_areas text[]
);

-- ---------------------------------------------------------------------------
-- Indexes
-- ---------------------------------------------------------------------------
create index idx_entries_user on interview_entries(user_id, interview_date desc);
create index idx_questions_user on interview_questions(user_id, created_at desc);
create index idx_questions_entry on interview_questions(entry_id);
create index idx_questions_company on interview_questions(user_id, company_name);
create index idx_questions_topic on interview_questions using gin(topic_tags);
create index idx_questions_search on interview_questions using gin(search_vector);
create index idx_questions_needs_practice on interview_questions(user_id, needs_more_practice, next_review_date)
  where needs_more_practice = true;
create index idx_briefs_user on prep_briefs(user_id, generated_at desc);
create index idx_patterns_user on pattern_analyses(user_id, generated_at desc);

-- ---------------------------------------------------------------------------
-- Row Level Security: a user can only ever touch their own rows
-- ---------------------------------------------------------------------------
alter table user_profiles enable row level security;
alter table interview_entries enable row level security;
alter table interview_questions enable row level security;
alter table pattern_analyses enable row level security;
alter table prep_briefs enable row level security;

create policy "own_all" on user_profiles for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own_entries" on interview_entries for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own_questions" on interview_questions for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own_patterns" on pattern_analyses for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own_briefs" on prep_briefs for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
