create function public.hard_push_notify() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if exists(select from public.hard_push_devices) then
 perform net.http_post(url:='https://vlpdiyicmupghfcualoe.supabase.co/functions/v1/hard-request-push',headers:=jsonb_build_object('x-hard-hook',hook),body:=jsonb_build_object('id',new.submission_id),timeout_milliseconds:=15000) from public.hard_push_config where id=1;
 end if;
 return new;
exception when others then raise warning 'Push queue failed: %',sqlstate; return new;
end $$;
revoke all on function public.hard_push_notify() from public,anon,authenticated;
create trigger hard_push_new after insert on public.hard_operation_events for each row execute function public.hard_push_notify();