-- Fix: Supabase installs pgcrypto functions in schema `extensions`.
-- Our SECURITY DEFINER RPC path uses a restricted search_path, so unqualified
-- calls to gen_random_bytes() can fail. Schema-qualify the call.

begin;

create or replace function public.generate_readable_id(p_length int)
returns text
language plpgsql
as $$
declare
  alphabet constant text := '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  bytes bytea;
  i int;
  idx int;
  out_text text := '';
begin
  if p_length <= 0 then
    raise exception 'p_length must be positive';
  end if;

  bytes := extensions.gen_random_bytes(p_length);
  for i in 0..(p_length - 1) loop
    idx := (get_byte(bytes, i) % length(alphabet)) + 1;
    out_text := out_text || substr(alphabet, idx, 1);
  end loop;
  return out_text;
end $$;

commit;


