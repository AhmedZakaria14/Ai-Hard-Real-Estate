alter table public.hard_form_submissions add column visit_plan jsonb
 check (visit_plan is null or (form_type in ('book_viewing','hvac_service') and jsonb_typeof(visit_plan)='object' and octet_length(visit_plan::text)<16384 and visit_plan->>'state' in ('pending','confirmed','moved','done','missed','cancelled')));
grant select(visit_plan),update(visit_plan) on public.hard_form_submissions to authenticated;

create function public.hard_create_visit(p_property text,p_name text,p_phone text,p_date date,p_time time,p_agent text,p_notes text)
returns text language plpgsql security definer set search_path='' as $$
declare
  prop jsonb;
  uid text:=replace(gen_random_uuid()::text,'-','');
  ref text:='VIS-'||upper(left(uid,12));
  rid text:='lead-'||floor(extract(epoch from clock_timestamp())*1000)::bigint||'-'||uid;
begin
  if auth.uid() is null or (auth.jwt()->'app_metadata'->>'hard_role') is distinct from 'superadmin' then raise insufficient_privilege; end if;
  select content into strict prop from public.hard_catalog where collection='properties' and id=p_property;
  if coalesce(length(trim(p_name)),0) not between 1 and 120 or coalesce(p_phone,'') !~ '^[+]?[0-9]{7,15}$' or p_date is null or p_time is null or length(p_notes)>2000 or length(p_agent)>120 then raise exception 'Invalid visit'; end if;
  insert into public.hard_form_submissions(id,tracking_code,form_type,sector,payload,visit_plan) values
  (rid,ref,'book_viewing','realestate',jsonb_build_object('formType','book_viewing','sector','realestate','name',trim(p_name),'phone',p_phone,'entityId',p_property,'entityTitle',coalesce(prop#>>'{title,ar}',prop#>>'{title,en}',p_property),'details',jsonb_build_object('preferredDate',p_date,'preferredTime',to_char(p_time,'HH24:MI'))),
  jsonb_build_object('state','pending','date',p_date,'time',to_char(p_time,'HH24:MI'),'agent',p_agent,'notes',p_notes,'rev',uid));
  return ref;
end $$;
revoke all on function public.hard_create_visit(text,text,text,date,time,text,text) from public,anon;
grant execute on function public.hard_create_visit(text,text,text,date,time,text,text) to authenticated;