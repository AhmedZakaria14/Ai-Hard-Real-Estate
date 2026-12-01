create policy hard_blog_categories_update_superadmin_guard
on public.hard_blog_categories as restrictive for update to authenticated
using ((select auth.uid()) is not null and (select auth.jwt())->'app_metadata'->>'hard_role' = 'superadmin')
with check ((select auth.uid()) is not null and (select auth.jwt())->'app_metadata'->>'hard_role' = 'superadmin');
grant update (name_ar, name_en) on public.hard_blog_categories to authenticated;
