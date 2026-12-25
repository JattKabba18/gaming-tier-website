-- KaaTia accounts, reviews, game lists, loadouts, arena champions and feedback.
-- Paste all of this into Supabase > SQL Editor and press Run. It is safe to run again after an update.

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null check (username ~ '^[A-Za-z0-9_]{3,20}$'),
  created timestamptz not null default now()
);
create unique index if not exists profiles_name on public.profiles (lower(username));

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  game text not null check (game ~ '^[a-z0-9-]{1,200}$'),
  name text not null check (char_length(name) between 1 and 200),
  cover text not null default '' check (cover ~ '^[A-Za-z0-9_-]{0,60}$'),
  rating smallint not null check (rating between 1 and 10),
  body text not null default '' check (char_length(body) <= 4000),
  spoiler boolean not null default false,
  updated timestamptz not null default now(),
  unique (user_id, game)
);
create index if not exists reviews_game on public.reviews (game, updated desc);
create index if not exists reviews_new on public.reviews (updated desc);

create table if not exists public.shelf (
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  game text not null check (game ~ '^[a-z0-9-]{1,200}$'),
  name text not null check (char_length(name) between 1 and 200),
  cover text not null default '' check (cover ~ '^[A-Za-z0-9_-]{0,60}$'),
  status text not null check (status in ('playing', 'played', 'want', 'dropped')),
  updated timestamptz not null default now(),
  primary key (user_id, game)
);

create table if not exists public.lists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 80),
  note text not null default '' check (char_length(note) <= 500),
  updated timestamptz not null default now()
);
create index if not exists lists_user on public.lists (user_id, updated desc);

create table if not exists public.list_items (
  list_id uuid not null references public.lists (id) on delete cascade,
  game text not null check (game ~ '^[a-z0-9-]{1,200}$'),
  name text not null check (char_length(name) between 1 and 200),
  cover text not null default '' check (cover ~ '^[A-Za-z0-9_-]{0,60}$'),
  added timestamptz not null default now(),
  primary key (list_id, game)
);

create table if not exists public.loadouts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  game text not null check (game ~ '^[a-z0-9-]{1,200}$'),
  name text not null check (char_length(name) between 1 and 200),
  cover text not null default '' check (cover ~ '^[A-Za-z0-9_-]{0,60}$'),
  title text not null check (char_length(title) between 1 and 80),
  slots jsonb not null default '[]' check (jsonb_typeof(slots) = 'array' and char_length(slots::text) <= 6000),
  note text not null default '' check (char_length(note) <= 1500),
  updated timestamptz not null default now()
);
create index if not exists loadouts_game on public.loadouts (game, updated desc);
create index if not exists loadouts_user on public.loadouts (user_id, updated desc);

create table if not exists public.champions (
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  arena text not null check (arena ~ '^[a-z0-9-]{1,60}$'),
  pick text not null check (pick ~ '^[a-z0-9-]{1,120}$'),
  updated timestamptz not null default now(),
  primary key (user_id, arena)
);

create table if not exists public.reports (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  kind text not null check (kind in ('review', 'loadout', 'list')),
  target uuid not null,
  reason text not null default '' check (char_length(reason) <= 500),
  created timestamptz not null default now(),
  unique (user_id, kind, target)
);

-- Everyone can read what people share. Only the owner can add, change or remove their own.
alter table public.profiles enable row level security;
alter table public.reviews enable row level security;
alter table public.shelf enable row level security;
alter table public.lists enable row level security;
alter table public.list_items enable row level security;
alter table public.loadouts enable row level security;
alter table public.champions enable row level security;
alter table public.reports enable row level security;

do $$ declare t text; begin
  foreach t in array array['profiles', 'reviews', 'shelf', 'lists', 'list_items', 'loadouts', 'champions'] loop
    execute format('drop policy if exists "read" on public.%I', t);
    execute format('create policy "read" on public.%I for select using (true)', t);
  end loop;
  foreach t in array array['reviews', 'shelf', 'lists', 'loadouts', 'champions'] loop
    execute format('drop policy if exists "own" on public.%I', t);
    execute format('create policy "own" on public.%I for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))', t);
  end loop;
end $$;
drop policy if exists "own" on public.profiles;
create policy "own" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
drop policy if exists "own" on public.list_items;
create policy "own" on public.list_items for all to authenticated
  using (exists (select 1 from public.lists l where l.id = list_id and l.user_id = (select auth.uid())))
  with check (exists (select 1 from public.lists l where l.id = list_id and l.user_id = (select auth.uid())));
-- Reports can be sent but not read back. You see them in Supabase > Table Editor > reports.
drop policy if exists "send" on public.reports;
create policy "send" on public.reports for insert to authenticated with check (user_id = (select auth.uid()));

revoke all on public.profiles, public.reviews, public.shelf, public.lists, public.list_items, public.loadouts, public.champions, public.reports from anon, authenticated;
grant usage on schema public to anon, authenticated;
grant select on public.profiles, public.reviews, public.shelf, public.lists, public.list_items, public.loadouts, public.champions to anon, authenticated;
grant insert, update, delete on public.reviews, public.shelf, public.lists, public.list_items, public.loadouts, public.champions to authenticated;
grant update (username) on public.profiles to authenticated;
grant insert (kind, target, reason) on public.reports to authenticated;

-- Limits, so one person cannot fill the database.
create or replace function public.cap_rows() returns trigger language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  if tg_table_name = 'list_items' then
    execute format('select count(*) from public.%I where list_id = $1', tg_table_name) into n using new.list_id;
  else
    execute format('select count(*) from public.%I where user_id = $1', tg_table_name) into n using new.user_id;
  end if;
  if n >= tg_argv[0]::int then raise exception 'You have reached the limit of % here.', tg_argv[0]; end if;
  return new;
end $$;
do $$ declare r record; begin
  for r in select * from (values ('reviews', 2000), ('shelf', 5000), ('lists', 100), ('list_items', 500), ('loadouts', 300), ('champions', 400), ('reports', 200)) as v (t, n) loop
    execute format('drop trigger if exists cap on public.%I', r.t);
    execute format('create trigger cap before insert on public.%I for each row execute function public.cap_rows(%s)', r.t, r.n);
  end loop;
end $$;

-- A profile appears by itself when someone signs up.
create or replace function public.new_player() returns trigger language plpgsql security definer set search_path = '' as $$
declare base text; pick text; i int := 0;
begin
  base := left(regexp_replace(coalesce(new.raw_user_meta_data ->> 'username', new.raw_user_meta_data ->> 'preferred_username', new.raw_user_meta_data ->> 'nickname', ''), '[^A-Za-z0-9_]', '', 'g'), 20);
  if char_length(base) < 3 then base := 'player'; end if;
  pick := base;
  while exists (select 1 from public.profiles p where lower(p.username) = lower(pick)) or pick = 'player' loop
    i := i + 1; pick := left(base, 16) || floor(random() * 9000 + 1000)::int::text; exit when i > 50;
  end loop;
  insert into public.profiles (id, username) values (new.id, pick);
  return new;
end $$;
drop trigger if exists new_player on auth.users;
create trigger new_player after insert on auth.users for each row execute function public.new_player();

-- "Delete my account" on the profile page.
create or replace function public.delete_me() returns void language sql security definer set search_path = '' as $$
  delete from auth.users where id = auth.uid();
$$;
revoke all on function public.delete_me() from public, anon;
grant execute on function public.delete_me() to authenticated;
revoke all on function public.new_player() from public, anon, authenticated;
revoke all on function public.cap_rows() from public, anon, authenticated;

-- Totals for the arenas and game pages.
create or replace view public.arena_counts with (security_invoker = true) as
  select arena, pick, count(*)::int as votes from public.champions group by arena, pick;
create or replace view public.game_scores with (security_invoker = true) as
  select game, round(avg(rating), 1)::float as score, count(*)::int as reviews from public.reviews group by game;
grant select on public.arena_counts, public.game_scores to anon, authenticated;

-- The feedback board. People can add and edit their own posts and give one point to each.
-- Only you change the status: Supabase > Table Editor > feedback > status (open, planned, doing, done or closed).
create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() constraint feedback_user_id_fkey references public.profiles (id) on delete cascade,
  kind text not null check (kind in ('suggestion', 'bug', 'idea', 'content', 'other')),
  title text not null check (char_length(title) between 5 and 100),
  body text not null default '' check (char_length(body) <= 2000),
  status text not null default 'open' check (status in ('open', 'planned', 'doing', 'done', 'closed')),
  points int not null default 0,
  created timestamptz not null default now()
);
create index if not exists feedback_top on public.feedback (points desc);
create index if not exists feedback_new on public.feedback (created desc);
create index if not exists feedback_user on public.feedback (user_id);
create table if not exists public.feedback_votes (
  post uuid not null references public.feedback (id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  primary key (post, user_id)
);
create index if not exists feedback_votes_user on public.feedback_votes (user_id);
alter table public.feedback enable row level security;
alter table public.feedback_votes enable row level security;
drop policy if exists "read" on public.feedback;
create policy "read" on public.feedback for select using (true);
drop policy if exists "own" on public.feedback;
create policy "own" on public.feedback for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
-- Nobody can see who gave a point, only the total.
drop policy if exists "own" on public.feedback_votes;
create policy "own" on public.feedback_votes for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
revoke all on public.feedback, public.feedback_votes from anon, authenticated;
grant select on public.feedback, public.feedback_votes to anon, authenticated;
grant insert (kind, title, body), update (kind, title, body), delete on public.feedback to authenticated;
grant insert (post, user_id), delete on public.feedback_votes to authenticated;
create or replace function public.count_points() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then update public.feedback set points = points + 1 where id = new.post;
  else update public.feedback set points = points - 1 where id = old.post; end if;
  return null;
end $$;
revoke all on function public.count_points() from public, anon, authenticated;
drop trigger if exists points on public.feedback_votes;
create trigger points after insert or delete on public.feedback_votes for each row execute function public.count_points();
drop trigger if exists cap on public.feedback;
create trigger cap before insert on public.feedback for each row execute function public.cap_rows(100);
drop trigger if exists cap on public.feedback_votes;
create trigger cap before insert on public.feedback_votes for each row execute function public.cap_rows(5000);
alter table public.reports drop constraint if exists reports_kind_check;
alter table public.reports add constraint reports_kind_check check (kind in ('review', 'loadout', 'list', 'feedback'));

-- Steam. Filled in only by the "steam" function (supabase/functions/steam), after Steam has confirmed whose account it is.
-- The owner can hide it from others or remove it, but not change the numbers.
create table if not exists public.steam (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  steam_id text not null unique check (steam_id ~ '^[0-9]{17}$'),
  name text not null default '',
  avatar text not null default '',
  level int,
  total int not null default 0,
  minutes bigint not null default 0,
  recent int not null default 0,
  games jsonb not null default '[]' check (jsonb_typeof(games) = 'array'),
  hidden boolean not null default false,
  shown boolean not null default true,
  synced timestamptz not null default now()
);
alter table public.steam enable row level security;
drop policy if exists "read" on public.steam;
create policy "read" on public.steam for select using (shown or user_id = (select auth.uid()));
drop policy if exists "show" on public.steam;
create policy "show" on public.steam for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists "drop" on public.steam;
create policy "drop" on public.steam for delete to authenticated using (user_id = (select auth.uid()));
revoke all on public.steam from anon, authenticated;
grant select on public.steam to anon, authenticated;
grant update (shown), delete on public.steam to authenticated;
grant select, insert, update, delete on public.steam to service_role;
