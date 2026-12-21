create table public.hard_admin_audit (
 id bigint generated always as identity primary key,
 occurred_at timestamptz not null default clock_timestamp(),
 actor_id uuid not null, actor_email text not null, actor_name text,
 entity text not null, record_key text not null,
 action text not null check(action in ('INSERT','UPDATE','DELETE')),
 old_value jsonb, new_value jsonb
);
alter table public.hard_admin_audit enable row level security;
revoke all on public.hard_admin_audit from public,anon,authenticated,service_role;
grant select on public.hard_admin_audit to authenticated;
grant insert on public.hard_admin_audit to service_role;
create policy audit_admin_read on public.hard_admin_audit for select to authenticated
using (
 (select auth.jwt()->'app_metadata'->>'hard_role')='superadmin');
create index hard_admin_audit_time on public.hard_admin_audit(occurred_at desc);
create function public.hard_audit_clean(v jsonb) returns jsonb language plpgsql immutable set search_path='' as $$
begin
 if jsonb_typeof(v)='object' then
 return coalesce((select jsonb_object_agg(key, case when key ~* '(pass(word|wd)|secret|token|api.?key|authorization|credential|cookie|signature|private.?key|captcha|otp|smtp|signed.?url|كلمة.?المرور)' then '"[محجوب]"'::jsonb else public.hard_audit_clean(value) end) from jsonb_each(v)),'{}');
 elsif jsonb_typeof(v)='array' then
 return coalesce((select jsonb_agg(public.hard_audit_clean(value) order by ord) from jsonb_array_elements(v) with ordinality as a(value,ord)),'[]');
 elsif jsonb_typeof(v)='string' and v#>>'{}' ~* '(^data:|[?&](token|signature|x-amz-signature)=|^Bearer )' then return '"[محجوب]"';
 end if;
 return v;
end $$;
create function public.hard_audit_change() returns trigger language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); a jsonb; b jsonb; k text; usr record;
begin
 if uid is null or (auth.jwt()->'app_metadata'->>'hard_role') is distinct from 'superadmin' then return null; end if;
 select email,raw_user_meta_data->>'name' as name into usr from auth.users where id=uid;
 if not found then return null; end if;
 if tg_op<>'INSERT' then a:=to_jsonb(old); end if;
 if tg_op<>'DELETE' then b:=to_jsonb(new); end if;
 if a is not distinct from b then return null; end if;
 select string_agg(coalesce(b,a)->>x,' / ' order by n) into k from unnest(tg_argv) with ordinality q(x,n);
 if tg_op='UPDATE' then
   select jsonb_object_agg(key,value),jsonb_object_agg(key,b->key) into a,b
   from jsonb_each(a) where value is distinct from b->key;
 end if;
 insert into public.hard_admin_audit(actor_id,actor_email,actor_name,entity,record_key,action,old_value,new_value)
 values(uid,coalesce(usr.email,''),usr.name,tg_table_name,coalesce(k,''),tg_op,public.hard_audit_clean(a),public.hard_audit_clean(b));
 return null;
end $$;
revoke execute on function public.hard_audit_clean(jsonb), public.hard_audit_change() from public,anon,authenticated;
create trigger hard_admin_changes after insert or update or delete on public.hard_blog_categories for each row execute function public.hard_audit_change('id');
create trigger hard_admin_changes after insert or update or delete on public.hard_catalog for each row execute function public.hard_audit_change('collection','id');
create trigger hard_admin_changes after insert or update or delete on public.hard_cms_workspaces for each row execute function public.hard_audit_change('entity_type','entity_id');
create trigger hard_admin_changes after insert or update or delete on public.hard_company_content for each row execute function public.hard_audit_change('kind','id');
create trigger hard_admin_changes after insert or update or delete on public.hard_company_public_content for each row execute function public.hard_audit_change('kind','id');
create trigger hard_admin_changes after insert or update or delete on public.hard_form_submissions for each row execute function public.hard_audit_change('form_type','id');
create trigger hard_admin_changes after insert or update or delete on public.hard_listing_statuses for each row execute function public.hard_audit_change('id');
create trigger hard_admin_changes after insert or update or delete on public.hard_media_assets for each row execute function public.hard_audit_change('id');
create trigger hard_admin_changes after insert or update or delete on public.hard_navigation for each row execute function public.hard_audit_change('visibility','id');
create trigger hard_admin_changes after insert or update or delete on public.hard_operation_events for each row execute function public.hard_audit_change('submission_id');
create trigger hard_admin_changes after insert or update or delete on public.hard_public_form_templates for each row execute function public.hard_audit_change('form_type');
create trigger hard_admin_changes after insert or update or delete on public.hard_redirect_rules for each row execute function public.hard_audit_change('id');
create trigger hard_admin_changes after insert or update or delete on public.hard_runtime_config for each row execute function public.hard_audit_change('kind','key');
create trigger hard_admin_changes after insert or update or delete on public.hard_sector_catalog for each row execute function public.hard_audit_change('collection','id');
create trigger hard_admin_changes after insert or update or delete on public.hard_sector_sections for each row execute function public.hard_audit_change('sector','section_key');
create trigger hard_admin_changes after insert or update or delete on public.hard_site_branding for each row execute function public.hard_audit_change('sector','visibility');
create trigger hard_admin_changes after insert or update or delete on public.hard_web_page_sections for each row execute function public.hard_audit_change('page_id');
create trigger hard_admin_changes after insert or update or delete on public.hard_attachment_uploads for each row execute function public.hard_audit_change('id');
create trigger hard_admin_changes after insert or update or delete on public.blog_posts for each row execute function public.hard_audit_change('id');
create trigger hard_admin_changes after insert or update or delete on public.projects for each row execute function public.hard_audit_change('id');
create trigger hard_admin_changes after insert or update or delete on public.properties for each row execute function public.hard_audit_change('id');
create trigger hard_admin_changes after insert or update or delete on public.subscribers for each row execute function public.hard_audit_change('id');
create trigger hard_admin_changes after insert or update or delete on public.testimonials for each row execute function public.hard_audit_change('id');
create trigger hard_admin_changes after insert or update or delete on public.leads for each row execute function public.hard_audit_change('id');
