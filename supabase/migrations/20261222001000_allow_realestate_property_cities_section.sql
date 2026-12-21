do $$
declare rule text;
begin
  select pg_get_expr(conbin,conrelid) into strict rule from pg_constraint
    where conrelid='public.hard_sector_sections'::regclass and conname='hard_sector_sections_check';
  if position('property_cities' in rule)=0 then
    execute format('alter table public.hard_sector_sections drop constraint hard_sector_sections_check, add constraint hard_sector_sections_check check ((%s) or (sector=''realestate'' and section_key=''property_cities'' and jsonb_typeof(body)=''array'' and body <> ''[]''::jsonb))',rule);
  end if;
end $$;