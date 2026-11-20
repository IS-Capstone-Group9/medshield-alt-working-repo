begin;

create table medshield_identity.planning_decisions (
  id uuid primary key,
  actor_id bigint not null check (actor_id > 0),
  role text not null check (role in ('analyst', 'manager', 'admin')),
  scenario_checksum text not null check (scenario_checksum ~ '^[a-f0-9]{64}$'),
  shortlist_checksum text not null check (shortlist_checksum ~ '^[a-f0-9]{64}$'),
  release_id text not null check (release_id ~ '^[a-f0-9]{64}@[0-9]+$'),
  decision text not null check (decision in ('adopted', 'modified', 'rejected', 'deferred')),
  note text not null check (char_length(note) <= 1000),
  created_at timestamptz not null default now()
);

create index planning_decisions_actor_history on medshield_identity.planning_decisions (actor_id, created_at desc, id desc);
create index planning_decisions_history on medshield_identity.planning_decisions (created_at desc, id desc);
alter table medshield_identity.planning_decisions enable row level security;
revoke all on medshield_identity.planning_decisions from public, anon, authenticated, service_role;
grant select on medshield_identity.planning_decisions to service_role;

create function medshield_identity.record_planning_decision(
  p_id uuid, p_actor_id bigint, p_username text, p_role text, p_scenario_checksum text,
  p_shortlist_checksum text, p_release_id text, p_decision text, p_note text
)
returns medshield_identity.planning_decisions
language plpgsql
security definer
set search_path = pg_catalog, medshield_identity
as $$
declare
  saved medshield_identity.planning_decisions;
begin
  insert into medshield_identity.planning_decisions
    (id, actor_id, role, scenario_checksum, shortlist_checksum, release_id, decision, note)
  values
    (p_id, p_actor_id, p_role, p_scenario_checksum, p_shortlist_checksum, p_release_id, p_decision, p_note)
  on conflict (id) do nothing
  returning * into saved;

  if not found then
    select * into strict saved from medshield_identity.planning_decisions where id = p_id;
    if (saved.actor_id, saved.scenario_checksum, saved.shortlist_checksum, saved.release_id, saved.decision, saved.note)
      is distinct from (p_actor_id, p_scenario_checksum, p_shortlist_checksum, p_release_id, p_decision, p_note) then
      raise exception 'A different planning decision already exists' using errcode = '23505';
    end if;
    return saved;
  end if;

  perform medshield_identity.append_audit_log(
    saved.id,
    jsonb_build_object(
      'event_id', saved.id::text, 'username', p_username, 'action', 'PLANNING_DECISION_RECORDED',
      'detail', jsonb_build_object('actor_id', saved.actor_id, 'role', saved.role, 'decision', saved.decision,
        'scenario_checksum', saved.scenario_checksum, 'shortlist_checksum', saved.shortlist_checksum,
        'release_id', saved.release_id)::text,
      'ip_address', '', 'user_agent', '', 'created_at', saved.created_at::text
    )::text
  );
  return saved;
end;
$$;

revoke all on function medshield_identity.record_planning_decision(uuid, bigint, text, text, text, text, text, text, text)
  from public, anon, authenticated;
grant execute on function medshield_identity.record_planning_decision(uuid, bigint, text, text, text, text, text, text, text)
  to service_role;

notify pgrst, 'reload schema';
commit;
