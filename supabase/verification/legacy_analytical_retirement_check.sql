-- Read-only check for decision 074 (archive the legacy Supabase analytical schemas).
-- Run it in the Supabase SQL editor before and after migration 20261204120000. It reads catalogs, statistics and
-- row counts only; it never writes, grants or calls application routines. One result set.
--
-- Before: every legacy object is listed with its exact row count and read/write counters since the last statistics
-- reset; the blocker rows must be empty; planning_decisions shows whether migration 20261117020000 is applied.
-- After: legacy_schema rows must be empty, archive rows list the archived schemas, api_access must show 0, and each
-- manifest row count must equal the live archived count (manifest_mismatch must be empty).
with legacy(s) as (
  values ('medshield_common'), ('medshield_etl'), ('medshield_sales'), ('medshield_external'), ('medshield_analytics')
),
rels as (
  select n.nspname as s, c.relname as o, c.relkind as k, c.oid
  from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where (n.nspname in (select s from legacy) or n.nspname like 'medshield\_archive%')
    and c.relkind in ('r', 'p', 'f', 'v', 'm') and c.relname <> 'archive_manifest'
),
counted as (
  select r.*,
    case when r.k in ('r', 'p', 'm') then
      (xpath('/row/c/text()', query_to_xml(format('select count(*) as c from %I.%I', r.s, r.o), false, true, '')))[1]::text::bigint
    end as row_count
  from rels r
),
manifest as (
  select c.s, c.o, c.row_count,
    (xpath('/row/n/text()', query_to_xml(format(
      'select row_count as n from medshield_archive.archive_manifest where archived_schema = %L and archived_name = %L',
      c.s, c.o), false, true, '')))[1]::text::bigint as manifest_count
  from counted c
  where c.k in ('r', 'p', 'm') and c.s like 'medshield\_archive\_%'
    and to_regclass('medshield_archive.archive_manifest') is not null
)
select section, name, kind, detail, reads, writes from (
  select 'stats_reset' as section, current_database()::text as name, '' as kind,
         coalesce(stats_reset::text, 'never') as detail, null::bigint as reads, null::bigint as writes
  from pg_stat_database where datname = current_database()

  union all
  select case when c.s in (select s from legacy) then 'legacy_object' else 'archive_object' end,
         c.s || '.' || c.o,
         case c.k when 'v' then 'view' when 'm' then 'materialized view' when 'f' then 'foreign table' else 'table' end,
         coalesce(c.row_count::text, ''),
         coalesce(st.seq_scan, 0) + coalesce(st.idx_scan, 0),
         coalesce(st.n_tup_ins, 0) + coalesce(st.n_tup_upd, 0) + coalesce(st.n_tup_del, 0)
  from counted c left join pg_stat_user_tables st on st.relid = c.oid

  union all
  select case when n.nspname in (select s from legacy) then 'legacy_routine' else 'archive_routine' end,
         n.nspname || '.' || p.proname || '(' || pg_get_function_identity_arguments(p.oid) || ')', 'routine', '',
         fs.calls, null
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  left join pg_stat_user_functions fs on fs.funcid = p.oid
  where n.nspname in (select s from legacy) or n.nspname like 'medshield\_archive%'
     or (n.nspname = 'public' and p.proname in ('refresh_sales_aggregates', 'sync_databricks_yearly_sales_candidate'))

  union all
  select 'legacy_public_view', 'public.' || c.relname, 'view', '', null, null
  from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public' and c.relkind in ('v', 'm') and c.relname like 'vw\_%'

  union all
  select 'legacy_schema', nspname, 'schema', coalesce(obj_description(oid, 'pg_namespace'), ''), null, null
  from pg_namespace where nspname in (select s from legacy)

  union all
  select 'archive_schema', nspname, 'schema', coalesce(obj_description(oid, 'pg_namespace'), ''), null, null
  from pg_namespace where nspname like 'medshield\_archive%'

  union all
  select 'blocker_view', vn.nspname || '.' || v.relname, 'view', tn.nspname || '.' || t.relname, null, null
  from pg_depend d
  join pg_rewrite rw on rw.oid = d.objid
  join pg_class v on v.oid = rw.ev_class
  join pg_namespace vn on vn.oid = v.relnamespace
  join pg_class t on t.oid = d.refobjid
  join pg_namespace tn on tn.oid = t.relnamespace
  where d.classid = 'pg_rewrite'::regclass and d.refclassid = 'pg_class'::regclass and v.oid <> t.oid
    and (tn.nspname in (select s from legacy) or tn.nspname like 'medshield\_archive%')
    and vn.nspname not in (select s from legacy) and vn.nspname not like 'medshield\_archive%'
    and not (vn.nspname = 'public' and v.relname like 'vw\_%')

  union all
  select 'blocker_foreign_key', cn.nspname || '.' || cl.relname, con.conname, rn.nspname || '.' || rf.relname, null, null
  from pg_constraint con
  join pg_class cl on cl.oid = con.conrelid join pg_namespace cn on cn.oid = cl.relnamespace
  join pg_class rf on rf.oid = con.confrelid join pg_namespace rn on rn.oid = rf.relnamespace
  where con.contype = 'f'
    and (rn.nspname in (select s from legacy) or rn.nspname like 'medshield\_archive%')
    and cn.nspname not in (select s from legacy) and cn.nspname not like 'medshield\_archive%'

  union all
  select 'blocker_routine', n.nspname || '.' || p.proname || '(' || pg_get_function_identity_arguments(p.oid) || ')', 'routine', '', null, null
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname not in (select s from legacy) and n.nspname not like 'medshield\_archive%'
    and n.nspname not in ('pg_catalog', 'information_schema')
    and not (n.nspname = 'public' and p.proname in ('refresh_sales_aggregates', 'sync_databricks_yearly_sales_candidate'))
    and p.prosrc ~ 'medshield_(common|etl|sales|external|analytics)\.'

  union all
  select 'api_access', r.rolname, 'role',
         (select count(*) from pg_namespace n where n.nspname like 'medshield\_archive%' and has_schema_privilege(r.rolname, n.oid, 'USAGE'))::text
         || ' archive schemas usable; '
         || (select count(*) from pg_class c join pg_namespace n on n.oid = c.relnamespace
             where n.nspname like 'medshield\_archive%' and c.relkind in ('r', 'p', 'v', 'm', 'f')
               and has_table_privilege(r.rolname, c.oid, 'SELECT,INSERT,UPDATE,DELETE'))::text
         || ' archive relations reachable', null, null
  from pg_roles r where r.rolname in ('anon', 'authenticated', 'service_role')

  union all
  select 'manifest_mismatch', m.s || '.' || m.o, 'table',
         'manifest ' || coalesce(m.manifest_count::text, 'missing') || ', live ' || m.row_count::text, null, null
  from manifest m where m.manifest_count is distinct from m.row_count

  union all
  select 'planning_decisions', 'medshield_identity.planning_decisions', 'table',
         case when to_regclass('medshield_identity.planning_decisions') is null then 'MISSING' else 'present' end, null, null
  union all
  select 'planning_decisions', 'medshield_identity.record_planning_decision', 'routine',
         case when to_regprocedure('medshield_identity.record_planning_decision(uuid,bigint,text,text,text,text,text,text,text)') is null
              then 'MISSING' else 'present' end, null, null
) checks
order by section, name;
