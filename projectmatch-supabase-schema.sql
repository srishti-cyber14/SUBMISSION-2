-- ProjectMatch Supabase schema

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  username text unique,
  college text,
  year text,
  branch text,
  bio text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.user_skills (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  skill_id uuid not null references public.skills(id) on delete cascade,
  unique(user_id, skill_id)
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text not null,
  category text not null default 'General',
  status text not null default 'open' check (status in ('open', 'closed')),
  max_members integer not null default 5 check (max_members > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.project_skills (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  skill_id uuid not null references public.skills(id) on delete cascade,
  unique(project_id, skill_id)
);

create table if not exists public.project_members (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null default 'member' check (role in ('member', 'owner')),
  joined_at timestamptz not null default now(),
  unique(project_id, user_id)
);

create table if not exists public.join_requests (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'rejected')),
  motivation text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(project_id, user_id)
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, username)
  values (
    new.id,
    coalesce(
      nullif(new.raw_user_meta_data ->> 'full_name', ''),
      nullif(new.raw_user_meta_data ->> 'name', ''),
      split_part(new.email, '@', 1)
    ),
    coalesce(new.raw_user_meta_data ->> 'username', split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

create or replace function public.update_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at
before update on public.profiles
for each row execute procedure public.update_updated_at();

create trigger projects_updated_at
before update on public.projects
for each row execute procedure public.update_updated_at();

create trigger join_requests_updated_at
before update on public.join_requests
for each row execute procedure public.update_updated_at();

alter table public.profiles enable row level security;
alter table public.skills enable row level security;
alter table public.user_skills enable row level security;
alter table public.projects enable row level security;
alter table public.project_skills enable row level security;
alter table public.project_members enable row level security;
alter table public.join_requests enable row level security;

create policy "Public profiles are viewable by everyone"
on public.profiles
for select
using (true);

create policy "Users can update their own profile"
on public.profiles
for update
using (auth.uid() = id)
with check (auth.uid() = id);

create policy "Users can insert their own profile"
on public.profiles
for insert
with check (auth.uid() = id);

create policy "Anyone can view skills"
on public.skills
for select
using (true);

create policy "Users can manage their own user skills"
on public.user_skills
for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Anyone can view projects"
on public.projects
for select
using (true);

create policy "Users can create their own projects"
on public.projects
for insert
with check (auth.uid() = owner_id);

create policy "Project owners can update or delete their own projects"
on public.projects
for update using (auth.uid() = owner_id)
with check (auth.uid() = owner_id);

create policy "Project owners can delete their own projects"
on public.projects
for delete
using (auth.uid() = owner_id);

create policy "Anyone can view project skills"
on public.project_skills
for select
using (true);

create policy "Project owners can manage project skills"
on public.project_skills
for all
using (
  exists (
    select 1
    from public.projects p
    where p.id = project_skills.project_id
      and p.owner_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from public.projects p
    where p.id = project_skills.project_id
      and p.owner_id = auth.uid()
  )
);

create policy "Anyone can view project memberships"
on public.project_members
for select
using (true);

create policy "Users cannot insert project members directly"
on public.project_members
for insert
with check (false);

create policy "Project owners can manage project membership"
on public.project_members
for update
using (
  exists (
    select 1
    from public.projects p
    where p.id = project_members.project_id
      and p.owner_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from public.projects p
    where p.id = project_members.project_id
      and p.owner_id = auth.uid()
  )
);

create policy "Users can create join requests for themselves"
on public.join_requests
for insert
with check (
  auth.uid() = user_id
  and auth.role() = 'authenticated'
);

create policy "Users can view their own join requests"
on public.join_requests
for select
using (auth.uid() = user_id);

create policy "Project owners can view join requests for their own projects"
on public.join_requests
for select
using (
  exists (
    select 1
    from public.projects p
    where p.id = join_requests.project_id
      and p.owner_id = auth.uid()
  )
);

create policy "Anyone can read join requests needed for the app flow"
on public.join_requests
for select
using (true);

create policy "Users cannot modify other user's join requests"
on public.join_requests
for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Project owners can accept or reject requests for their own projects"
on public.join_requests
for update
using (
  exists (
    select 1
    from public.projects p
    where p.id = join_requests.project_id
      and p.owner_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from public.projects p
    where p.id = join_requests.project_id
      and p.owner_id = auth.uid()
  )
);

create policy "Users cannot delete join requests"
on public.join_requests
for delete using (false);

create policy "Users can view their own skills"
on public.user_skills
for select
using (auth.uid() = user_id);

create policy "Users can view project members if they are project members or owner"
on public.project_members
for select
using (
  auth.uid() = user_id
  or exists (
    select 1
    from public.projects p
    where p.id = project_members.project_id
      and p.owner_id = auth.uid()
  )
);

create index if not exists idx_projects_owner_id on public.projects(owner_id);
create index if not exists idx_project_members_project_id on public.project_members(project_id);
create index if not exists idx_join_requests_project_id on public.join_requests(project_id);
create index if not exists idx_user_skills_user_id on public.user_skills(user_id);
create index if not exists idx_project_skills_project_id on public.project_skills(project_id);
