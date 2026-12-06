alter table public.hard_form_submissions
  add constraint hard_property_listing_location_required check (
    sector <> 'realestate' or form_type <> 'list_property'
    or coalesce(
      jsonb_typeof(payload #> '{details,mapAddress}') = 'string'
      and payload #>> '{details,mapAddress}' ~ '[^[:space:]]',
      false
    )
    or coalesce(
      jsonb_typeof(payload #> '{details,shortAddress}') = 'string'
      and payload #>> '{details,shortAddress}' ~ '[^[:space:]]',
      false
    )
  );
