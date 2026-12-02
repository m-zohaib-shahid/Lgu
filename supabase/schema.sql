-- LGU CS Open Day 2026 — Production PostgreSQL Schema & Row Level Security
-- Run this complete script in your Supabase SQL Editor.

create extension if not exists pgcrypto;

-- 1. Helper trigger for automatic updated_at timestamps
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 2. Visitor Registrations (1 pass per authenticated user)
create table if not exists public.registrations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  pass_code text not null unique,
  fullname text not null check (char_length(trim(fullname)) between 3 and 60),
  rollno text not null check (rollno ~ '^[A-Za-z0-9-]{2,20}$'),
  email text not null,
  mobile text not null check (mobile ~ '^[0-9]{11}$'),
  institution text not null default 'Lahore Garrison University',
  programme text not null check (programme in ('bscs', 'bsse', 'bsit', 'undecided')),
  attending text not null check (attending in ('student', 'teacher', 'guest')),
  sessions text[] not null check (cardinality(sessions) >= 1),
  visitdate date not null default date '2026-12-15',
  arrival text not null,
  guests integer not null default 0 check (guests >= 0 and guests <= 3),
  access_notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_registrations_updated_at on public.registrations;
create trigger trg_registrations_updated_at
  before update on public.registrations
  for each row execute function public.set_updated_at();

create index if not exists idx_registrations_user_id on public.registrations(user_id);

alter table public.registrations enable row level security;

drop policy if exists "Users can view their own registration" on public.registrations;
create policy "Users can view their own registration"
  on public.registrations for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own registration" on public.registrations;
create policy "Users can insert their own registration"
  on public.registrations for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own registration" on public.registrations;
create policy "Users can update their own registration"
  on public.registrations for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own registration" on public.registrations;
create policy "Users can delete their own registration"
  on public.registrations for delete
  to authenticated
  using (auth.uid() = user_id);

-- 3. Saved Programme Itinerary Items (synced per authenticated user)
create table if not exists public.itinerary_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  session_id text not null,
  created_at timestamptz not null default now(),
  unique (user_id, session_id)
);

create index if not exists idx_itinerary_user_id on public.itinerary_items(user_id);

alter table public.itinerary_items enable row level security;

drop policy if exists "Users can view their own itinerary" on public.itinerary_items;
create policy "Users can view their own itinerary"
  on public.itinerary_items for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can add their own itinerary items" on public.itinerary_items;
create policy "Users can add their own itinerary items"
  on public.itinerary_items for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can remove their own itinerary items" on public.itinerary_items;
create policy "Users can remove their own itinerary items"
  on public.itinerary_items for delete
  to authenticated
  using (auth.uid() = user_id);

-- 4. Contact & Event Feedback (public insert, owner select)
create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  ticket_id text not null unique,
  name text not null check (char_length(trim(name)) >= 2),
  email text not null,
  message text not null check (char_length(trim(message)) >= 8),
  created_at timestamptz not null default now()
);

create index if not exists idx_feedback_user_id on public.feedback(user_id);

alter table public.feedback enable row level security;

drop policy if exists "Anyone can submit event feedback" on public.feedback;
create policy "Anyone can submit event feedback"
  on public.feedback for insert
  to anon, authenticated
  with check (user_id is null or auth.uid() = user_id);

drop policy if exists "Authenticated users can view their own feedback" on public.feedback;
create policy "Authenticated users can view their own feedback"
  on public.feedback for select
  to authenticated
  using (auth.uid() = user_id);
