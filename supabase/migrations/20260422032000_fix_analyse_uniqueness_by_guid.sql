-- Fix duplicate-scan issue:
-- Allow multiple scans with the same product name by removing unique(user_id, name)
-- and enforcing uniqueness on (user_id, guid) instead.

do $$
begin
  if exists (
    select 1
    from pg_constraint c
    join pg_class t on t.oid = c.conrelid
    join pg_namespace n on n.oid = t.relnamespace
    where n.nspname = 'public'
      and t.relname = 'analyse'
      and c.conname = 'analyse_user_id_name_key'
  ) then
    alter table public.analyse drop constraint analyse_user_id_name_key;
  end if;
end $$;

create unique index if not exists analyse_user_guid_unique
  on public.analyse (user_id, guid);
