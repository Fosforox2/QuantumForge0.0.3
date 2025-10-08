-- Create profiles table for user management
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  level integer default 1 not null,
  experience integer default 0 not null,
  stat_points integer default 0 not null,
  -- Hidden stats that can be allocated
  stat_damage integer default 0 not null,
  stat_speed integer default 0 not null,
  stat_crit_chance integer default 0 not null,
  stat_hp integer default 0 not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- Create spaceships table
create table if not exists public.spaceships (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  level integer default 1 not null,
  is_on_mission boolean default false not null,
  mission_start_time timestamptz,
  mission_end_time timestamptz,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null,
  unique(user_id)
);

-- Create resources table
create table if not exists public.resources (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  crystal integer default 0 not null,
  metal integer default 0 not null,
  energy integer default 0 not null,
  plasma integer default 0 not null,
  dark_matter integer default 0 not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null,
  unique(user_id)
);

-- Create equipment table
create table if not exists public.equipment (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  sword_level integer default 1 not null,
  sword_damage integer default 10 not null,
  sword_range integer default 1 not null,
  armor_level integer default 1 not null,
  armor_hp integer default 100 not null,
  boots_level integer default 1 not null,
  boots_speed integer default 5 not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null,
  unique(user_id)
);

CREATE TABLE IF NOT EXISTS public.loot_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  rarity TEXT NOT NULL CHECK (rarity IN ('common', 'rare', 'epic', 'legendary')),
  item_type TEXT NOT NULL CHECK (item_type IN ('weapon', 'armor', 'accessory', 'consumable')),
  
  -- Estadísticas base (generadas desde stats_generator)
  stats JSONB DEFAULT '[]'::jsonb,
  
  -- Bonificaciones multiplicativas o porcentuales
  bonuses JSONB DEFAULT '[]'::jsonb,
  
  image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);


CREATE TABLE IF NOT EXISTS public.stats_generator (
  id SERIAL PRIMARY KEY,
  stat_name TEXT NOT NULL,                           -- Ej: "damage", "hp", "speed", "crit_chance"
  display_name TEXT NOT NULL,                        -- Ej: "Daño", "Vida", "Velocidad", "Probabilidad Crítica"
  description TEXT,                                  -- Explica qué hace la estadística

  applicable_to TEXT[] DEFAULT ARRAY[]::TEXT[],      -- Tipos de ítems donde puede aparecer: ['weapon', 'armor', 'accessory']
  rarity_weights JSONB DEFAULT '{}'::JSONB,          -- Ej: {"common": 0.6, "rare": 0.25, "epic": 0.1, "legendary": 0.05}

  base_min NUMERIC DEFAULT 0,                        -- Valor mínimo posible
  base_max NUMERIC DEFAULT 0,                        -- Valor máximo posible
  bonus_min NUMERIC DEFAULT 0,                       -- Valor mínimo posible en su versión "bonus"
  bonus_max NUMERIC DEFAULT 0,                       -- Valor máximo posible en su versión "bonus"

  is_percentage BOOLEAN DEFAULT FALSE,               -- Si la stat se mide en % (ej: probabilidad crítica)
  can_be_bonus BOOLEAN DEFAULT TRUE,                 -- Si esta stat puede tener una versión bonus
  enabled BOOLEAN DEFAULT TRUE,                      -- Si está activa para el generador

  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create user_inventory table (items owned by users)
create table if not exists public.user_inventory (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  loot_item_id uuid not null references public.loot_items(id) on delete cascade,
  quantity integer default 1 not null,
  is_equipped boolean default false not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- Create marketplace_listings table
create table if not exists public.marketplace_listings (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references auth.users(id) on delete cascade,
  loot_item_id uuid not null references public.loot_items(id) on delete cascade,
  price integer not null,
  quantity integer default 1 not null,
  is_active boolean default true not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- Create bosses table
create table if not exists public.bosses (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  level integer not null,
  hp integer not null,
  damage integer not null,
  defense integer not null,
  reward_experience integer not null,
  reward_resources jsonb not null,
  image_url text,
  created_at timestamptz default now() not null
);

-- Create boss_battles table
create table if not exists public.boss_battles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  boss_id uuid not null references public.bosses(id) on delete cascade,
  player_hp integer not null,
  boss_hp integer not null,
  turn_number integer default 1 not null,
  is_active boolean default true not null,
  winner text check (winner in ('player', 'boss', null)),
  battle_log jsonb default '[]'::jsonb not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- Enable Row Level Security
alter table public.profiles enable row level security;
alter table public.spaceships enable row level security;
alter table public.resources enable row level security;
alter table public.equipment enable row level security;
alter table public.loot_items enable row level security;
alter table public.user_inventory enable row level security;
alter table public.marketplace_listings enable row level security;
alter table public.bosses enable row level security;
alter table public.boss_battles enable row level security;

-- RLS Policies for profiles
create policy "Users can view their own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id);

create policy "Users can insert their own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

-- RLS Policies for spaceships
create policy "Users can view their own spaceship"
  on public.spaceships for select
  using (auth.uid() = user_id);

create policy "Users can update their own spaceship"
  on public.spaceships for update
  using (auth.uid() = user_id);

create policy "Users can insert their own spaceship"
  on public.spaceships for insert
  with check (auth.uid() = user_id);

-- RLS Policies for resources
create policy "Users can view their own resources"
  on public.resources for select
  using (auth.uid() = user_id);

create policy "Users can update their own resources"
  on public.resources for update
  using (auth.uid() = user_id);

create policy "Users can insert their own resources"
  on public.resources for insert
  with check (auth.uid() = user_id);

-- RLS Policies for equipment
create policy "Users can view their own equipment"
  on public.equipment for select
  using (auth.uid() = user_id);

create policy "Users can update their own equipment"
  on public.equipment for update
  using (auth.uid() = user_id);

create policy "Users can insert their own equipment"
  on public.equipment for insert
  with check (auth.uid() = user_id);

-- RLS Policies for loot_items (public read)
create policy "Anyone can view loot items"
  on public.loot_items for select
  using (true);

-- RLS Policies for user_inventory
create policy "Users can view their own inventory"
  on public.user_inventory for select
  using (auth.uid() = user_id);

create policy "Users can update their own inventory"
  on public.user_inventory for update
  using (auth.uid() = user_id);

create policy "Users can insert into their own inventory"
  on public.user_inventory for insert
  with check (auth.uid() = user_id);

create policy "Users can delete from their own inventory"
  on public.user_inventory for delete
  using (auth.uid() = user_id);

-- RLS Policies for marketplace_listings (public read, owner write)
create policy "Anyone can view active marketplace listings"
  on public.marketplace_listings for select
  using (is_active = true);

create policy "Users can view their own listings"
  on public.marketplace_listings for select
  using (auth.uid() = seller_id);

create policy "Users can create their own listings"
  on public.marketplace_listings for insert
  with check (auth.uid() = seller_id);

create policy "Users can update their own listings"
  on public.marketplace_listings for update
  using (auth.uid() = seller_id);

create policy "Users can delete their own listings"
  on public.marketplace_listings for delete
  using (auth.uid() = seller_id);

-- RLS Policies for bosses (public read)
create policy "Anyone can view bosses"
  on public.bosses for select
  using (true);

-- RLS Policies for boss_battles
create policy "Users can view their own battles"
  on public.boss_battles for select
  using (auth.uid() = user_id);

create policy "Users can create their own battles"
  on public.boss_battles for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own battles"
  on public.boss_battles for update
  using (auth.uid() = user_id);
