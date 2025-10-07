-- Function to auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Create profile
  insert into public.profiles (id, username)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'username', split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;

  -- Create spaceship
  insert into public.spaceships (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  -- Create resources
  insert into public.resources (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  -- Create equipment
  insert into public.equipment (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

-- Trigger to call handle_new_user on signup
drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- Function to update updated_at timestamp
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Add updated_at triggers to relevant tables
create trigger set_updated_at
  before update on public.profiles
  for each row
  execute function public.handle_updated_at();

create trigger set_updated_at
  before update on public.spaceships
  for each row
  execute function public.handle_updated_at();

create trigger set_updated_at
  before update on public.resources
  for each row
  execute function public.handle_updated_at();

create trigger set_updated_at
  before update on public.equipment
  for each row
  execute function public.handle_updated_at();

create trigger set_updated_at
  before update on public.user_inventory
  for each row
  execute function public.handle_updated_at();

create trigger set_updated_at
  before update on public.marketplace_listings
  for each row
  execute function public.handle_updated_at();

create trigger set_updated_at
  before update on public.boss_battles
  for each row
  execute function public.handle_updated_at();
