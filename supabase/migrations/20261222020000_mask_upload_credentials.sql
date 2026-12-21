create or replace function public.hard_audit_clean(v jsonb) returns jsonb language plpgsql immutable set search_path='' as $$
begin
 if jsonb_typeof(v)='object' then
 return coalesce((select jsonb_object_agg(key, case when key ~* '(pass(word|wd)|secret|token|api.?key|authorization|credential|cookie|signature|private.?key|ticket|client_hash|captcha|otp|smtp|signed.?url|كلمة.?المرور)' then '"[محجوب]"'::jsonb else public.hard_audit_clean(value) end) from jsonb_each(v)),'{}');
 elsif jsonb_typeof(v)='array' then
 return coalesce((select jsonb_agg(public.hard_audit_clean(value) order by ord) from jsonb_array_elements(v) with ordinality as a(value,ord)),'[]');
 elsif jsonb_typeof(v)='string' and v#>>'{}' ~* '(^data:|[?&](ticket|token|signature|x-amz-signature)=|^Bearer )' then return '"[محجوب]"';
 end if;
 return v;
end $$;
