create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  name text,
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.search_history (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  query text not null,
  latitude double precision,
  longitude double precision,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, email, name)
  values (new.id, new.email, new.raw_user_meta_data ->> 'name');
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

alter table public.profiles enable row level security;
alter table public.search_history enable row level security;

drop policy if exists "Users view own profile" on public.profiles;
drop policy if exists "Admins view profiles" on public.profiles;
drop policy if exists "Users view own searches" on public.search_history;
drop policy if exists "Users create own searches" on public.search_history;
drop policy if exists "Users delete own searches" on public.search_history;

create policy "Users view own profile"
on public.profiles for select to authenticated
using (auth.uid() = id);

create policy "Admins view profiles"
on public.profiles for select to authenticated
using (public.is_admin());

create policy "Users view own searches"
on public.search_history for select to authenticated
using (auth.uid() = user_id);

create policy "Users create own searches"
on public.search_history for insert to authenticated
with check (auth.uid() = user_id);

create policy "Users delete own searches"
on public.search_history for delete to authenticated
using (auth.uid() = user_id);

grant usage on schema public to authenticated;
grant select on public.profiles to authenticated;
grant select, insert, delete on public.search_history to authenticated;
grant usage, select on all sequences in schema public to authenticated;
