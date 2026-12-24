-- The links now live in public.property_ical_sources (admins only).
-- Remove them from the publicly readable properties table.
alter table public.properties drop column if exists external_ical_urls;
