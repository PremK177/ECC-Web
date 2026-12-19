create schema club;
create role ecc_api login;
grant usage on schema club to ecc_api;

create table club.membership_applications (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  study_year text not null,
  interests text,
  recruitment_cycle text not null,
  status text not null default 'pending' check (status in ('pending','accepted','rejected','withdrawn')),
  created_at timestamptz not null default now(),
  submission_key uuid unique not null
);
create unique index application_cycle on club.membership_applications (recruitment_cycle, lower(trim(email)));

create table club.events (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null,
  description text not null,
  venue text not null,
  starts_at timestamptz not null,
  ends_at timestamptz not null check (ends_at > starts_at),
  registration_deadline timestamptz not null check (registration_deadline <= ends_at),
  registration_type text not null default 'individual' check (registration_type in ('individual','team','mixed')),
  capacity_unit text not null default 'participants' check (capacity_unit in ('participants','teams')),
  capacity integer check (capacity > 0),
  min_team_size integer not null default 2 check (min_team_size >= 2),
  max_team_size integer not null default 4 check (max_team_size between min_team_size and 50),
  status text not null default 'draft' check (status in ('draft','published','cancelled'))
);

create table club.registrations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references club.events,
  submission_key uuid not null unique,
  team_name text,
  status text not null default 'confirmed' check (status in ('confirmed','cancelled')),
  created_at timestamptz not null default now(),
  unique(id,event_id,status)
);
create table club.participants (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null,
  registration_id uuid not null,
  status text not null default 'confirmed',
  full_name text not null,
  email text not null,
  is_captain boolean not null,
  foreign key (registration_id,event_id,status) references club.registrations(id,event_id,status) on update cascade on delete cascade
);
create unique index active_participant on club.participants(event_id,lower(trim(email))) where status='confirmed';
create unique index captain on club.participants(registration_id) where is_captain;
create index participant_registration on club.participants(registration_id);

create view club.event_counts with (security_invoker=true) as
select event_id, count(*) as participants, count(distinct registration_id) as teams
from club.participants where status='confirmed' group by event_id;

create view club.event_availability with (security_invoker=true) as
select slug,title,description,venue,starts_at,ends_at,registration_deadline,
  registration_type,capacity_unit,min_team_size,max_team_size,remaining,ends_at <= now() as past,
  case when status='cancelled' then 'cancelled'
       when registration_deadline <= now() then 'closed'
       when remaining < case when registration_type='team' and capacity_unit='participants' then min_team_size else 1 end then 'full'
       else 'open' end as state
from (
  select e.*, (capacity - coalesce(case when capacity_unit='participants' then c.participants else c.teams end,0))::integer as remaining
  from club.events e left join club.event_counts c on c.event_id=e.id
  where status <> 'draft'
) summary;

create function club.register(event_slug text, request_key uuid, team text, roster jsonb)
returns void language plpgsql set search_path = pg_catalog, club as $$
declare
  target club.events;
  places integer;
  size integer := jsonb_array_length(roster);
  registration uuid := gen_random_uuid();
begin
  select * into target from club.events where slug=event_slug for update;
  if not found then raise exception 'Unknown event'; end if;
  if exists (select 1 from club.registrations where submission_key=request_key
    and event_id=target.id and status='confirmed') then return; end if;

  select remaining into places from club.event_availability where slug=event_slug;
  if target.status <> 'published' or target.registration_deadline <= clock_timestamp()
    or size is null or size < 1
    or (team is null and (size <> 1 or target.registration_type='team'))
    or (team is not null and (trim(team)='' or target.registration_type='individual'
      or size not between target.min_team_size and target.max_team_size))
    or places < (case when target.capacity_unit='teams' then 1 else size end)
  then raise exception 'Registration unavailable'; end if;

  insert into club.registrations(id,event_id,submission_key,team_name)
    values(registration,target.id,request_key,team);
  insert into club.participants(event_id,registration_id,full_name,email,is_captain)
    select target.id,registration,member->>'fullName',lower(trim(member->>'email')),position=1
    from jsonb_array_elements(roster) with ordinality as entries(member,position);
end $$;

create table club.rate_limits (
  fingerprint bytea primary key,
  minute timestamptz not null,
  hits integer not null
);
create function club.allow_request(address text) returns boolean
language plpgsql set search_path = pg_catalog, club as $$
declare
  attempts integer;
begin
  delete from club.rate_limits where minute < now() - interval '2 minutes';
  insert into club.rate_limits as r values
    (sha256(convert_to(address,'UTF8')),date_trunc('minute',now()),1)
    on conflict(fingerprint) do update set minute=excluded.minute,
      hits=case when r.minute=excluded.minute then r.hits+1 else 1 end
    returning hits into attempts;
  return attempts <= 30;
end $$;

revoke all on all functions in schema club from public;
grant execute on all functions in schema club to ecc_api;
grant insert on club.membership_applications to ecc_api;
grant select on club.events,club.event_counts,club.event_availability to ecc_api;
grant update(id) on club.events to ecc_api;
grant select,insert on club.registrations,club.participants to ecc_api;
grant select,insert,update,delete on club.rate_limits to ecc_api;

alter table club.membership_applications enable row level security;
create policy apply on club.membership_applications for insert to ecc_api with check (status='pending');
alter table club.events enable row level security;
create policy published on club.events for select to ecc_api using (status <> 'draft');
create policy lock_event on club.events for update to ecc_api using (status='published') with check(false);
alter table club.registrations enable row level security;
create policy register on club.registrations to ecc_api using(true);
alter table club.participants enable row level security;
create policy roster on club.participants to ecc_api using(true);
alter table club.rate_limits enable row level security;
create policy throttle on club.rate_limits to ecc_api using(true);
