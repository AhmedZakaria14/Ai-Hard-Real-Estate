-- Permit workflow changes on historic submissions without inventing a customer date.
-- Keep the same calendar checks on inserts and whenever the requested date changes.
create or replace function public.hard_guard_viewing_date() returns trigger
language plpgsql security invoker set search_path='' as $$
declare requested text := new.payload #>> '{details,preferredDate}';
begin
 if new.form_type is distinct from 'book_viewing' then return new; end if;
 if tg_op='UPDATE' then
   if old.form_type='book_viewing' and old.id=new.id
     and old.payload is not distinct from new.payload
     and old.received_at is not distinct from new.received_at
     and coalesce(requested,'')='' then return new; end if;
 end if;
 if coalesce(requested,'') !~ '^[0-9]{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$'
    or not pg_catalog.pg_input_is_valid(requested,'date') then
   raise exception 'A valid viewing date is required' using errcode='23514',constraint='hard_viewing_date_required';
 end if;
 return new;
end $$;
revoke all on function public.hard_guard_viewing_date() from public, anon,authenticated;
create trigger hard_validate_viewing_date before insert or update on public.hard_form_submissions
for each row execute function public.hard_guard_viewing_date();
alter table public.hard_form_submissions drop constraint hard_viewing_date_required;
alter table public.hard_form_submissions validate constraint hard_form_submissions_property_phone_check;