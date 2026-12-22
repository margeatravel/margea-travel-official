-- When a web payment is confirmed, add the buyer to CRM > Clientes.
-- Never blocks or fails the payment: any error is only logged.
create or replace function public.register_paid_client()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  perform net.http_post(
    url := 'https://qikiiopqmiwsedpvxjqx.supabase.co/functions/v1/web-client-register',
    headers := '{"Content-Type":"application/json"}'::jsonb,
    body := jsonb_build_object('stripe_session_id', new.session_id)
  );
  return new;
exception when others then
  raise warning 'register_paid_client: %', sqlerrm;
  return new;
end;
$$;
revoke execute on function public.register_paid_client() from public, anon, authenticated;
create trigger on_web_payment_register_client
  after insert on public.web_payment_events
  for each row execute function public.register_paid_client();
