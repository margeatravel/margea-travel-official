-- Full (non-partial) unique index so the ical-sync upsert ON CONFLICT (property_id, source_url, external_id) works.
create unique index if not exists external_bookings_uid_key on public.external_bookings (property_id, source_url, external_id);
