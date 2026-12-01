create table public.hard_listing_statuses (
  id text primary key check (
    id in ('for-sale', 'for-rent', 'off-plan', 'exclusive', 'new-launch')
    or id ~ '^custom-[a-z0-9][a-z0-9-]{0,47}$'
  ),
  name_ar text not null check (char_length(btrim(name_ar)) between 1 and 60),
  name_en text not null check (char_length(btrim(name_en)) between 1 and 60),
  active boolean not null default true check (active or id not in ('for-sale', 'for-rent')),
  created_at timestamptz not null default now()
);

alter table public.hard_listing_statuses enable row level security;
revoke all on public.hard_listing_statuses from anon, authenticated;
grant select on public.hard_listing_statuses to anon, authenticated;
grant insert (id, name_ar, name_en), update (name_ar, name_en, active)
  on public.hard_listing_statuses to authenticated;

create policy hard_listing_statuses_read
  on public.hard_listing_statuses for select to anon, authenticated using (true);
create policy hard_listing_statuses_insert
  on public.hard_listing_statuses for insert to authenticated
  with check ((select auth.uid()) is not null and (select auth.jwt())->'app_metadata'->>'hard_role' = 'superadmin');
create policy hard_listing_statuses_update
  on public.hard_listing_statuses for update to authenticated
  using ((select auth.uid()) is not null and (select auth.jwt())->'app_metadata'->>'hard_role' = 'superadmin')
  with check ((select auth.uid()) is not null and (select auth.jwt())->'app_metadata'->>'hard_role' = 'superadmin');

insert into public.hard_listing_statuses (id, name_ar, name_en) values
  ('for-sale', 'للبيع', 'For Sale'),
  ('for-rent', 'للإيجار', 'For Rent'),
  ('off-plan', 'على الخارطة', 'Off-Plan'),
  ('exclusive', 'حصري', 'Exclusive'),
  ('new-launch', 'إطلاق جديد', 'New Launch'),
  ('custom-investment', 'استثمار', 'Investment');
