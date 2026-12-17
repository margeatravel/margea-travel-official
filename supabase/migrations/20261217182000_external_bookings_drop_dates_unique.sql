-- The feed UID is the key (external_bookings_uid_key). The old (property, source, dates) key blocked
-- updates whenever a platform re-issued a booking with a new UID for the same dates.
alter table public.external_bookings drop constraint if exists external_bookings_property_id_source_url_check_in_check_out_key;
