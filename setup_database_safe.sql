-- Organizations Table (Multi-tenant property scoping)
CREATE TABLE IF NOT EXISTS organizations (
  id text primary key,
  name text not null,
  owner_id uuid references auth.users(id),
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- Profiles Table (Users and RBAC)
CREATE TABLE IF NOT EXISTS profiles (
  id uuid references auth.users on delete cascade primary key,
  email text,
  role text check (role in ('OWNER', 'MANAGER', 'BARMAN', 'HOUSEKEEPING', 'RECEPTION')),
  hotel_id text references organizations(id),
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- Efficience Hotel Data Tables
CREATE TABLE IF NOT EXISTS rooms (
  id uuid default gen_random_uuid() primary key,
  hotel_id text not null,
  chambreNo text not null,
  client text,
  nuit int,
  total int,
  date text,
  payment_method text,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS restaurant (
  id uuid default gen_random_uuid() primary key,
  hotel_id text not null,
  produit text not null,
  quantite int,
  ventes int,
  coutMatiere int,
  service text,
  date text,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS hr (
  id uuid default gen_random_uuid() primary key,
  hotel_id text not null,
  nom text not null,
  role text,
  salaire int,
  heure text,
  date text,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS finance (
  id uuid default gen_random_uuid() primary key,
  hotel_id text not null,
  type text not null,
  nom text not null,
  montant int,
  date text,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS inventory (
  id uuid default gen_random_uuid() primary key,
  hotel_id text not null,
  nom text not null,
  categorie text,
  valeurInitiale int,
  date text,
  fournisseur text,
  facture text,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS consumables (
  id uuid default gen_random_uuid() primary key,
  hotel_id text not null,
  nom text not null,
  categorie text,
  qte int,
  sold int default 0,
  prix int,
  date text,
  fournisseur text,
  facture text,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS housekeeping (
  id uuid default gen_random_uuid() primary key,
  hotel_id text not null,
  chambreNo text not null,
  femmeDeChambre text,
  date text,
  completed boolean default false,
  suppliesUsed int,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- Enable RLS (safe to re-run)
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE restaurant ENABLE ROW LEVEL SECURITY;
ALTER TABLE hr ENABLE ROW LEVEL SECURITY;
ALTER TABLE finance ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE consumables ENABLE ROW LEVEL SECURITY;
ALTER TABLE housekeeping ENABLE ROW LEVEL SECURITY;

-- Helper functions (CREATE OR REPLACE is safe to re-run)
create or replace function public.get_auth_hotel_id() returns text as $$
  select hotel_id from profiles where id = auth.uid();
$$ language sql security definer;

create or replace function public.get_auth_role() returns text as $$
  select role from profiles where id = auth.uid();
$$ language sql security definer;

-- Drop existing policies first, then recreate
DO $$ BEGIN
  -- Organizations
  DROP POLICY IF EXISTS "Users can view their own organization" ON organizations;
  DROP POLICY IF EXISTS "Owners can update their organization" ON organizations;
  -- Profiles
  DROP POLICY IF EXISTS "Users can view profiles in their organization" ON profiles;
  DROP POLICY IF EXISTS "Users can update their own profile" ON profiles;
  -- Data tables
  DROP POLICY IF EXISTS "Isolation RLS" ON rooms;
  DROP POLICY IF EXISTS "Isolation RLS" ON restaurant;
  DROP POLICY IF EXISTS "Isolation RLS" ON hr;
  DROP POLICY IF EXISTS "Isolation RLS" ON finance;
  DROP POLICY IF EXISTS "Isolation RLS" ON inventory;
  DROP POLICY IF EXISTS "Isolation RLS" ON consumables;
  DROP POLICY IF EXISTS "Isolation RLS" ON housekeeping;
END $$;

-- Organizations RLS
CREATE POLICY "Users can view their own organization" ON organizations FOR SELECT USING (id = get_auth_hotel_id());
CREATE POLICY "Owners can update their organization" ON organizations FOR UPDATE USING (id = get_auth_hotel_id() AND get_auth_role() = 'OWNER');

-- Profiles RLS
CREATE POLICY "Users can view profiles in their organization" ON profiles FOR SELECT USING (hotel_id = get_auth_hotel_id());
CREATE POLICY "Users can update their own profile" ON profiles FOR UPDATE USING (id = auth.uid());

-- Data Isolation Policies
CREATE POLICY "Isolation RLS" ON rooms FOR ALL USING (hotel_id = get_auth_hotel_id());
CREATE POLICY "Isolation RLS" ON restaurant FOR ALL USING (hotel_id = get_auth_hotel_id());
CREATE POLICY "Isolation RLS" ON hr FOR ALL USING (hotel_id = get_auth_hotel_id() AND get_auth_role() IN ('OWNER', 'MANAGER'));
CREATE POLICY "Isolation RLS" ON finance FOR ALL USING (hotel_id = get_auth_hotel_id() AND get_auth_role() IN ('OWNER', 'MANAGER'));
CREATE POLICY "Isolation RLS" ON inventory FOR ALL USING (hotel_id = get_auth_hotel_id() AND get_auth_role() IN ('OWNER', 'MANAGER'));
CREATE POLICY "Isolation RLS" ON consumables FOR ALL USING (hotel_id = get_auth_hotel_id());
CREATE POLICY "Isolation RLS" ON housekeeping FOR ALL USING (hotel_id = get_auth_hotel_id());

-- Auto-profile trigger
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email, role, hotel_id)
  VALUES (new.id, new.email, 'MANAGER', 'default-hotel');
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
