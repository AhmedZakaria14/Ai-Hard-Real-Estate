create extension if not exists pg_net with schema extensions;
alter publication supabase_realtime add table public.hard_operation_events;
create function public.hard_quick_find(term text) returns table(kind text, ref text, label text, hint text) language sql stable security invoker set search_path='' as $$
 with q as (select lower(left(trim(term),80)) as t)
 (select case when archived_at is null then 'requests' else 'archive' end,id::text,coalesce(nullif(payload->>'name',''),tracking_code),tracking_code from public.hard_form_submissions,q where length(t)>0 and form_type<>'newsletter_signup' and strpos(lower(concat_ws(' ',tracking_code,payload->>'name',payload->>'email',payload->>'phone',payload->>'entityTitle',payload->>'message')),t)>0 order by received_at desc limit 12)
 union all
 (select 'draft',entity_id::text,entity_id::text,revision::text from public.hard_cms_workspaces,q where entity_type='page_document' and draft is not null and length(t)>0 and strpos(lower(draft::text),t)>0 limit 5)
$$;
revoke all on function public.hard_quick_find(text) from public,anon;
grant execute on function public.hard_quick_find(text) to authenticated;
create table public.hard_push_config(id int primary key check(id=1), hook text not null default encode(extensions.gen_random_bytes(32),'hex'),keys jsonb);
alter table public.hard_push_config enable row level security;
revoke all on public.hard_push_config from anon,authenticated,public;
grant select,update on public.hard_push_config to service_role;
insert into public.hard_push_config(id) values(1);
create table public.hard_push_devices(endpoint text primary key check(length(endpoint)<1800),user_id uuid not null default auth.uid() references auth.users on delete cascade, subscription jsonb not null check (subscription->>'endpoint'=endpoint and length(subscription::text)<4096),created_at timestamptz default now());
alter table public.hard_push_devices enable row level security;
revoke all on public.hard_push_devices from public,anon,authenticated;
grant select,insert,update,delete on public.hard_push_devices to authenticated,service_role;
create policy own_device on public.hard_push_devices for all to authenticated using(user_id=(select auth.uid()) and (select auth.jwt())->'app_metadata'->>'hard_role'='superadmin') with check(user_id=(select auth.uid()) and (select auth.jwt())->'app_metadata'->>'hard_role'='superadmin');
create index hard_push_owner on public.hard_push_devices(user_id);
create function public.hard_push_public_key() returns text security definer language sql stable set search_path='' as $$ select keys->>'publicKey' from public.hard_push_config where id=1 and auth.jwt()->'app_metadata'->>'hard_role'='superadmin' $$;
revoke all on function public.hard_push_public_key() from public,anon;
grant execute on function public.hard_push_public_key() to authenticated;