lock table public.hard_catalog in share row exclusive mode;

create sequence public.hard_property_export_number;
create sequence public.hard_project_export_number;
revoke all on sequence public.hard_property_export_number, public.hard_project_export_number from public, anon, authenticated;

-- Keep ordinary legacy references. Allocate references for UUIDs and timestamp-based imports.
select setval('public.hard_property_export_number', greatest(1, coalesce(max(substring(id from '^prop-([1-9][0-9]{0,5})$')::bigint), 0)), count(*) filter (where id ~ '^prop-[1-9][0-9]{0,5}$') > 0)
from public.hard_catalog where collection = 'properties';
select setval('public.hard_project_export_number', greatest(1, coalesce(max(substring(id from '^proj-([1-9][0-9]{0,5})$')::bigint), 0)), count(*) filter (where id ~ '^proj-[1-9][0-9]{0,5}$') > 0)
from public.hard_catalog where collection = 'projects';

create function public.hard_assign_catalog_export_reference() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  reference text;
  prefix text;
begin
  prefix := case new.collection when 'properties' then 'prop-' else 'proj-' end;
  if tg_op = 'UPDATE' then
    reference := old.content->>'exportReference';
    if reference is null and old.id ~ ('^' || prefix || '[1-9][0-9]{0,5}$') then
      reference := old.id;
    end if;
  end if;
  if reference is null then
    reference := prefix || case new.collection
      when 'properties' then nextval('public.hard_property_export_number'::regclass)
      else nextval('public.hard_project_export_number'::regclass) end;
  end if;
  new.content := jsonb_set(new.content, '{exportReference}', to_jsonb(reference));
  return new;
end;
$$;

revoke all on function public.hard_assign_catalog_export_reference() from public, anon, authenticated;
create trigger hard_catalog_export_reference before insert or update of content on public.hard_catalog
for each row when (new.collection in ('properties', 'projects'))
execute function public.hard_assign_catalog_export_reference();

-- Keep existing URLs and foreign keys intact.
do $$
declare
  entry record;
begin
  for entry in select collection, id from public.hard_catalog
    where collection in ('properties', 'projects') order by updated_at, id
  loop
    update public.hard_catalog set content = content where collection = entry.collection and id = entry.id;
  end loop;
end;
$$;
