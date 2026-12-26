-- PhylloVex database. Runs on PostgreSQL, or on PGlite (PostgreSQL inside Node) during development.
-- Safe to run again: everything is "if not exists" or "or replace".

create sequence if not exists application_no start 205;
create sequence if not exists report_no start 1052;
create sequence if not exists outbreak_no start 34;
create sequence if not exists farmer_no start 718;

-- Reviewers and administrators. Farmers are kept apart, in their own table.
create table if not exists people (
  id text primary key,
  name text not null,
  email text not null,
  role text not null check (role in ('Reviewer', 'Lead reviewer', 'Administrator')),
  country text not null default '',
  places text[] not null default '{}',
  crops text[] not null default '{}',
  langs text[] not null default '{}',
  status text not null check (status in ('Active', 'Trial', 'Away', 'Invited', 'Paused')),
  password_hash text,
  invite_code text unique,          -- secret part of an invitation link
  invite_expires timestamptz,
  last_seen timestamptz,
  created_at timestamptz not null default now()
);
create unique index if not exists people_email on people (lower(email));

create table if not exists sessions (
  token_hash text primary key,      -- only a fingerprint is stored, never the token itself
  person_id text not null,
  expires_at timestamptz not null
);
-- One-time links for choosing a new password.
create table if not exists password_links (
  token_hash text primary key,
  person_id text not null,
  expires_at timestamptz not null
);

create table if not exists countries (
  id text primary key,              -- two-letter code
  status text not null default 'preparing' check (status in ('open', 'preparing')),
  levels text[] not null,
  langs text[] not null,
  ready text[] not null default '{}',
  needs text[] not null default '{}',
  created_at timestamptz not null default now()
);
create table if not exists places (
  id text primary key,              -- "RW/Huye"
  country text not null,
  name text not null,
  created_at timestamptz not null default now()
);

create table if not exists applications (
  id text primary key,              -- "A-205", shown to administrators
  code text not null unique,        -- secret reference the applicant keeps
  name text not null,
  email text not null,
  country text not null,
  place text not null,
  crops text[] not null,
  langs text[] not null,
  job text not null,
  years text not null,
  proof text[] not null,
  proof_file text,
  referee text not null,
  interest text not null default '',
  via text not null check (via in ('applied', 'invited', 'more')),
  stage text not null default 'check' check (stage in ('check', 'test', 'trial', 'approved', 'declined')),
  checks text[] not null default '{}',
  question text,
  reply text,
  score int,
  trial_done int,
  trial_agreed int,
  reason text,
  person_id text,
  history text[] not null default '{}',
  created_at timestamptz not null default now()
);

create table if not exists farmers (
  id text primary key,
  no int not null unique,
  token_hash text unique,
  country text not null,
  place text not null,
  area text not null default '',
  crops text[] not null,
  lang text not null default 'en',
  lat double precision not null,
  lng double precision not null,
  created_at timestamptz not null default now()
);
create index if not exists farmers_place on farmers (country, place);

create table if not exists outbreaks (
  id text primary key,
  problem_id text not null,
  country text not null,
  place text not null,
  area text not null,
  lat double precision not null,
  lng double precision not null,
  priority text not null check (priority in ('High', 'Medium', 'Watch')),
  reasons text[] not null default '{}',
  across text,                      -- a neighbouring country it may reach
  created_at timestamptz not null default now()
);

create table if not exists reports (
  id text primary key,
  farmer_id text not null,
  photo text not null,
  problem_id text not null,
  country text not null,
  place text not null,
  area text not null,
  lat double precision not null,
  lng double precision not null,
  confidence int not null check (confidence between 0 and 100),
  farmer_says text not null,
  context text not null default '',
  blurred boolean not null default false,
  status text not null default 'waiting' check (status in ('waiting', 'confirmed', 'dismissed')),
  outbreak_id text,
  asked text,                       -- a colleague who was asked to look
  asked_note text,
  decided_by text,
  decided_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists reports_place on reports (country, place, status);

-- What people on trial decided. It counts only after a lead reviewer agrees.
create table if not exists trial_decisions (
  id text primary key,
  person_id text not null,
  application_id text not null,
  report_id text,
  photo text not null,
  crop text not null,
  place text not null,
  country text not null default 'RW',
  said text not null,               -- problem id, or '' for "can't tell"
  why text not null default '',
  agreed boolean,
  judged_by text,
  created_at timestamptz not null default now()
);

create table if not exists warnings (
  id text primary key,
  outbreak_id text,
  problem_id text not null,
  country text not null,
  place text not null,
  area text not null,
  km double precision not null,
  message text not null,
  lang text not null,
  follow_up_days int not null default 7,
  sent_by text,
  sent_at timestamptz not null default now()
);
-- One row for each farmer a warning reached, with their later answer.
create table if not exists deliveries (
  id text primary key,
  warning_id text not null,
  farmer_id text not null,
  answer text check (answer in ('yes', 'same', 'worse')),
  tried text,
  contacted boolean not null default false,
  unique (warning_id, farmer_id)
);

create table if not exists settings (id text primary key, data jsonb not null);
create table if not exists packs (id text primary key, first_version boolean not null default true);
create table if not exists training_photos (id text primary key, name text not null, note text not null, photo text not null, blurred boolean not null default false, keep boolean);
create table if not exists archived_weeks (id text primary key, week date not null, reports int not null);
create table if not exists waitlist (id text primary key, country text not null, contact text not null, created_at timestamptz not null default now(), unique (country, contact));
create table if not exists messages (id text primary key, name text not null, email text not null, role text not null, message text not null, created_at timestamptz not null default now());

-- Who did what. Each row change is stored too, which is how Undo works.
create table if not exists events (id text primary key, actor text not null, action text not null, undone boolean not null default false, created_at timestamptz not null default now());
create table if not exists changes (no bigserial primary key, event_id text not null, tbl text not null, row_id text not null, before jsonb, after jsonb);
create index if not exists changes_event on changes (event_id);

create or replace function record_change() returns trigger language plpgsql as $$
declare ev text := current_setting('app.event', true);
begin
  if ev is not null and ev <> '' then
    insert into changes (event_id, tbl, row_id, before, after) values (
      ev, tg_table_name, case when tg_op = 'DELETE' then old.id else new.id end,
      case when tg_op <> 'INSERT' then to_jsonb(old) end,
      case when tg_op <> 'DELETE' then to_jsonb(new) end);
  end if;
  return null;
end $$;

do $$
declare t text;
begin
  foreach t in array array['people', 'countries', 'places', 'applications', 'outbreaks', 'reports', 'trial_decisions', 'deliveries', 'settings', 'packs', 'training_photos'] loop
    execute format('drop trigger if exists record on %I', t);
    execute format('create trigger record after insert or update or delete on %I for each row execute function record_change()', t);
  end loop;
end $$;
