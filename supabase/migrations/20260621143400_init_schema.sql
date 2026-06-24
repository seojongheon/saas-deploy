-- 1. Create public.user table
create table public.user (
  id uuid references auth.users on delete cascade primary key,
  email text not null,
  name text,
  avatar_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Create public.subscription table
create table public.subscription (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.user(id) on delete cascade not null unique,
  plan text not null default 'FREE' check (plan in ('FREE', 'PRO', 'ENTERPRISE')),
  status text not null default 'ACTIVE' check (status in ('ACTIVE', 'CANCELED', 'PAST_DUE', 'INACTIVE')),
  price numeric not null default 0,
  current_period_start timestamp with time zone default now() not null,
  current_period_end timestamp with time zone default (now() + interval '1 month') not null,
  cancel_at_period_end boolean not null default false,
  created_at timestamp with time zone default now() not null
);

-- 3. Create public.note table
create table public.note (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.user(id) on delete cascade not null,
  title text not null,
  content text not null default '',
  folder_name text,
  tags text[] not null default '{}',
  is_archived boolean not null default false,
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null
);

-- 4. Create public.usage_stats table
create table public.usage_stats (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.user(id) on delete cascade not null unique,
  notes_count integer not null default 0,
  notes_limit integer not null default 100,
  storage_bytes bigint not null default 0,
  storage_limit_bytes bigint not null default 5368709120, -- 5GB in bytes
  ai_usage_count integer not null default 0,
  ai_usage_limit integer not null default 0,
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null
);

-- 5. Create public.activity_log table
create table public.activity_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.user(id) on delete cascade not null,
  activity_type text not null, -- 'PAYMENT', 'AI_SUMMARY', 'SYNC', 'COLLAB', 'LOGIN' 등
  description text not null,
  status text,
  created_at timestamp with time zone default now() not null
);

-- 6. Functions and Triggers

-- Trigger function for creating public.user profile on auth signup
create or replace function public.handle_new_user()
returns trigger
security definer
set search_path = public
language plpgsql
as $$
begin
  -- public.user 생성
  insert into public.user (id, email, name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'name', new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.raw_user_meta_data->>'avatar_url', '')
  );

  -- 기본 FREE 구독 생성
  insert into public.subscription (user_id, plan, status, price)
  values (new.id, 'FREE', 'ACTIVE', 0);

  -- 기본 FREE 사용량 통계 생성
  insert into public.usage_stats (user_id, notes_count, notes_limit, storage_bytes, storage_limit_bytes, ai_usage_count, ai_usage_limit)
  values (new.id, 0, 100, 0, 5368709120, 0, 0);

  return new;
end;
$$;

-- Trigger to execute on auth.users insert
create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Trigger function for updating updated_at column
create or replace function public.update_updated_at_column()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Apply updated_at triggers
create or replace trigger set_note_updated_at
  before update on public.note
  for each row execute procedure public.update_updated_at_column();

create or replace trigger set_usage_stats_updated_at
  before update on public.usage_stats
  for each row execute procedure public.update_updated_at_column();


-- 7. Enable Row Level Security (RLS)
alter table public.user enable row level security;
alter table public.subscription enable row level security;
alter table public.note enable row level security;
alter table public.usage_stats enable row level security;
alter table public.activity_log enable row level security;

-- 8. Row Level Security Policies

-- user policies
create policy "Users can view their own profile" 
  on public.user for select 
  using (auth.uid() = id);

create policy "Users can update their own profile" 
  on public.user for update 
  using (auth.uid() = id);

-- subscription policies
create policy "Users can view their own subscription" 
  on public.subscription for select 
  using (auth.uid() = user_id);

-- note policies
create policy "Users can view their own notes" 
  on public.note for select 
  using (auth.uid() = user_id);

create policy "Users can create their own notes" 
  on public.note for insert 
  with check (auth.uid() = user_id);

create policy "Users can update their own notes" 
  on public.note for update 
  using (auth.uid() = user_id);

create policy "Users can delete their own notes" 
  on public.note for delete 
  using (auth.uid() = user_id);

-- usage_stats policies
create policy "Users can view their own usage stats" 
  on public.usage_stats for select 
  using (auth.uid() = user_id);

-- activity_log policies
create policy "Users can view their own activity logs" 
  on public.activity_log for select 
  using (auth.uid() = user_id);

create policy "Users can insert their own activity logs" 
  on public.activity_log for insert 
  with check (auth.uid() = user_id);
