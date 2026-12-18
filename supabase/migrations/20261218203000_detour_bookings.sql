-- Detour Golf Cart Hire (Tulum) bookings, created after Stripe payment by
-- confirm-detour-payment. car_bookings cannot hold them (car_id FK + >=3 days).
create table if not exists public.detour_bookings (
  id uuid primary key default gen_random_uuid(),
  confirmation_number text not null unique,
  driver_name text not null,
  driver_email text not null,
  driver_phone text,
  hotel text,
  language text,
  rental_date date not null,
  mode text not null check (mode in ('day', 'sixHours')),
  days integer not null default 1 check (days >= 1),
  season text not null check (season in ('low', 'medium', 'high')),
  extras text,
  total_mxn numeric not null,
  paid_mxn numeric not null,
  balance_due_mxn numeric not null default 0,
  security_deposit_mxn numeric,
  stripe_session_id text not null unique,
  stripe_payment_intent_id text,
  payment_status text not null default 'paid',
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.detour_bookings enable row level security;
-- No public policies: only the service role (edge function) reads/writes.
