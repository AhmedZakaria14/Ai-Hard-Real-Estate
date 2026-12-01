with defaults(section, name_ar, name_en, position) as (
  values
    ('services', 'خدماتنا', 'Services', 1),
    ('why-us', 'لماذا هارد؟', 'Why Choose Us', 2),
    ('work', 'معرض الأعمال', 'Our Work', 3),
    ('checklist', 'دليل الصيانة', 'Maintenance Guide', 4),
    ('reviews', 'آراء العملاء', 'Reviews', 5),
    ('faq', 'الأسئلة الشائعة', 'FAQ', 6),
    ('contact', 'اتصل بنا', 'Contact Us', 7)
), legacy(id, path) as (
  values ('nav-1', '/realestate'), ('nav-2', '/realestate/properties'),
    ('nav-3', '/realestate/projects'), ('nav-4', '/realestate/about'),
    ('nav-5', '/realestate/contact')
), seeded as (
  select jsonb_agg(jsonb_build_object(
    'id', 'hvac-' || section, 'label', jsonb_build_object('ar', name_ar, 'en', name_en),
    'type', 'internal', 'targetPath', '/hvac#' || section, 'isVisible', true, 'order', position
  ) order by position) as items
  from defaults
)
update public.hard_navigation as nav
set menu = nav.menu || jsonb_build_object(
  'items', seeded.items || coalesce((
    select jsonb_agg(kept.item || jsonb_build_object('order', 7 + kept.position) order by kept.position)
    from (
      select item, row_number() over (order by ordinal) as position
      from jsonb_array_elements(nav.menu->'items') with ordinality as old(item, ordinal)
      where not exists (select 1 from legacy where legacy.id = item->>'id' and legacy.path = item->>'targetPath')
    ) as kept
  ), '[]'::jsonb),
  'updatedAt', now()
)
from seeded
where nav.id = 'header_hvac'
  and nav.menu->>'sector' = 'hvac'
  and not exists (
    select 1 from jsonb_array_elements(nav.menu->'items') item
    where item->>'targetPath' like '/hvac#%'
  )
  and exists (
    select 1 from jsonb_array_elements(nav.menu->'items') item
    join legacy on legacy.id = item->>'id' and legacy.path = item->>'targetPath'
  );
