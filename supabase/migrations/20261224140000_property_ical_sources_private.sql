-- Private home for the imported calendar links (Airbnb, Vrbo, etc.).
-- They carry secret tokens, so they must never be readable from the public site.
create table if not exists public.property_ical_sources (
  property_id uuid primary key references public.properties(id) on delete cascade,
  urls text[] not null default '{}',
  updated_at timestamptz not null default now()
);

alter table public.property_ical_sources enable row level security;

revoke all on public.property_ical_sources from public, anon, authenticated;
grant select, insert, update, delete on public.property_ical_sources to authenticated;
grant all on public.property_ical_sources to service_role;

drop policy if exists "Admins manage ical sources" on public.property_ical_sources;
create policy "Admins manage ical sources"
  on public.property_ical_sources
  for all
  to authenticated
  using (public.has_role(auth.uid(), 'admin'::public.app_role))
  with check (public.has_role(auth.uid(), 'admin'::public.app_role));

insert into public.property_ical_sources (property_id, urls)
select id, external_ical_urls
from public.properties
where external_ical_urls is not null and cardinality(external_ical_urls) > 0
on conflict (property_id) do update set urls = excluded.urls, updated_at = now();

-- The old backup of the links is closed by RLS; also remove the leftover grants.
revoke all on public.properties_ical_backup_20261217 from public, anon, authenticated;
