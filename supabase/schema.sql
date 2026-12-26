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

drop function if exists public.delete_me(); -- the newer one, further down, asks for the username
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

-- Words that don't belong on the site: the same rules as words.js, checked here so nobody can get around them.
-- The lists are in ROT13 (every letter moved 13 places).
create or replace function public.unrot(t text) returns text language sql immutable set search_path = '' as $$
  select translate(t, 'abcdefghijklmnopqrstuvwxyz', 'nopqrstuvwxyzabcdefghijklm')
$$;
create or replace function public.flat(t text) returns text language sql immutable set search_path = '' as $$
  select regexp_replace(normalize(coalesce(t, ''), NFKD), '[\u0300-\u036f\u200b-\u200f\u2060\ufeff\u00ad]', '', 'g')
$$;
create or replace function public.rude_text(t text) returns boolean language sql immutable set search_path = '' as $$
  select regexp_replace(translate(regexp_replace(regexp_replace(lower(public.flat(t)), '(^|\s)["''(\[]*[$@#]?[0-9][0-9.,:/%$!+-]*["'')\]]*(?=\s|$)', '\1 ', 'g'), '!+(?![a-z0-9])', ' ', 'g'), '013457@$!', 'oieastasi'), public.unrot('fphagubecr|gurencvfg|nfuxranmv|zvfuvg|fuvvgnxr|fuvgmh|fuvgnxr|fuvgnen|fuvggvz|ergneqnag|ornarel|anmvbanyr|cbeaguvc'), ' ', 'g')
    ~ public.unrot('s+h+p+x|(^|[^n-m])(shx|spx|shd)(f|re|ref|vat|va|rq)?([^n-m]|$)|(^|[^n-m])(ohyy|ubefr|ncr|ong|qbt|qvc|qhzo|puvpxra|wnpx)?f+u+v+g+|(^|[^n-m])p+h+a+g+(f|l|vfu)?([^n-m]|$)|(^|[^n-m])o+v+g+p+u+(rf|l|vat|va|rq|vrfg)?([^n-m]|$)|(^|[^n-m])(qhzo|wnpx)?(nff|nefr)ubyrf?([^n-m]|$)|pbpxfhpx|(^|[^n-m])qvpx(urnq|snpr|fhpxre|jnq)f?([^n-m]|$)|(^|[^n-m])(chffl|chffvrf|gjngf?|jnax(f|re|ref|vat|rq)?|wvmm|phz(f|zvat|fubg|fubgf)?|qvyqbf?|(oybj|unaq|evz) ?wbof?|zvysf?|gvgf|gvgg(l|vrf)|obbof?|fyhgf?|fyhggl|juberf?|uragnv)([^n-m]|$)|(^|[^n-m])cbea|(^|[^n-m])(fnaq)?a+v+t+t+(re|n|nu|nm|hu)f?([^n-m]|$)|(^|[^n-m])(sntf?|sntt?bgf?|snttl|xvxrf?|tbbxf?|fcvpf?|jrgonpxf?|genaa(l|vrf)|ergneq(f|rq)?|ornaref?|enturnqf?|gbjryurnqf?|furznyrf?|xlf)([^n-m]|$)|(^|[^n-m])s[^n-m]+h[^n-m]+p[^n-m]+x([^n-m]|$)|(^|[^n-m])f[^n-m]+u[^n-m]+v[^n-m]+g([^n-m]|$)|(^|[^n-m])p[^n-m]+h[^n-m]+a[^n-m]+g([^n-m]|$)|(^|[^n-m])o[^n-m]+v[^n-m]+g[^n-m]+p[^n-m]+u([^n-m]|$)|(^|[^n-m])a[^n-m]+v[^n-m]+t[^n-m]+t[^n-m]+r[^n-m]+e([^n-m]|$)|(^|[^n-m])a[^n-m]+v[^n-m]+t[^n-m]+t[^n-m]+n([^n-m]|$)|(^|[^n-m])s[^n-m]+n[^n-m]+t[^n-m]+t[^n-m]+b[^n-m]+g([^n-m]|$)')
$$;
create or replace function public.rude_name(t text) returns boolean language sql immutable set search_path = '' as $$
  with a as (select regexp_replace(translate(lower(regexp_replace(regexp_replace(public.flat(t), '(19|20)[0-9][0-9]', '', 'g'), '([a-z])([A-Z])', '\1_\2', 'g')), '0134579', 'oieastg'), public.unrot('fphagubecr|gurencvfg|nfuxranmv|zvfuvg|fuvvgnxr|fuvgmh|fuvgnxr|fuvgnen|fuvggvz|ergneqnag|ornarel|anmvbanyr|cbeaguvc'), '-', 'g') as x)
  select x ~ public.unrot('s+h+p+x|(^|_)sh(x|d|pp)(re|h|lbh|vat)?f?(_|$)|(^|[^nbh])f+u+v+g|phag|o+v+g+p+u|(nff|nefr)_?ubyr|pbpx_?fhpx|(^|_)pbpxf?(_|$)|(ovt|zl|lbhe|fznyy|gval|uhtr|uneq|fhpx|yvpx)_?qvpx|qvpx_?(urnq|snpr|fhpx|cvp|cvpf|jnq)|chffl|chffvrf|qvyqb|wvmm|cravf|intvan|fyhg|juber|cbea|uragnv|oybj_?wbo|unaq_?wbo|evz_?wbo|tnat_?onat|znfgheong|betnfz|rwnphyng|(^|_)(gjngf?|jnax(re|ref|vat)?|gvgf|gvgg(l|vrf)|obbo(f|vrf)?|phz(f|zvat|fubg|qhzc|fyhg)?|nany|nahf|zvysf?|frk(l|gvat)?|ahqrf?|encr(f|q)?|encvat|vaprfg|sntf?|xvxrf?|tbbxf?|fcvpf?|crqbf?|xlf|xxx|qlxrf?|puvaxf?)(_|$)|a+v+t+t+(re|n)|sntt?bg|jrgonpx|genaal|genaavrf|ergneq|ornare|enturnq|gbjryurnq|furznyr|encvfg|zbyrfg|cnrqb|crqbcu|crqbs|orfgvnyvg|arpebcuvy|uvgyre|anmv|(^|_)urvy_|trfgncb|ubybpnhfg|ylapu_?zbo|juvgr_?cbjre|xvyy_?lbhefrys|puvyq_?nohf') or replace(x, '_', '') ~ public.unrot('s+h+p+x|a+v+t+t+(re|n)|sntt?bg|uvgyre') from a
$$;
create or replace function public.held_name(t text) returns boolean language sql immutable set search_path = '' as $$
  select lower(t) ~ public.unrot('^(nqzva|nqzvavfgengbe|zbqrengbe|zbq|zbqf|fhccbeg|uryc|fgnss|grnz|bssvpvny|flfgrz|ebbg|bjare|xnngvn|xnngvn_?(nqzva|fhccbeg|uryc|fgnss|grnz|bssvpvny|zbq)|fgrnz|kobk|cynlfgngvba|avagraqb|ahyy|haqrsvarq|nabalzbhf|qryrgrq|rirelbar|zr|lbh|cynlre)$')
$$;
-- What the username box asks while someone types: ok, taken, yours, rude, held or shape.
create or replace function public.name_check(name text) returns text language sql stable security definer set search_path = '' as $$
  select case when name is null or name !~ '^[A-Za-z0-9_]{3,20}$' then 'shape'
    when exists (select 1 from public.profiles p where lower(p.username) = lower(name) and p.id = (select auth.uid())) then 'yours'
    when public.rude_name(name) then 'rude' when public.held_name(name) then 'held'
    when exists (select 1 from public.profiles p where lower(p.username) = lower(name)) then 'taken' else 'ok' end
$$;
create or replace function public.keep_clean() returns trigger language plpgsql security definer set search_path = '' as $$
declare j jsonb := to_jsonb(new); c text; begin
  if tg_table_name = 'profiles' then
    if tg_op = 'UPDATE' and new.username = old.username then return new; end if;
    if public.rude_name(new.username) or (public.held_name(new.username) and not (tg_op = 'UPDATE' and lower(new.username) = lower(old.username))) then raise exception 'That username isn’t allowed. Pick another one.'; end if;
    return new;
  end if;
  foreach c in array tg_argv loop
    if public.rude_text(j ->> c) then raise exception 'Please take out the swear words or slurs, then save again.'; end if;
  end loop;
  return new;
end $$;
do $$ declare r record; begin
  for r in select * from (values ('profiles', 'username', ''), ('reviews', 'body', 'body'), ('lists', 'title, note', 'title,note'), ('loadouts', 'title, note, slots', 'title,note,slots'), ('feedback', 'title, body', 'title,body')) as v (t, cols, args) loop
    execute format('drop trigger if exists clean on public.%I', r.t);
    execute format('create trigger clean before insert or update of %s on public.%I for each row execute function public.keep_clean(%s)', r.cols, r.t, (select coalesce(string_agg(quote_literal(x), ', '), '') from unnest(string_to_array(r.args, ',')) x where x <> ''));
  end loop;
end $$;
revoke all on function public.keep_clean(), public.unrot(text), public.flat(text), public.rude_text(text), public.rude_name(text), public.held_name(text), public.name_check(text) from public, anon, authenticated;
grant execute on function public.name_check(text) to anon, authenticated;

-- A profile appears by itself when someone signs up. A name that isn't allowed becomes player1234, and they are asked for another.
create or replace function public.new_player() returns trigger language plpgsql security definer set search_path = '' as $$
declare base text; pick text; i int := 0;
begin
  base := left(regexp_replace(coalesce(new.raw_user_meta_data ->> 'username', new.raw_user_meta_data ->> 'preferred_username', new.raw_user_meta_data ->> 'nickname', ''), '[^A-Za-z0-9_]', '', 'g'), 20);
  if char_length(base) < 3 or public.rude_name(base) or public.held_name(base) then base := 'player'; end if;
  pick := base;
  while exists (select 1 from public.profiles p where lower(p.username) = lower(pick)) or pick = 'player' loop
    i := i + 1; pick := left(base, 16) || floor(random() * 9000 + 1000)::int::text; exit when i > 50;
  end loop;
  insert into public.profiles (id, username) values (new.id, pick);
  return new;
end $$;
revoke all on function public.new_player() from public, anon, authenticated;

-- Deleting an account needs the username typed out, here as well as on the page.
create or replace function public.delete_me(name text) returns void language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.profiles p where p.id = (select auth.uid()) and lower(p.username) = lower(btrim(name))) then raise exception 'That isn’t your username, so nothing was deleted.'; end if;
  delete from auth.users where id = (select auth.uid());
end $$;
revoke all on function public.delete_me(text) from public, anon;
grant execute on function public.delete_me(text) to authenticated;

-- Other platforms people link. Filled in only by the "platforms" function, after the owner proved the account is theirs.
-- games: [[id, name, minutes or null, minutes in two weeks or null, achievements earned, achievements there are, last played, console], ...]
create table if not exists public.links (
  user_id uuid not null references public.profiles (id) on delete cascade,
  platform text not null check (platform in ('xbox', 'retro')),
  ext_id text not null check (char_length(ext_id) between 1 and 64),
  name text not null default '',
  avatar text not null default '',
  points int,
  total int not null default 0,
  minutes bigint,
  games jsonb not null default '[]' check (jsonb_typeof(games) = 'array'),
  hidden boolean not null default false,
  shown boolean not null default true,
  synced timestamptz not null default now(),
  primary key (user_id, platform),
  unique (platform, ext_id)
);
-- Hours people type in themselves, for platforms that don't let websites read them.
create table if not exists public.hours (
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  game text not null check (game ~ '^[a-z0-9-]{1,200}$'),
  name text not null check (char_length(name) between 1 and 200),
  cover text not null default '' check (cover ~ '^[A-Za-z0-9_-]{0,60}$'),
  platform text not null check (platform in ('xbox', 'playstation', 'nintendo', 'epic', 'gog', 'battlenet', 'riot', 'ea', 'ubisoft', 'mobile', 'other')),
  minutes int not null check (minutes between 1 and 6000000),
  updated timestamptz not null default now(),
  primary key (user_id, game, platform)
);
-- Names people use on other platforms, so friends can find them: {"playstation": "KaaTia"}
create table if not exists public.tags (
  user_id uuid primary key default auth.uid() references public.profiles (id) on delete cascade,
  tags jsonb not null default '{}' check (jsonb_typeof(tags) = 'object' and char_length(tags::text) <= 900)
);
-- How often someone asked another platform for something, so nobody can use up the site's share.
create table if not exists public.asks (
  user_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null,
  at timestamptz not null default now()
);
create index if not exists asks_user on public.asks (user_id, kind, at);
alter table public.links enable row level security;
alter table public.hours enable row level security;
alter table public.tags enable row level security;
alter table public.asks enable row level security;
drop policy if exists "read" on public.links;
create policy "read" on public.links for select using (shown or user_id = (select auth.uid()));
drop policy if exists "show" on public.links;
create policy "show" on public.links for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists "drop" on public.links;
create policy "drop" on public.links for delete to authenticated using (user_id = (select auth.uid()));
do $$ declare t text; begin
  foreach t in array array['hours', 'tags'] loop
    execute format('drop policy if exists "read" on public.%I', t);
    execute format('create policy "read" on public.%I for select using (true)', t);
    execute format('drop policy if exists "own" on public.%I', t);
    execute format('create policy "own" on public.%I for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))', t);
  end loop;
end $$;
revoke all on public.links, public.hours, public.tags, public.asks from anon, authenticated;
grant select on public.links, public.hours, public.tags to anon, authenticated;
grant update (shown), delete on public.links to authenticated;
grant insert, update, delete on public.hours, public.tags to authenticated;
grant select, insert, update, delete on public.links, public.asks to service_role;
drop trigger if exists cap on public.hours;
create trigger cap before insert on public.hours for each row execute function public.cap_rows(2000);
drop trigger if exists clean on public.tags;
create trigger clean before insert or update of tags on public.tags for each row execute function public.keep_clean('tags');

-- Profile pictures. Each person has a folder with their own id in the "avatars" bucket, and at most five files in it.
alter table public.profiles add column if not exists avatar text not null default '';
-- False until someone who came through Google or Discord has chosen a username.
alter table public.profiles add column if not exists named boolean not null default true;
alter table public.profiles drop constraint if exists profiles_avatar_own;
alter table public.profiles add constraint profiles_avatar_own check (avatar = '' or (avatar ~ '^[0-9a-f-]{36}/[0-9a-z]{6,24}\.(webp|jpg)$' and left(avatar, 36) = id::text));
grant update (avatar) on public.profiles to authenticated;
create or replace function public.keep_clean() returns trigger language plpgsql security definer set search_path = '' as $$
declare j jsonb := to_jsonb(new); c text; begin
  if tg_table_name = 'profiles' then
    if tg_op = 'UPDATE' then new.named := true; end if;
    if tg_op = 'UPDATE' and new.username = old.username then return new; end if;
    if public.rude_name(new.username) or (public.held_name(new.username) and not (tg_op = 'UPDATE' and lower(new.username) = lower(old.username))) then raise exception 'That username isn’t allowed. Pick another one.'; end if;
    return new;
  end if;
  foreach c in array tg_argv loop
    if public.rude_text(j ->> c) then raise exception 'Please take out the swear words or slurs, then save again.'; end if;
  end loop;
  return new;
end $$;
create or replace function public.new_player() returns trigger language plpgsql security definer set search_path = '' as $$
declare asked text := new.raw_user_meta_data ->> 'username'; base text; pick text; i int := 0;
begin
  if coalesce(new.raw_app_meta_data ->> 'provider', 'email') <> 'email' then asked := null; end if;
  base := left(regexp_replace(coalesce(asked, ''), '[^A-Za-z0-9_]', '', 'g'), 20);
  if char_length(base) < 3 or public.rude_name(base) or public.held_name(base) then base := 'player'; end if;
  pick := base;
  while exists (select 1 from public.profiles p where lower(p.username) = lower(pick)) or pick = 'player' loop
    i := i + 1; pick := left(base, 16) || floor(random() * 9000 + 1000)::int::text; exit when i > 50;
  end loop;
  insert into public.profiles (id, username, named) values (new.id, pick, pick is not distinct from asked);
  return new;
end $$;
revoke all on function public.new_player(), public.keep_clean() from public, anon, authenticated;
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values ('avatars', 'avatars', true, 307200, array['image/webp', 'image/jpeg'])
  on conflict (id) do update set public = true, file_size_limit = 307200, allowed_mime_types = array['image/webp', 'image/jpeg'];
create or replace function public.few_pictures() returns boolean language sql stable security definer set search_path = '' as $$
  select count(*) < 5 from storage.objects where bucket_id = 'avatars' and name like (select auth.uid())::text || '/%'
$$;
revoke all on function public.few_pictures() from public, anon;
grant execute on function public.few_pictures() to authenticated;
drop policy if exists "avatars own add" on storage.objects;
create policy "avatars own add" on storage.objects for insert to authenticated with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text and array_length(storage.foldername(name), 1) = 1 and public.few_pictures());
drop policy if exists "avatars own see" on storage.objects;
create policy "avatars own see" on storage.objects for select to authenticated using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists "avatars own remove" on storage.objects;
create policy "avatars own remove" on storage.objects for delete to authenticated using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
alter table public.reports drop constraint if exists reports_kind_check;
alter table public.reports add constraint reports_kind_check check (kind in ('review', 'loadout', 'list', 'feedback', 'profile'));
