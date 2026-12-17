-- Stores SHA-256 hashes of secrets used by scheduled jobs (e.g. ical-sync cron).
-- Row inserted directly in production; no secret values are kept in the repo.
create table if not exists public.internal_job_secrets (
  name text primary key,
  secret_sha256 text not null,
  updated_at timestamptz not null default now()
);
alter table public.internal_job_secrets enable row level security;
revoke all on public.internal_job_secrets from anon, authenticated;
