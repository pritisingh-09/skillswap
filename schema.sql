create table if not exists public.skillswap_users (
  email text primary key,
  name text not null,
  salt text not null,
  hash text not null,
  color text not null,
  created_at timestamptz not null default now()
);

-- A member's own data, one row per account. Each domain is stored as jsonb so
-- the shapes match the app exactly: profile & skills, matches & likes, chats &
-- messages, and the activity feed.
create table if not exists public.skillswap_state (
  email text primary key,
  profile jsonb,
  matches jsonb,
  conversations jsonb,
  activity jsonb,
  updated_at timestamptz not null default now()
);
-- Only the server (service role key) touches these tables, so row level
-- security is enabled with no policies: the anon key can read nothing, while
-- the service role bypasses RLS.
alter table public.skillswap_users enable row level security;
alter table public.skillswap_state enable row level security;
