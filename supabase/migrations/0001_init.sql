-- BioFlow Wellness · schema v1
-- Modelo: hub multi-tenant. Cada "space" é o espaço white-label de um treinador.
-- Convenções para offline-first (ver .cursor/rules/20-offline-first.mdc):
--   * ids uuid gerados NO CLIENTE (default só como fallback)
--   * toda tabela sincronizável tem updated_at e deleted_at (soft delete)
--   * nunca DELETE físico vindo do app

create extension if not exists "pgcrypto";

-- ───────────── Enums ─────────────
create type space_role as enum ('trainer', 'client');
create type member_status as enum ('active', 'paused', 'removed');
create type invite_status as enum ('pending', 'accepted', 'revoked', 'expired');
create type workout_level as enum ('iniciante', 'intermediario', 'avancado', 'profissional');
create type assignment_status as enum ('sent', 'delivered', 'viewed', 'started', 'completed');

-- ───────────── Helpers ─────────────
create or replace function set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ───────────── Tabelas ─────────────
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  avatar_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table spaces (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references profiles(id),
  name text not null,                       -- ex: "Felipe Petrillo"
  slug text not null unique,
  logo_path text,                           -- v1: única personalização do espaço (foto/logo). Cores são fixas do DS.
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table space_members (
  space_id uuid not null references spaces(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  role space_role not null,
  status member_status not null default 'active',
  joined_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (space_id, user_id)
);
create index on space_members (user_id);

create table invites (
  id uuid primary key default gen_random_uuid(),
  space_id uuid not null references spaces(id) on delete cascade,
  token text not null unique default encode(gen_random_bytes(16), 'hex'),
  email text,
  created_by uuid not null references profiles(id),
  status invite_status not null default 'pending',
  expires_at timestamptz not null default (now() + interval '14 days'),
  accepted_by uuid references profiles(id),
  accepted_at timestamptz,
  created_at timestamptz not null default now()
);

-- Biblioteca do treinador: "grava uma vez, reusa sempre"
create table exercises (
  id uuid primary key default gen_random_uuid(),
  space_id uuid not null references spaces(id) on delete cascade,
  name text not null,
  muscle_group text,
  default_sets smallint check (default_sets > 0),
  default_reps text,                         -- texto: "12", "8-10", "60s"
  video_path text,                           -- caminho no bucket exercise-videos
  video_pending boolean not null default false,  -- "gravar depois"
  created_by uuid not null references profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  check (video_path is not null or video_pending)
);
create index on exercises (space_id) where deleted_at is null;

-- Treinos (is_template = true são os "modelos": Full Body A, Push Pull Legs...)
create table workouts (
  id uuid primary key default gen_random_uuid(),
  space_id uuid not null references spaces(id) on delete cascade,
  name text not null check (length(trim(name)) > 0),   -- nome obrigatório (guardrail)
  focus text[] not null default '{}',
  level workout_level not null,
  restrictions text[] not null default '{}',           -- idoso, gestante, lesão
  notes text,
  is_template boolean not null default false,
  created_by uuid not null references profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create index on workouts (space_id) where deleted_at is null;

create table workout_exercises (
  id uuid primary key default gen_random_uuid(),
  workout_id uuid not null references workouts(id) on delete cascade,
  exercise_id uuid not null references exercises(id),
  position smallint not null,
  sets smallint not null check (sets > 0),
  reps text not null,
  rest_seconds smallint check (rest_seconds >= 0),
  notes text,
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
  -- ordem (position) é garantida pelo app; sem UNIQUE para não colidir com soft delete/reordenação offline
);

-- Entrega: fecha o loop "enviado → entregue → visualizado → iniciado → concluído"
create table assignments (
  id uuid primary key default gen_random_uuid(),
  space_id uuid not null references spaces(id) on delete cascade,
  workout_id uuid not null references workouts(id),
  client_id uuid not null references profiles(id),
  assigned_by uuid not null references profiles(id),
  scheduled_for timestamptz,
  status assignment_status not null default 'sent',
  sent_at timestamptz not null default now(),
  delivered_at timestamptz,
  viewed_at timestamptz,
  started_at timestamptz,
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create index on assignments (client_id) where deleted_at is null;
create index on assignments (space_id) where deleted_at is null;

create table workout_sessions (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references assignments(id) on delete cascade,
  space_id uuid not null references spaces(id) on delete cascade,
  client_id uuid not null references profiles(id),
  started_at timestamptz not null,
  finished_at timestamptz,
  finished_all boolean,
  rating smallint check (rating between 1 and 5),
  comment text,
  feedback_video_path text,                  -- bucket feedback-videos (opcional)
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create index on workout_sessions (client_id);

-- Carga e esforço OBRIGATÓRIOS por exercício concluído (princípio: "tudo opcional" é falha de sistema).
-- Exercício de peso corporal = 0 kg.
create table exercise_logs (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references workout_sessions(id) on delete cascade,
  workout_exercise_id uuid not null references workout_exercises(id),
  load_kg numeric(6,2) not null check (load_kg >= 0),
  effort smallint not null check (effort between 0 and 10),
  completed_at timestamptz not null,
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (session_id, workout_exercise_id)
);

-- updated_at triggers
do $$
declare t text;
begin
  foreach t in array array['profiles','spaces','space_members','exercises','workouts',
    'workout_exercises','assignments','workout_sessions','exercise_logs']
  loop
    execute format('create trigger trg_%1$s_updated before update on %1$s
      for each row execute function set_updated_at()', t);
  end loop;
end $$;

-- ───────────── Funções de acesso (security definer evita recursão de RLS) ─────────────
create or replace function is_space_member(p_space uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from space_members
    where space_id = p_space and user_id = auth.uid() and status = 'active');
$$;

create or replace function is_space_trainer(p_space uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from space_members
    where space_id = p_space and user_id = auth.uid()
      and role = 'trainer' and status = 'active');
$$;

-- Cliente só enxerga treinos/exercícios que foram atribuídos a ele
create or replace function client_has_workout(p_workout uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from assignments
    where workout_id = p_workout and client_id = auth.uid() and deleted_at is null);
$$;

create or replace function client_has_exercise(p_exercise uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from workout_exercises we
    join assignments a on a.workout_id = we.workout_id
    where we.exercise_id = p_exercise and a.client_id = auth.uid() and a.deleted_at is null);
$$;

-- ───────────── Criação de espaço e aceite de convite (RPC) ─────────────
-- Criar espaço e já se registrar como treinador, atomicamente.
create or replace function create_space(p_name text, p_slug text)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_id uuid;
begin
  insert into spaces (owner_id, name, slug)
  values (auth.uid(), p_name, p_slug) returning id into v_id;
  insert into space_members (space_id, user_id, role) values (v_id, auth.uid(), 'trainer');
  return v_id;
end $$;

-- Aceitar convite: valida token, cria vínculo de cliente. Idempotente para quem já é membro.
create or replace function accept_invite(p_token text) returns uuid
language plpgsql security definer set search_path = public as $$
declare v_inv invites%rowtype;
begin
  select * into v_inv from invites where token = p_token for update;
  if not found then raise exception 'invite_not_found'; end if;
  if v_inv.status <> 'pending' or v_inv.expires_at < now() then
    raise exception 'invite_unavailable';
  end if;
  insert into space_members (space_id, user_id, role)
  values (v_inv.space_id, auth.uid(), 'client')
  on conflict (space_id, user_id) do update set status = 'active';
  update invites set status = 'accepted', accepted_by = auth.uid(), accepted_at = now()
  where id = v_inv.id;
  return v_inv.space_id;
end $$;

-- Pré-visualização pública do convite (tela "Convite do Treinador" antes do login)
create or replace function invite_preview(p_token text)
returns table (space_name text, logo_path text, trainer_name text)
language sql stable security definer set search_path = public as $$
  select s.name, s.logo_path, p.display_name
  from invites i
  join spaces s on s.id = i.space_id
  join profiles p on p.id = s.owner_id
  where i.token = p_token and i.status = 'pending' and i.expires_at > now();
$$;
grant execute on function invite_preview(text) to anon, authenticated;

-- ───────────── Row Level Security ─────────────
alter table profiles          enable row level security;
alter table spaces            enable row level security;
alter table space_members     enable row level security;
alter table invites           enable row level security;
alter table exercises         enable row level security;
alter table workouts          enable row level security;
alter table workout_exercises enable row level security;
alter table assignments       enable row level security;
alter table workout_sessions  enable row level security;
alter table exercise_logs     enable row level security;

-- profiles: o próprio + quem compartilha espaço.
-- Usa função security definer: um aluno não enxerga as linhas de space_members de outros
-- (members_select), então o join direto na policy esconderia o perfil do treinador.
create or replace function shares_space_with(p_user uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from space_members a join space_members b on a.space_id = b.space_id
    where a.user_id = auth.uid() and b.user_id = p_user
      and a.status = 'active' and b.status = 'active');
$$;
create policy profiles_select on profiles for select using (
  id = auth.uid() or shares_space_with(id));
create policy profiles_insert on profiles for insert with check (id = auth.uid());
create policy profiles_update on profiles for update using (id = auth.uid());

-- spaces
create policy spaces_select on spaces for select using (is_space_member(id));
create policy spaces_update on spaces for update using (is_space_trainer(id));

-- space_members: vê o próprio vínculo; treinador vê e gerencia os do espaço
create policy members_select on space_members for select using (
  user_id = auth.uid() or is_space_trainer(space_id));
create policy members_update on space_members for update using (is_space_trainer(space_id));
-- inserts só via create_space / accept_invite (security definer)

-- invites: só treinador do espaço
create policy invites_all on invites for all
  using (is_space_trainer(space_id)) with check (is_space_trainer(space_id));

-- exercises
create policy exercises_trainer on exercises for all
  using (is_space_trainer(space_id)) with check (is_space_trainer(space_id));
create policy exercises_client_read on exercises for select using (client_has_exercise(id));

-- workouts
create policy workouts_trainer on workouts for all
  using (is_space_trainer(space_id)) with check (is_space_trainer(space_id));
create policy workouts_client_read on workouts for select using (client_has_workout(id));

-- workout_exercises
create policy we_trainer on workout_exercises for all
  using (exists (select 1 from workouts w where w.id = workout_id and is_space_trainer(w.space_id)))
  with check (exists (select 1 from workouts w where w.id = workout_id and is_space_trainer(w.space_id)));
create policy we_client_read on workout_exercises for select using (client_has_workout(workout_id));

-- assignments: treinador gerencia; cliente lê os seus e avança o status
create policy assignments_trainer on assignments for all
  using (is_space_trainer(space_id)) with check (is_space_trainer(space_id));
create policy assignments_client_read on assignments for select using (client_id = auth.uid());
create policy assignments_client_update on assignments for update
  using (client_id = auth.uid()) with check (client_id = auth.uid());

-- Cliente só pode mexer em status + timestamps de progresso (não em workout/cliente/agenda)
create or replace function restrict_client_assignment_update() returns trigger
language plpgsql as $$
begin
  if is_space_trainer(old.space_id) then return new; end if;
  if new.space_id is distinct from old.space_id
     or new.workout_id is distinct from old.workout_id
     or new.client_id is distinct from old.client_id
     or new.assigned_by is distinct from old.assigned_by
     or new.scheduled_for is distinct from old.scheduled_for
     or new.sent_at is distinct from old.sent_at then
    raise exception 'clients can only update status fields';
  end if;
  return new;
end $$;
create trigger trg_assignments_restrict before update on assignments
  for each row execute function restrict_client_assignment_update();

-- sessions & logs: cliente dono escreve; treinador do espaço lê
create policy sessions_client on workout_sessions for all
  using (client_id = auth.uid())
  with check (client_id = auth.uid() and is_space_member(space_id));
create policy sessions_trainer_read on workout_sessions for select using (is_space_trainer(space_id));

create policy logs_client on exercise_logs for all
  using (exists (select 1 from workout_sessions s where s.id = session_id and s.client_id = auth.uid()))
  with check (exists (select 1 from workout_sessions s where s.id = session_id and s.client_id = auth.uid()));
create policy logs_trainer_read on exercise_logs for select
  using (exists (select 1 from workout_sessions s where s.id = session_id and is_space_trainer(s.space_id)));

-- ───────────── Progresso do cliente (alimenta a tela Progresso) ─────────────
create view client_load_progress with (security_invoker = true) as
select
  s.client_id,
  e.id   as exercise_id,
  e.name as exercise_name,
  (array_agg(l.load_kg order by l.completed_at asc))[1]  as first_load_kg,
  (array_agg(l.load_kg order by l.completed_at desc))[1] as last_load_kg,
  count(*) as sessions_logged
from exercise_logs l
join workout_sessions s on s.id = l.session_id
join workout_exercises we on we.id = l.workout_exercise_id
join exercises e on e.id = we.exercise_id
where l.deleted_at is null
group by s.client_id, e.id, e.name;

-- ───────────── Storage ─────────────
-- Convenção de path: {space_id}/{...}. Buckets privados.
insert into storage.buckets (id, name, public) values
  ('exercise-videos', 'exercise-videos', false),
  ('feedback-videos', 'feedback-videos', false),
  ('space-branding',  'space-branding',  false)
on conflict do nothing;

-- Vídeos da biblioteca: treinador escreve; membros do espaço leem
create policy ev_trainer_write on storage.objects for all
  using (bucket_id = 'exercise-videos' and is_space_trainer(((storage.foldername(name))[1])::uuid))
  with check (bucket_id = 'exercise-videos' and is_space_trainer(((storage.foldername(name))[1])::uuid));
create policy ev_member_read on storage.objects for select
  using (bucket_id = 'exercise-videos' and is_space_member(((storage.foldername(name))[1])::uuid));

-- Vídeos de feedback: path {space_id}/{client_id}/arquivo — cliente escreve no próprio; treinador lê
create policy fv_client_write on storage.objects for insert
  with check (bucket_id = 'feedback-videos'
    and (storage.foldername(name))[2] = auth.uid()::text
    and is_space_member(((storage.foldername(name))[1])::uuid));
create policy fv_client_read on storage.objects for select
  using (bucket_id = 'feedback-videos' and (storage.foldername(name))[2] = auth.uid()::text);
create policy fv_trainer_read on storage.objects for select
  using (bucket_id = 'feedback-videos' and is_space_trainer(((storage.foldername(name))[1])::uuid));

-- Branding (logo): treinador escreve; membros leem
create policy sb_trainer_write on storage.objects for all
  using (bucket_id = 'space-branding' and is_space_trainer(((storage.foldername(name))[1])::uuid))
  with check (bucket_id = 'space-branding' and is_space_trainer(((storage.foldername(name))[1])::uuid));
create policy sb_member_read on storage.objects for select
  using (bucket_id = 'space-branding' and is_space_member(((storage.foldername(name))[1])::uuid));
