-- VereinsBestellung: Datenbankschema für Supabase
-- Im Supabase SQL Editor vollständig ausführen.
create extension if not exists pgcrypto;

create table if not exists public.restaurants (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists public.menu_items (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id),
  name text not null,
  price numeric(10,2) not null check (price >= 0),
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists public.rounds (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  restaurant_id uuid not null references public.restaurants(id),
  code text not null unique,
  status text not null default 'open' check (status in ('open','closed')),
  deadline timestamptz,
  closed_at timestamptz,
  archived_at timestamptz,
  created_by uuid not null references auth.users(id),
  creator_name text not null,
  created_at timestamptz not null default now()
);
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  round_id uuid not null references public.rounds(id) on delete cascade,
  owner_id uuid not null references auth.users(id),
  user_name text not null,
  dish_id uuid references public.menu_items(id),
  dish_name text not null,
  unit_price numeric(10,2) not null check (unit_price >= 0),
  quantity integer not null check (quantity between 1 and 30),
  notes text not null default '',
  created_at timestamptz not null default now()
);

-- Admin users are maintained in this private allow-list.
create table if not exists public.app_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

create or replace function public.is_app_admin()
returns boolean language sql stable security definer set search_path = public
as $$ select exists(select 1 from public.app_admins where user_id = auth.uid()) $$;

alter table public.restaurants enable row level security;
alter table public.menu_items enable row level security;
alter table public.rounds enable row level security;
alter table public.order_items enable row level security;
alter table public.app_admins enable row level security;

-- Restaurant and menu catalogue is readable by authenticated members.
create policy "members read restaurants" on public.restaurants for select to authenticated using (true);
create policy "admins manage restaurants" on public.restaurants for all to authenticated using (public.is_app_admin()) with check (public.is_app_admin());
create policy "members read menu" on public.menu_items for select to authenticated using (true);
create policy "admins manage menu" on public.menu_items for all to authenticated using (public.is_app_admin()) with check (public.is_app_admin());

-- All signed-in members can see rounds and their orders.
create policy "members read rounds" on public.rounds for select to authenticated using (true);
create policy "members create rounds" on public.rounds for insert to authenticated with check (created_by = auth.uid());
create policy "creator or admin update rounds" on public.rounds for update to authenticated using (created_by = auth.uid() or public.is_app_admin()) with check (created_by = auth.uid() or public.is_app_admin());
create policy "members read all orders" on public.order_items for select to authenticated using (true);
create policy "members add own orders to open rounds" on public.order_items for insert to authenticated
with check (owner_id = auth.uid() and exists(select 1 from public.rounds r where r.id = round_id and r.status = 'open'));
create policy "owners or admins delete orders" on public.order_items for delete to authenticated using (owner_id = auth.uid() or public.is_app_admin());

-- No client-side access to the admin allow-list.
revoke all on public.app_admins from anon, authenticated;
grant select, insert, update, delete on public.restaurants, public.menu_items, public.rounds, public.order_items to authenticated;
grant usage on schema public to authenticated;
