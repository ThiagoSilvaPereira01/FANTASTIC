-- ============================================================================
-- FUNTASTIC — Schema SQL (Supabase / PostgreSQL)
-- Estrutura completa: Perfis, Agenda, Acervo, Cozinha em Tempo Real,
-- Equipe (sem ponto), Clientes, Financeiro e Portal dos Pais.
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. ENUMS
-- ----------------------------------------------------------------------------
create type user_role as enum (
  'dona',
  'monitor',
  'recreador',
  'cozinha',
  'montagem',
  'limpeza'
);

create type party_status as enum (
  'orcamento',
  'confirmada',
  'em_montagem',
  'em_andamento',
  'finalizada',
  'cancelada'
);

create type payment_status as enum (
  'pendente',
  'sinal_pago',
  'quitado',
  'atrasado'
);

create type checklist_phase as enum (
  'pre_festa',
  'durante',
  'pos_festa'
);

create type asset_category as enum (
  'decoracao',
  'brinquedo',
  'mobiliario',
  'equipamento'
);

create type kitchen_movement_type as enum (
  'entrada_insumo',
  'producao',
  'saida_salao',
  'sobra',
  'desperdicio'
);

create type schedule_confirmation as enum (
  'pendente',
  'confirmado',
  'substituicao_solicitada',
  'substituido'
);

-- ----------------------------------------------------------------------------
-- 2. PERFIS E EQUIPE (Sem registro de ponto)
-- ----------------------------------------------------------------------------
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role user_role not null default 'monitor',
  phone text,
  avatar_color text default '#F7C6D9',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 3. CLIENTES E FINANCEIRO
-- ----------------------------------------------------------------------------
create table clients (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text not null,
  email text,
  notes text,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 4. FESTAS / EVENTOS (Agenda)
-- ----------------------------------------------------------------------------
create table parties (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references clients(id) on delete set null,
  title text not null,
  theme text not null,
  event_date date not null,
  start_time time not null,
  end_time time not null,
  address text not null,
  guest_count integer not null default 50,
  children_count integer not null default 20,
  guardian_name text not null,
  guardian_phone text not null,
  dietary_restrictions text,
  observations text,
  package_name text,
  total_value numeric(10, 2) not null default 0,
  paid_value numeric(10, 2) not null default 0,
  payment_status payment_status not null default 'pendente',
  status party_status not null default 'confirmada',
  parent_portal_token uuid not null default gen_random_uuid() unique,
  created_at timestamptz not null default now()
);

create index idx_parties_event_date on parties(event_date);

-- ----------------------------------------------------------------------------
-- 5. CHECKLIST POR FESTA (Pré, Durante e Pós)
-- ----------------------------------------------------------------------------
create table party_checklists (
  id uuid primary key default gen_random_uuid(),
  party_id uuid not null references parties(id) on delete cascade,
  phase checklist_phase not null,
  title text not null,
  assigned_role user_role,
  is_done boolean not null default false,
  completed_by uuid references profiles(id) on delete set null,
  completed_at timestamptz,
  sort_order integer not null default 0
);

create index idx_party_checklists_party on party_checklists(party_id);

-- ----------------------------------------------------------------------------
-- 6. ACERVO DE DECORAÇÃO E BRINQUEDOS (Prevenção de Conflitos)
-- ----------------------------------------------------------------------------
create table inventory_assets (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category asset_category not null,
  total_quantity integer not null default 1 check (total_quantity >= 0),
  notes text,
  created_at timestamptz not null default now()
);

create table party_asset_allocations (
  id uuid primary key default gen_random_uuid(),
  party_id uuid not null references parties(id) on delete cascade,
  asset_id uuid not null references inventory_assets(id) on delete cascade,
  quantity integer not null default 1 check (quantity > 0),
  created_at timestamptz not null default now(),
  unique (party_id, asset_id)
);

-- Função auxiliar para checar disponibilidade de acervo na data da festa
create or replace function check_asset_availability(
  p_asset_id uuid,
  p_event_date date,
  p_requested_qty integer,
  p_exclude_party_id uuid default null
)
returns boolean
language plpgsql
as $$
declare
  v_total integer;
  v_allocated integer;
begin
  select total_quantity into v_total
  from inventory_assets
  where id = p_asset_id;

  select coalesce(sum(a.quantity), 0) into v_allocated
  from party_asset_allocations a
  join parties p on p.id = a.party_id
  where a.asset_id = p_asset_id
    and p.event_date = p_event_date
    and p.status <> 'cancelada'
    and (p_exclude_party_id is null or p.id <> p_exclude_party_id);

  return (v_allocated + p_requested_qty) <= v_total;
end;
$$;

-- ----------------------------------------------------------------------------
-- 7. COZINHA, ESTOQUE E MOVIMENTAÇÕES EM TEMPO REAL
-- ----------------------------------------------------------------------------
create table suppliers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text,
  phone text,
  notes text,
  created_at timestamptz not null default now()
);

create table kitchen_items (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null, -- ex.: salgados, doces, bebidas, descartaveis, insumos
  unit text not null,     -- ex.: un, kg, L, pct
  current_stock numeric(10, 2) not null default 0,
  min_stock numeric(10, 2) not null default 0,
  expiration_date date,
  supplier_id uuid references suppliers(id) on delete set null,
  updated_at timestamptz not null default now()
);

create table kitchen_movements (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references kitchen_items(id) on delete cascade,
  party_id uuid references parties(id) on delete set null,
  movement_type kitchen_movement_type not null,
  quantity numeric(10, 2) not null check (quantity > 0),
  batch_label text, -- ex.: "Lote #2 - Coxinha para Salão"
  notes text,
  recorded_by uuid references profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create index idx_kitchen_movements_party on kitchen_movements(party_id);

create table guest_portion_rules (
  id uuid primary key default gen_random_uuid(),
  category text not null unique, -- salgados, doces, bebidas_ml, descartaveis
  label text not null,
  per_adult numeric(10, 2) not null,
  per_child numeric(10, 2) not null,
  unit text not null
);

insert into guest_portion_rules (category, label, per_adult, per_child, unit) values
  ('salgados', 'Salgados', 12, 6, 'un'),
  ('doces', 'Doces', 6, 5, 'un'),
  ('bebidas', 'Bebidas', 0.8, 0.5, 'L'),
  ('descartaveis', 'Kit Descartáveis', 2, 2, 'kits')
on conflict (category) do nothing;

-- ----------------------------------------------------------------------------
-- 8. ESCALAS DE EQUIPE E AVISOS (Sem registro de ponto)
-- ----------------------------------------------------------------------------
create table staff_schedules (
  id uuid primary key default gen_random_uuid(),
  party_id uuid not null references parties(id) on delete cascade,
  profile_id uuid not null references profiles(id) on delete cascade,
  assigned_role user_role not null,
  task_summary text,
  confirmation_status schedule_confirmation not null default 'pendente',
  substitution_note text,
  created_at timestamptz not null default now(),
  unique (party_id, profile_id)
);

create table team_notices (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  party_id uuid references parties(id) on delete cascade,
  created_by uuid references profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 9. PORTAL DOS PAIS (RSVP e Alergias via Link)
-- ----------------------------------------------------------------------------
create table parent_rsvps (
  id uuid primary key default gen_random_uuid(),
  party_id uuid not null references parties(id) on delete cascade,
  guest_name text not null,
  adults_count integer not null default 1,
  children_count integer not null default 0,
  allergies text,
  confirmed boolean not null default true,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 10. REALTIME (Tempo real para Cozinha, Checklists e Escalas)
-- ----------------------------------------------------------------------------
alter publication supabase_realtime add table party_checklists;
alter publication supabase_realtime add table kitchen_movements;
alter publication supabase_realtime add table staff_schedules;
alter publication supabase_realtime add table parent_rsvps;
