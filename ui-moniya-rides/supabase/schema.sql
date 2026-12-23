-- UIRide (UI -> Moniya Train Station)
-- Production-ready Supabase / PostgreSQL Schema
-- Includes:
--   1. UI-only profile table with contact privacy (phone numbers never public on feed)
--   2. Rides & ride_members with strict MAX 4 riders limit (atomic row-lock RPC)
--   3. Day alerts & automatic notifications triggers
--   4. Safety reports

create extension if not exists "pgcrypto";

-- 1. PROFILES (public-safe info only; phone_whatsapp protected via RLS + RPC)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null check (char_length(trim(full_name)) >= 2),
  student_email text not null unique,
  phone_whatsapp text not null,
  hall_of_residence text default '',
  department text default '',
  verified boolean not null default false,
  created_at timestamptz not null default now()
);

-- Public-safe view (no phone numbers or emails exposed on the feed)
create or replace view public.public_profiles as
select id, full_name, hall_of_residence, department, verified
from public.profiles;

-- 2. RIDES
create table if not exists public.rides (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references public.profiles (id) on delete cascade,
  departure_date date not null,
  departure_time time not null,
  pickup_spot text not null,
  train_target text default '',
  estimated_fare integer not null default 6000 check (estimated_fare >= 0),
  max_riders integer not null default 4 check (max_riders between 2 and 4),
  extra_taken integer not null default 0 check (extra_taken between 0 and 2),
  status text not null default 'open' check (status in ('open', 'full', 'cancelled', 'completed')),
  female_only boolean not null default false,
  has_luggage_space boolean not null default true,
  notes text default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_rides_departure on public.rides (departure_date, departure_time);
create index if not exists idx_rides_status on public.rides (status);

-- 3. RIDE MEMBERS
create table if not exists public.ride_members (
  id uuid primary key default gen_random_uuid(),
  ride_id uuid not null references public.rides (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  joined_at timestamptz not null default now(),
  unique (ride_id, user_id)
);

create index if not exists idx_ride_members_ride on public.ride_members (ride_id);

-- 4. DAY ALERTS (subscribe to be notified when rides are posted for a date)
create table if not exists public.day_alerts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  alert_date date not null,
  pickup_spot text default 'Any',
  created_at timestamptz not null default now(),
  unique (user_id, alert_date)
);

-- 5. NOTIFICATIONS
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  ride_id uuid references public.rides (id) on delete set null,
  type text not null check (type in ('day_match', 'member_joined', 'member_left', 'ride_full', 'ride_cancelled')),
  title text not null,
  body text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_notifications_user on public.notifications (user_id, is_read, created_at desc);

-- 6. SAFETY REPORTS
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles (id) on delete cascade,
  ride_id uuid not null references public.rides (id) on delete cascade,
  reason text not null,
  details text default '',
  created_at timestamptz not null default now()
);

-- ==========================================================
-- ROW LEVEL SECURITY (RLS)
-- ==========================================================
alter table public.profiles enable row level security;
alter table public.rides enable row level security;
alter table public.ride_members enable row level security;
alter table public.day_alerts enable row level security;
alter table public.notifications enable row level security;
alter table public.reports enable row level security;

-- Profiles: users can only read/update their OWN full row (phone_whatsapp stays private).
-- Fellow ride members fetch contacts via the get_ride_contacts() RPC below.
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);

create policy "profiles_insert_own" on public.profiles
  for insert with check (auth.uid() = id);

create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id);

-- Rides: any authenticated UI student can view; creator can insert/update/delete own
create policy "rides_select_auth" on public.rides
  for select using (auth.role() = 'authenticated');

create policy "rides_insert_creator" on public.rides
  for insert with check (auth.uid() = creator_id);

create policy "rides_update_creator" on public.rides
  for update using (auth.uid() = creator_id);

-- Ride members: authenticated users can see membership counts/ids
create policy "ride_members_select_auth" on public.ride_members
  for select using (auth.role() = 'authenticated');

-- Day alerts: private to each user
create policy "day_alerts_manage_own" on public.day_alerts
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Notifications: private to each user
create policy "notifications_select_own" on public.notifications
  for select using (auth.uid() = user_id);

create policy "notifications_update_own" on public.notifications
  for update using (auth.uid() = user_id);

-- Reports: users can insert their own reports
create policy "reports_insert_own" on public.reports
  for insert with check (auth.uid() = reporter_id);

-- ==========================================================
-- ATOMIC FUNCTIONS (Prevent race conditions & protect contacts)
-- ==========================================================

-- Enforce max 4 riders even when 2 students tap Join at the exact same second
create or replace function public.join_ride(p_ride_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_ride public.rides%rowtype;
  v_member_count integer;
  v_total_occupied integer;
begin
  if v_user_id is null then
    raise exception 'Please sign in first.';
  end if;

  select * into v_ride from public.rides where id = p_ride_id for update;
  if not found then
    raise exception 'Ride not found.';
  end if;

  if v_ride.status = 'cancelled' then
    raise exception 'This ride has been cancelled.';
  end if;

  if exists (select 1 from public.ride_members where ride_id = p_ride_id and user_id = v_user_id) then
    return jsonb_build_object('status', 'already_joined');
  end if;

  select count(*) into v_member_count from public.ride_members where ride_id = p_ride_id;
  v_total_occupied := v_member_count + v_ride.extra_taken;

  if v_total_occupied >= v_ride.max_riders then
    raise exception 'Sorry, this ride is already full (4/4).';
  end if;

  insert into public.ride_members (ride_id, user_id) values (p_ride_id, v_user_id);

  v_total_occupied := v_total_occupied + 1;
  if v_total_occupied >= v_ride.max_riders then
    update public.rides set status = 'full' where id = p_ride_id;
  end if;

  -- Notify creator
  if v_ride.creator_id <> v_user_id then
    insert into public.notifications (user_id, ride_id, type, title, body)
    values (
      v_ride.creator_id,
      p_ride_id,
      case when v_total_occupied >= v_ride.max_riders then 'ride_full' else 'member_joined' end,
      case when v_total_occupied >= v_ride.max_riders then 'Your ride is now full (4/4)!' else 'New rider joined your trip' end,
      format('%s/%s seats filled for your %s pickup.', v_total_occupied, v_ride.max_riders, v_ride.pickup_spot)
    );
  end if;

  return jsonb_build_object('status', 'joined', 'seats_taken', v_total_occupied);
end;
$$;

-- Leave a ride and reopen status if a seat opens up
create or replace function public.leave_ride(p_ride_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_ride public.rides%rowtype;
  v_total_occupied integer;
begin
  if v_user_id is null then
    raise exception 'Please sign in first.';
  end if;

  select * into v_ride from public.rides where id = p_ride_id for update;
  if not found then
    raise exception 'Ride not found.';
  end if;

  if v_ride.creator_id = v_user_id then
    raise exception 'Creators should cancel the ride instead of leaving it.';
  end if;

  delete from public.ride_members where ride_id = p_ride_id and user_id = v_user_id;

  select count(*) + v_ride.extra_taken into v_total_occupied
  from public.ride_members where ride_id = p_ride_id;

  if v_ride.status = 'full' and v_total_occupied < v_ride.max_riders then
    update public.rides set status = 'open' where id = p_ride_id;
  end if;

  return jsonb_build_object('status', 'left', 'seats_taken', v_total_occupied);
end;
$$;

-- Privacy-gated contact lookup: ONLY returns phone_whatsapp if caller is in the ride
create or replace function public.get_ride_contacts(p_ride_id uuid)
returns table (
  user_id uuid,
  full_name text,
  hall_of_residence text,
  department text,
  phone_whatsapp text,
  is_creator boolean
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_caller uuid := auth.uid();
  v_is_member boolean;
begin
  if v_caller is null then
    raise exception 'Authentication required.';
  end if;

  select exists (
    select 1 from public.ride_members
    where ride_id = p_ride_id and user_id = v_caller
  ) into v_is_member;

  if not v_is_member then
    raise exception 'Join this ride to unlock WhatsApp contacts.';
  end if;

  return query
  select
    p.id,
    p.full_name,
    p.hall_of_residence,
    p.department,
    p.phone_whatsapp,
    (r.creator_id = p.id) as is_creator
  from public.ride_members rm
  join public.profiles p on p.id = rm.user_id
  join public.rides r on r.id = rm.ride_id
  where rm.ride_id = p_ride_id
  order by (r.creator_id = p.id) desc, rm.joined_at asc;
end;
$$;

-- Automatically add the creator as member #1 & notify day-alert subscribers
create or replace function public.handle_new_ride()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.ride_members (ride_id, user_id)
  values (new.id, new.creator_id)
  on conflict do nothing;

  insert into public.notifications (user_id, ride_id, type, title, body)
  select
    da.user_id,
    new.id,
    'day_match',
    format('New Moniya ride on %s', to_char(new.departure_date, 'Dy, DD Mon')),
    format('Leaving at %s from %s. Tap to view or grab a seat.', to_char(new.departure_time, 'HH12:MI AM'), new.pickup_spot)
  from public.day_alerts da
  where da.alert_date = new.departure_date
    and da.user_id <> new.creator_id
    and (da.pickup_spot = 'Any' or da.pickup_spot = new.pickup_spot);

  return new;
end;
$$;

drop trigger if exists on_ride_created on public.rides;
create trigger on_ride_created
  after insert on public.rides
  for each row execute procedure public.handle_new_ride();
