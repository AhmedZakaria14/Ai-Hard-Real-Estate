alter table public.hard_form_submissions add column newsletter_export_number bigint;
create sequence public.hard_newsletter_export_number owned by public.hard_form_submissions.newsletter_export_number;
revoke all on sequence public.hard_newsletter_export_number from public, anon, authenticated;

with numbered as (
  select id, row_number() over (order by received_at, id) as number
  from public.hard_form_submissions where form_type = 'newsletter_signup'
)
update public.hard_form_submissions as submission
set newsletter_export_number = numbered.number
from numbered where submission.id = numbered.id;

select setval('public.hard_newsletter_export_number', greatest(1, coalesce(max(newsletter_export_number), 0)),
  count(newsletter_export_number) > 0)
from public.hard_form_submissions;

alter table public.hard_form_submissions
  add constraint hard_newsletter_export_number_unique unique (newsletter_export_number),
  add constraint hard_newsletter_export_number_scope check (
    (form_type = 'newsletter_signup') = (newsletter_export_number is not null)
  );

create function public.hard_assign_newsletter_export_number() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  new.newsletter_export_number := nextval('public.hard_newsletter_export_number'::regclass);
  return new;
end;
$$;

revoke all on function public.hard_assign_newsletter_export_number() from public, anon, authenticated;
create trigger hard_newsletter_assign_export_number before insert on public.hard_form_submissions
for each row when (new.form_type = 'newsletter_signup')
execute function public.hard_assign_newsletter_export_number();
