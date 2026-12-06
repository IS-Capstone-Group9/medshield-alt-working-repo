-- Decision 074: retire the legacy Supabase analytical schemas.
--
-- Supabase keeps only auth, linked roles, audit and planning decisions (medshield_identity). Databricks Gold is the
-- only analytical source (CLAUDE.md rule 7). Nothing in the gateway, frontend or deployed jobs reads these schemas;
-- the last writer (the yearly candidate sync) is retired in the same change.
--
-- Archive, then drop:
--   1. Every legacy schema is renamed to medshield_archive_<name>. A rename keeps every table, row, index, sequence,
--      view, function, policy and grant exactly as it was, and cannot collide on index or sequence names.
--   2. The old public.vw_* views and the two old public routines move into medshield_archive with a public__ prefix.
--   3. medshield_archive.archive_manifest records each object with its exact row count at archive time.
--   4. The original schema names no longer exist. Every API role loses access to the archive.
--
-- Safety gates (any failure rolls the whole transaction back):
--   * no view, foreign key or routine outside the archive may still depend on an archived object;
--   * the original schema names must be gone at the end.
--
-- Restore one schema: alter schema medshield_archive_<name> rename to medshield_<name>; then re-grant as needed.
--
-- Before running: remove medshield_common, medshield_etl, medshield_sales, medshield_external and
-- medshield_analytics from Project Settings → API → Exposed schemas, so PostgREST never looks for a missing schema.

begin;

create schema if not exists medshield_archive;

create table if not exists medshield_archive.archive_manifest (
  object_kind text not null,
  original_schema text not null,
  original_name text not null,
  archived_schema text not null,
  archived_name text not null,
  row_count bigint,
  archived_at timestamptz not null default now(),
  decision text not null default '074',
  primary key (original_schema, original_name, object_kind)
);

do $$
declare
  legacy constant text[] := array['medshield_common', 'medshield_etl', 'medshield_sales', 'medshield_external', 'medshield_analytics'];
  legacy_public_views constant text[] := array[
    'vw_dashboard_monthly', 'vw_dashboard_by_area', 'vw_dashboard_top_products', 'vw_dashboard_year_summary',
    'vw_dashboard_seasonality', 'vw_dashboard_kpis', 'vw_sales_with_dimensions', 'vw_sales_transactions',
    'vw_dss_forecasts', 'vw_dss_external_signals', 'vw_dss_inventory_recommendations', 'vw_dss_regional_priorities',
    'vw_dss_area_clusters', 'vw_dss_product_priorities', 'vw_dss_allocation_recommendations',
    'vw_dss_product_region_matches', 'vw_dss_decision_alerts', 'vw_dss_model_evaluation',
    'vw_product_master_status', 'vw_area_mapping_status', 'vw_data_completeness_status'];
  legacy_public_routines constant text[] := array['refresh_sales_aggregates', 'sync_databricks_yearly_sales_candidate'];
  item record;
  rows_now bigint;
  archived text;
  blockers text;
begin
  -- 1. Manifest every relation and routine in the legacy schemas, with exact row counts for tables.
  for item in
    select n.nspname as s, c.relname as o, c.relkind as k
    from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = any(legacy) and c.relkind in ('r', 'p', 'f', 'v', 'm')
    order by 1, 2
  loop
    rows_now := null;
    if item.k in ('r', 'p', 'm') then
      execute format('select count(*) from %I.%I', item.s, item.o) into rows_now;
    end if;
    insert into medshield_archive.archive_manifest (object_kind, original_schema, original_name, archived_schema, archived_name, row_count)
    values (case item.k when 'v' then 'view' when 'm' then 'materialized view' when 'f' then 'foreign table' else 'table' end,
            item.s, item.o, replace(item.s, 'medshield_', 'medshield_archive_'), item.o, rows_now);
  end loop;

  for item in
    select n.nspname as s, p.proname || '(' || pg_get_function_identity_arguments(p.oid) || ')' as sig
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = any(legacy)
    order by 1, 2
  loop
    insert into medshield_archive.archive_manifest (object_kind, original_schema, original_name, archived_schema, archived_name)
    values ('routine', item.s, item.sig, replace(item.s, 'medshield_', 'medshield_archive_'), item.sig)
    on conflict do nothing;
  end loop;

  -- 2. Old public views and routines that read the legacy tables.
  for item in
    select c.relname as o, c.relkind as k
    from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relname = any(legacy_public_views) and c.relkind in ('v', 'm')
  loop
    archived := 'public__' || item.o;
    insert into medshield_archive.archive_manifest (object_kind, original_schema, original_name, archived_schema, archived_name)
    values (case item.k when 'm' then 'materialized view' else 'view' end, 'public', item.o, 'medshield_archive', archived);
    execute format('alter %s public.%I rename to %I', case item.k when 'm' then 'materialized view' else 'view' end, item.o, archived);
    execute format('alter %s public.%I set schema medshield_archive', case item.k when 'm' then 'materialized view' else 'view' end, archived);
  end loop;

  for item in
    select p.oid, p.proname as o, pg_get_function_identity_arguments(p.oid) as args
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = any(legacy_public_routines)
  loop
    archived := 'public__' || item.o;
    insert into medshield_archive.archive_manifest (object_kind, original_schema, original_name, archived_schema, archived_name)
    values ('routine', 'public', item.o || '(' || item.args || ')', 'medshield_archive', archived || '(' || item.args || ')');
    execute format('alter routine public.%I(%s) rename to %I', item.o, item.args, archived);
    execute format('alter routine public.%I(%s) set schema medshield_archive', archived, item.args);
  end loop;

  -- 3. Rename the legacy schemas themselves.
  for item in select nspname as s from pg_namespace where nspname = any(legacy) order by 1 loop
    execute format('alter schema %I rename to %I', item.s, replace(item.s, 'medshield_', 'medshield_archive_'));
  end loop;

  -- 4. Gate: nothing outside the archive may still depend on an archived object.
  select string_agg(distinct format('view %I.%I -> %I.%I', vn.nspname, v.relname, tn.nspname, t.relname), '; ')
    into blockers
  from pg_depend d
  join pg_rewrite rw on rw.oid = d.objid
  join pg_class v on v.oid = rw.ev_class
  join pg_namespace vn on vn.oid = v.relnamespace
  join pg_class t on t.oid = d.refobjid
  join pg_namespace tn on tn.oid = t.relnamespace
  where d.classid = 'pg_rewrite'::regclass and d.refclassid = 'pg_class'::regclass
    and tn.nspname like 'medshield\_archive%' and vn.nspname not like 'medshield\_archive%' and v.oid <> t.oid;
  if blockers is not null then
    raise exception 'Decision 074 stopped: a view outside the archive still reads archived objects: %', blockers;
  end if;

  select string_agg(format('foreign key %I on %I.%I', con.conname, cn.nspname, cl.relname), '; ')
    into blockers
  from pg_constraint con
  join pg_class cl on cl.oid = con.conrelid
  join pg_namespace cn on cn.oid = cl.relnamespace
  join pg_class rf on rf.oid = con.confrelid
  join pg_namespace rn on rn.oid = rf.relnamespace
  where con.contype = 'f' and rn.nspname like 'medshield\_archive%' and cn.nspname not like 'medshield\_archive%';
  if blockers is not null then
    raise exception 'Decision 074 stopped: a table outside the archive still references archived tables: %', blockers;
  end if;

  select string_agg(p.oid::regprocedure::text, '; ')
    into blockers
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname not like 'medshield\_archive%' and n.nspname not in ('pg_catalog', 'information_schema')
    and p.prosrc ~ 'medshield_(common|etl|sales|external|analytics)\.';
  if blockers is not null then
    raise exception 'Decision 074 stopped: a routine outside the archive still names a legacy schema: %', blockers;
  end if;

  if exists (select from pg_namespace where nspname = any(legacy)) then
    raise exception 'Decision 074 stopped: a legacy schema name still exists';
  end if;

  -- 5. No API role may reach the archive.
  for item in select nspname as s from pg_namespace where nspname like 'medshield\_archive%' loop
    execute format('revoke all on schema %I from public, anon, authenticated, service_role', item.s);
    execute format('revoke all on all tables in schema %I from public, anon, authenticated, service_role', item.s);
    execute format('revoke all on all sequences in schema %I from public, anon, authenticated, service_role', item.s);
    execute format('revoke all on all routines in schema %I from public, anon, authenticated, service_role', item.s);
    execute format('alter default privileges in schema %I revoke all on tables from public, anon, authenticated, service_role', item.s);
    execute format('alter default privileges in schema %I revoke all on sequences from public, anon, authenticated, service_role', item.s);
    execute format('alter default privileges in schema %I revoke all on routines from public, anon, authenticated, service_role', item.s);
    execute format('comment on schema %I is %L', item.s,
      'ARCHIVE (decision 074, 2026-12-04): retired legacy analytical objects. Not used by MedShield; no API access. '
      || 'Analytics come only from Databricks Gold. Manifest: medshield_archive.archive_manifest.');
  end loop;
end
$$;

notify pgrst, 'reload schema';
commit;
