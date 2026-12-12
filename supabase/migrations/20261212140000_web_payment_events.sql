-- Idempotency claim for the web Stripe webhook: one row per paid session.
create table if not exists public.web_payment_events (
  session_id text primary key,
  event_id text,
  created_at timestamptz not null default now()
);
alter table public.web_payment_events enable row level security;
