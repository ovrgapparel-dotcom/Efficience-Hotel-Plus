-- Organizations Table (Multi-tenant property scoping)
CREATE TABLE organizations (
  id text primary key,
  name text not null,
  owner_id uuid references auth.users(id),
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- Profiles Table (Users and RBAC)
CREATE TABLE profiles (
  id uuid references auth.users on delete cascade primary key,
  email text,
  role text check (role in ('OWNER', 'MANAGER', 'BARMAN', 'HOUSEKEEPING', 'RECEPTION')),
  hotel_id text references organizations(id),
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- Efficience Hotel Data Tables
CREATE TABLE rooms (
  id uuid default gen_random_uuid() primary key,
  hotel_id text not null references organizations(id),
  chambreNo text not null,
  client text,
  nuit int,
  total int,
  date text,
  payment_method text,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

CREATE TABLE restaurant (
  id uuid default gen_random_uuid() primary key,
  hotel_id text not null references organizations(id),
  produit text not null,
  quantite int,
  ventes int,
  coutMatiere int,
  service text,
  date text,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

CREATE TABLE hr (
  id uuid default gen_random_uuid() primary key,
  hotel_id text not null references organizations(id),
  nom text not null,
  role text,
  salaire int,
  heure text,
  date text,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

CREATE TABLE finance (
  id uuid default gen_random_uuid() primary key,
  hotel_id text not null references organizations(id),
  type text not null,
  nom text not null,
  montant int,
  date text,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

CREATE TABLE inventory (
  id uuid default gen_random_uuid() primary key,
  hotel_id text not null references organizations(id),
  nom text not null,
  categorie text,
  valeurInitiale int,
  date text,
  fournisseur text,
  facture text,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

CREATE TABLE consumables (
  id uuid default gen_random_uuid() primary key,
  hotel_id text not null references organizations(id),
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

CREATE TABLE housekeeping (
  id uuid default gen_random_uuid() primary key,
  hotel_id text not null references organizations(id),
  chambreNo text not null,
  femmeDeChambre text,
  date text,
  completed boolean default false,
  suppliesUsed int,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- Enable RLS
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE restaurant ENABLE ROW LEVEL SECURITY;
ALTER TABLE hr ENABLE ROW LEVEL SECURITY;
ALTER TABLE finance ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE consumables ENABLE ROW LEVEL SECURITY;
ALTER TABLE housekeeping ENABLE ROW LEVEL SECURITY;

-- Helper function to get the current user's hotel_id
create or replace function public.get_auth_hotel_id() returns text as $$
  select hotel_id from profiles where id = auth.uid();
$$ language sql security definer;

-- Helper function to get current user's role
create or replace function public.get_auth_role() returns text as $$
  select role from profiles where id = auth.uid();
$$ language sql security definer;

-- Organizations RLS
CREATE POLICY "Users can view their own organization" ON organizations FOR SELECT USING (id = get_auth_hotel_id());
CREATE POLICY "Owners can update their organization" ON organizations FOR UPDATE USING (id = get_auth_hotel_id() AND get_auth_role() = 'OWNER');

-- Profiles RLS
CREATE POLICY "Users can view profiles in their organization" ON profiles FOR SELECT USING (hotel_id = get_auth_hotel_id());
CREATE POLICY "Users can update their own profile" ON profiles FOR UPDATE USING (id = auth.uid());

-- Data Isolation Policies (RLS for all tenant tables)
CREATE POLICY "Isolation RLS" ON rooms FOR ALL USING (hotel_id = get_auth_hotel_id());
CREATE POLICY "Isolation RLS" ON restaurant FOR ALL USING (hotel_id = get_auth_hotel_id());
CREATE POLICY "Isolation RLS" ON hr FOR ALL USING (hotel_id = get_auth_hotel_id() AND get_auth_role() IN ('OWNER', 'MANAGER'));
CREATE POLICY "Isolation RLS" ON finance FOR ALL USING (hotel_id = get_auth_hotel_id() AND get_auth_role() IN ('OWNER', 'MANAGER'));
CREATE POLICY "Isolation RLS" ON inventory FOR ALL USING (hotel_id = get_auth_hotel_id() AND get_auth_role() IN ('OWNER', 'MANAGER'));
CREATE POLICY "Isolation RLS" ON consumables FOR ALL USING (hotel_id = get_auth_hotel_id());
CREATE POLICY "Isolation RLS" ON housekeeping FOR ALL USING (hotel_id = get_auth_hotel_id());

-- Create Trigger to automatically create a profile when a user signs up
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
