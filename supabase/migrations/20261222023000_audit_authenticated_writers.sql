CREATE OR REPLACE FUNCTION public.hard_audit_change()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare uid uuid:=auth.uid(); a jsonb; b jsonb; k text; usr record;
begin
 if uid is null then return null; end if;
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
end $function$
