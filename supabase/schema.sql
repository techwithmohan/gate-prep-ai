-- Run this in the Supabase SQL editor once.

create extension if not exists "pgcrypto";

create table if not exists papers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  exam text not null default 'GATE',
  year int,
  storage_path text not null,
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

create table if not exists questions (
  id uuid primary key default gen_random_uuid(),
  paper_id uuid not null references papers(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  q_number text,
  topic text,
  subtopic text,
  difficulty text,
  question_type text,
  prompt text not null,
  options jsonb,
  correct_answer text,
  marks numeric,
  fingerprint text,
  created_at timestamptz not null default now()
);
create index if not exists questions_user_topic_idx on questions(user_id, topic);
create index if not exists questions_fingerprint_idx on questions(fingerprint);

create table if not exists attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  paper_id uuid not null references papers(id) on delete cascade,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  score numeric
);

create table if not exists answers (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references attempts(id) on delete cascade,
  question_id uuid not null references questions(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  response text,
  is_correct boolean,
  ai_score numeric,
  ai_feedback text,
  created_at timestamptz not null default now()
);

alter table papers    enable row level security;
alter table questions enable row level security;
alter table attempts  enable row level security;
alter table answers   enable row level security;

create policy "own papers"    on papers    for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own questions" on questions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own attempts"  on attempts  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own answers"   on answers   for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

insert into storage.buckets (id, name, public) values ('papers', 'papers', false)
on conflict (id) do nothing;

create policy "users read own paper files"
  on storage.objects for select
  using (bucket_id = 'papers' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "users upload own paper files"
  on storage.objects for insert
  with check (bucket_id = 'papers' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "users delete own paper files"
  on storage.objects for delete
  using (bucket_id = 'papers' and auth.uid()::text = (storage.foldername(name))[1]);
