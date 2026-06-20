-- LoanFlow CRM Supabase schema
-- Run this in the Supabase SQL editor, then connect the app with your project URL and anon key.

create extension if not exists "pgcrypto";

create type public.user_role as enum ('admin', 'agent');
create type public.lead_status as enum (
  'New',
  'Contacted',
  'Documents Pending',
  'Verification',
  'Processing',
  'Approved',
  'Rejected',
  'Disbursed'
);
create type public.priority_level as enum ('High', 'Medium', 'Low');

create table public.agencies (
  id uuid primary key default gen_random_uuid(),
  agency_code text unique not null,
  name text not null,
  primary_branch text,
  support_email text,
  created_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  agency_id uuid references public.agencies(id) on delete cascade,
  full_name text not null,
  email text not null,
  role public.user_role not null default 'agent',
  phone text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.agents (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid not null references public.agencies(id) on delete cascade,
  profile_id uuid references public.profiles(id) on delete set null,
  agent_code text unique not null,
  full_name text not null,
  performance_score integer not null default 0 check (performance_score between 0 and 100),
  conversion_rate numeric(5,2) not null default 0,
  monthly_commission numeric(12,2) not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.leads (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid not null references public.agencies(id) on delete cascade,
  lead_code text unique not null,
  customer_name text not null,
  mobile text not null,
  email text,
  address text,
  loan_type text not null,
  loan_amount numeric(14,2) not null default 0,
  monthly_income numeric(14,2) not null default 0,
  employment_type text,
  status public.lead_status not null default 'New',
  priority public.priority_level not null default 'Medium',
  due_date date,
  assigned_agent_id uuid references public.agents(id) on delete set null,
  remarks text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.customer_documents (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads(id) on delete cascade,
  document_type text not null,
  file_url text,
  verified boolean not null default false,
  uploaded_at timestamptz not null default now()
);

create table public.follow_ups (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads(id) on delete cascade,
  agent_id uuid references public.agents(id) on delete set null,
  note text not null,
  follow_up_at timestamptz,
  completed boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid not null references public.agencies(id) on delete cascade,
  actor_id uuid references public.profiles(id) on delete set null,
  lead_id uuid references public.leads(id) on delete cascade,
  action text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger leads_set_updated_at
before update on public.leads
for each row execute function public.set_updated_at();

create index leads_agency_status_idx on public.leads (agency_id, status);
create index leads_agent_idx on public.leads (assigned_agent_id);
create index documents_lead_idx on public.customer_documents (lead_id);
create index followups_lead_idx on public.follow_ups (lead_id);
create index activity_agency_idx on public.activity_logs (agency_id, created_at desc);

alter table public.agencies enable row level security;
alter table public.profiles enable row level security;
alter table public.agents enable row level security;
alter table public.leads enable row level security;
alter table public.customer_documents enable row level security;
alter table public.follow_ups enable row level security;
alter table public.activity_logs enable row level security;

create or replace function public.current_profile()
returns public.profiles
language sql
stable
security definer
set search_path = public
as $$
  select * from public.profiles where id = auth.uid()
$$;

create or replace function public.current_agency_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select agency_id from public.profiles where id = auth.uid()
$$;

create or replace function public.can_access_lead(target_lead_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.leads
    left join public.agents on agents.id = leads.assigned_agent_id
    where leads.id = target_lead_id
    and leads.agency_id = public.current_agency_id()
    and (
      (public.current_profile()).role = 'admin'
      or agents.profile_id = auth.uid()
    )
  )
$$;

create policy "Profiles can read agency profiles"
on public.profiles for select
using (agency_id = public.current_agency_id());

create policy "Admins manage agency profiles"
on public.profiles for all
using ((public.current_profile()).role = 'admin' and agency_id = public.current_agency_id())
with check ((public.current_profile()).role = 'admin' and agency_id = public.current_agency_id());

create policy "Users can read own agency"
on public.agencies for select
using (id = public.current_agency_id());

create policy "Admins manage agents"
on public.agents for all
using ((public.current_profile()).role = 'admin' and agency_id = public.current_agency_id())
with check ((public.current_profile()).role = 'admin' and agency_id = public.current_agency_id());

create policy "Agents read agency agents"
on public.agents for select
using (agency_id = public.current_agency_id());

create policy "Admins manage agency leads"
on public.leads for all
using ((public.current_profile()).role = 'admin' and agency_id = public.current_agency_id())
with check ((public.current_profile()).role = 'admin' and agency_id = public.current_agency_id());

create policy "Agents manage assigned leads"
on public.leads for all
using (
  agency_id = public.current_agency_id()
  and assigned_agent_id in (select id from public.agents where profile_id = auth.uid())
)
with check (
  agency_id = public.current_agency_id()
  and assigned_agent_id in (select id from public.agents where profile_id = auth.uid())
);

create policy "Documents follow lead access"
on public.customer_documents for all
using (public.can_access_lead(lead_id))
with check (public.can_access_lead(lead_id));

create policy "Followups follow lead access"
on public.follow_ups for all
using (public.can_access_lead(lead_id))
with check (public.can_access_lead(lead_id));

create policy "Agency users read activity"
on public.activity_logs for select
using (agency_id = public.current_agency_id());

create policy "Admins insert activity"
on public.activity_logs for insert
with check (agency_id = public.current_agency_id());
