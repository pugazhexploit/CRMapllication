-- ============================================================================
-- LoanFlow CRM — Supabase Schema v2 (Phone-Based OTP Authentication)
-- ============================================================================
--
-- HOW TO USE THIS FILE:
-- ---------------------
-- 1. Open your Supabase project dashboard at https://supabase.com/dashboard
-- 2. Navigate to "SQL Editor" in the left sidebar
-- 3. Paste this entire file into a new query and click "Run"
-- 4. This schema is idempotent — safe to re-run (all objects are dropped
--    before creation using IF EXISTS)
--
-- AUTHENTICATION SETUP (Phone OTP):
-- ----------------------------------
-- Before running this schema, configure phone auth in your Supabase project:
--
--   1. Go to Authentication → Providers → Phone
--   2. Enable the Phone provider
--   3. Choose an SMS provider (Twilio, MessageBird, Vonage) and enter
--      your credentials, OR use the built-in test mode for development
--   4. For local development / testing:
--      • Enable "Test OTP" mode in Authentication → Providers → Phone
--      • This lets you use test phone numbers without consuming SMS credits
--      • Test OTP numbers can be configured under Authentication → Test Users
--      • The default test OTP code is usually 123456
--
-- CONNECTING YOUR APP:
-- --------------------
-- In your Next.js / React app, set the following environment variables:
--
--   NEXT_PUBLIC_SUPABASE_URL=https://<your-project-ref>.supabase.co
--   NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-anon-key>
--
-- You can find these values in:
--   Project Settings → API → Project URL & Project API keys (anon/public)
--
-- PHONE AUTH FLOW (in your app code):
-- ------------------------------------
--   // Step 1: Send OTP
--   const { error } = await supabase.auth.signInWithOtp({
--     phone: '+919876543210',
--   });
--
--   // Step 2: Verify OTP
--   const { data, error } = await supabase.auth.verifyOtp({
--     phone: '+919876543210',
--     token: '123456',
--     type: 'sms',
--   });
--
-- ============================================================================


-- ############################################################################
-- SECTION 0: EXTENSIONS
-- ############################################################################

create extension if not exists "pgcrypto";


-- ############################################################################
-- SECTION 1: CLEANUP — DROP EVERYTHING IN REVERSE DEPENDENCY ORDER
-- ############################################################################
-- We drop in the correct order to avoid foreign-key and dependency conflicts.
-- Policies → Triggers → Indexes → Tables → Functions → Types

-- ─── 1a. Drop RLS Policies ─────────────────────────────────────────────────

do $$
begin
  -- activity_logs policies
  if exists (select 1 from pg_policies where tablename = 'activity_logs' and policyname = 'Admins insert activity') then
    drop policy "Admins insert activity" on public.activity_logs;
  end if;
  if exists (select 1 from pg_policies where tablename = 'activity_logs' and policyname = 'Agency users read activity') then
    drop policy "Agency users read activity" on public.activity_logs;
  end if;

  -- follow_ups policies
  if exists (select 1 from pg_policies where tablename = 'follow_ups' and policyname = 'Followups follow lead access') then
    drop policy "Followups follow lead access" on public.follow_ups;
  end if;

  -- customer_documents policies
  if exists (select 1 from pg_policies where tablename = 'customer_documents' and policyname = 'Documents follow lead access') then
    drop policy "Documents follow lead access" on public.customer_documents;
  end if;

  -- leads policies
  if exists (select 1 from pg_policies where tablename = 'leads' and policyname = 'Agents manage assigned leads') then
    drop policy "Agents manage assigned leads" on public.leads;
  end if;
  if exists (select 1 from pg_policies where tablename = 'leads' and policyname = 'Admins manage agency leads') then
    drop policy "Admins manage agency leads" on public.leads;
  end if;

  -- agents policies
  if exists (select 1 from pg_policies where tablename = 'agents' and policyname = 'Agents read agency agents') then
    drop policy "Agents read agency agents" on public.agents;
  end if;
  if exists (select 1 from pg_policies where tablename = 'agents' and policyname = 'Admins manage agents') then
    drop policy "Admins manage agents" on public.agents;
  end if;

  -- agencies policies
  if exists (select 1 from pg_policies where tablename = 'agencies' and policyname = 'Users can read own agency') then
    drop policy "Users can read own agency" on public.agencies;
  end if;

  -- profiles policies
  if exists (select 1 from pg_policies where tablename = 'profiles' and policyname = 'Admins manage agency profiles') then
    drop policy "Admins manage agency profiles" on public.profiles;
  end if;
  if exists (select 1 from pg_policies where tablename = 'profiles' and policyname = 'Profiles can read agency profiles') then
    drop policy "Profiles can read agency profiles" on public.profiles;
  end if;
end $$;


-- ─── 1b. Drop Triggers ─────────────────────────────────────────────────────

drop trigger if exists leads_set_updated_at on public.leads;


-- ─── 1c. Drop Functions ────────────────────────────────────────────────────

drop function if exists public.can_access_lead(uuid);
drop function if exists public.current_agency_id();
drop function if exists public.current_profile();
drop function if exists public.set_updated_at();


-- ─── 1d. Drop Tables (reverse dependency order) ────────────────────────────
-- activity_logs → follow_ups → customer_documents → leads → agents → profiles → agencies

drop table if exists public.activity_logs cascade;
drop table if exists public.follow_ups cascade;
drop table if exists public.customer_documents cascade;
drop table if exists public.leads cascade;
drop table if exists public.agents cascade;
drop table if exists public.profiles cascade;
drop table if exists public.agencies cascade;


-- ─── 1e. Drop Custom Types ─────────────────────────────────────────────────

drop type if exists public.priority_level;
drop type if exists public.lead_status;
drop type if exists public.user_role;


-- ############################################################################
-- SECTION 2: CUSTOM ENUM TYPES
-- ############################################################################

-- Defines the two roles in the system: admin (agency owner/manager) and agent
create type public.user_role as enum ('admin', 'agent');

-- Lead lifecycle stages from initial contact through to loan disbursement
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

-- Priority levels for lead management and task scheduling
create type public.priority_level as enum ('High', 'Medium', 'Low');


-- ############################################################################
-- SECTION 3: TABLES
-- ############################################################################

-- ─── 3a. Agencies ───────────────────────────────────────────────────────────
-- Top-level organizational unit. Each agency operates independently.
create table public.agencies (
  id            uuid        primary key default gen_random_uuid(),
  agency_code   text        unique not null,
  name          text        not null,
  primary_branch text,
  support_email text,
  created_at    timestamptz not null default now()
);

comment on table public.agencies is 'Top-level tenant. Every user and lead belongs to exactly one agency.';


-- ─── 3b. Profiles ──────────────────────────────────────────────────────────
-- One-to-one with auth.users. Phone is the primary identifier for OTP login.
create table public.profiles (
  id          uuid            primary key references auth.users(id) on delete cascade,
  agency_id   uuid            references public.agencies(id) on delete cascade,
  full_name   text            not null,
  phone       text            not null,           -- PRIMARY identifier (used for OTP login)
  email       text,                                -- Optional, nullable (secondary contact info)
  role        public.user_role not null default 'agent',
  active      boolean         not null default true,
  created_at  timestamptz     not null default now()
);

-- Phone must be unique across the entire system to prevent duplicate accounts
alter table public.profiles add constraint profiles_phone_unique unique (phone);

comment on table  public.profiles is 'User profile linked 1-to-1 with auth.users. Phone is the primary login identifier.';
comment on column public.profiles.phone is 'Phone number in E.164 format (e.g. +919876543210). Used for OTP authentication.';
comment on column public.profiles.email is 'Optional email address. Not used for authentication in this version.';


-- ─── 3c. Agents ─────────────────────────────────────────────────────────────
-- Represents an agent working within an agency. Linked to a profile for login.
create table public.agents (
  id                uuid          primary key default gen_random_uuid(),
  agency_id         uuid          not null references public.agencies(id) on delete cascade,
  profile_id        uuid          references public.profiles(id) on delete set null,
  agent_code        text          unique not null,
  full_name         text          not null,
  performance_score integer       not null default 0 check (performance_score between 0 and 100),
  conversion_rate   numeric(5,2)  not null default 0,
  monthly_commission numeric(12,2) not null default 0,
  active            boolean       not null default true,
  created_at        timestamptz   not null default now()
);

comment on table public.agents is 'Sales/field agents who handle leads. Each agent is linked to a user profile.';


-- ─── 3d. Leads ──────────────────────────────────────────────────────────────
-- Core CRM entity: a potential loan customer being tracked through the pipeline.
create table public.leads (
  id                uuid              primary key default gen_random_uuid(),
  agency_id         uuid              not null references public.agencies(id) on delete cascade,
  lead_code         text              unique not null,
  customer_name     text              not null,
  mobile            text              not null,
  email             text,
  address           text,
  loan_type         text              not null,
  loan_amount       numeric(14,2)     not null default 0,
  monthly_income    numeric(14,2)     not null default 0,
  employment_type   text,
  status            public.lead_status    not null default 'New',
  priority          public.priority_level not null default 'Medium',
  due_date          date,
  assigned_agent_id uuid              references public.agents(id) on delete set null,
  remarks           text,
  created_by        uuid              references public.profiles(id) on delete set null,
  created_at        timestamptz       not null default now(),
  updated_at        timestamptz       not null default now()
);

comment on table public.leads is 'Loan application leads tracked through the sales pipeline.';


-- ─── 3e. Customer Documents ────────────────────────────────────────────────
-- Files uploaded for KYC/loan processing, linked to a specific lead.
create table public.customer_documents (
  id            uuid        primary key default gen_random_uuid(),
  lead_id       uuid        not null references public.leads(id) on delete cascade,
  document_type text        not null,
  file_url      text,
  verified      boolean     not null default false,
  uploaded_at   timestamptz not null default now()
);

comment on table public.customer_documents is 'Documents (Aadhaar, PAN, salary slips, etc.) uploaded for a lead.';


-- ─── 3f. Follow-Ups ────────────────────────────────────────────────────────
-- Scheduled interactions with leads, assigned to agents.
create table public.follow_ups (
  id            uuid        primary key default gen_random_uuid(),
  lead_id       uuid        not null references public.leads(id) on delete cascade,
  agent_id      uuid        references public.agents(id) on delete set null,
  note          text        not null,
  follow_up_at  timestamptz,
  completed     boolean     not null default false,
  created_at    timestamptz not null default now()
);

comment on table public.follow_ups is 'Scheduled follow-up tasks for agents on specific leads.';


-- ─── 3g. Activity Logs ─────────────────────────────────────────────────────
-- Immutable audit trail of all significant actions within an agency.
create table public.activity_logs (
  id          uuid        primary key default gen_random_uuid(),
  agency_id   uuid        not null references public.agencies(id) on delete cascade,
  actor_id    uuid        references public.profiles(id) on delete set null,
  lead_id     uuid        references public.leads(id) on delete cascade,
  action      text        not null,
  metadata    jsonb       not null default '{}'::jsonb,
  created_at  timestamptz not null default now()
);

comment on table public.activity_logs is 'Audit log of all user actions within an agency.';


-- ############################################################################
-- SECTION 4: FUNCTIONS
-- ############################################################################

-- ─── 4a. set_updated_at() — Auto-touch updated_at on row modification ──────
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

comment on function public.set_updated_at() is 'Trigger function: automatically sets updated_at to now() before each UPDATE.';


-- ─── 4b. current_profile() — Returns the full profile row for the caller ───
create or replace function public.current_profile()
returns public.profiles
language sql
stable
security definer
set search_path = public
as $$
  select * from public.profiles where id = auth.uid()
$$;

comment on function public.current_profile() is 'Returns the complete profile row for the currently authenticated user.';


-- ─── 4c. current_agency_id() — Returns the agency UUID for the caller ──────
create or replace function public.current_agency_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select agency_id from public.profiles where id = auth.uid()
$$;

comment on function public.current_agency_id() is 'Returns the agency_id of the currently authenticated user.';


-- ─── 4d. can_access_lead() — Authorization check for lead access ───────────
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

comment on function public.can_access_lead(uuid) is 'Returns TRUE if the current user can access the specified lead (admin or assigned agent).';


-- ############################################################################
-- SECTION 5: TRIGGERS
-- ############################################################################

-- Auto-update the updated_at timestamp whenever a lead row is modified
create trigger leads_set_updated_at
before update on public.leads
for each row execute function public.set_updated_at();


-- ############################################################################
-- SECTION 6: INDEXES
-- ############################################################################

-- Composite index for filtering leads by agency and status (dashboard queries)
create index leads_agency_status_idx on public.leads (agency_id, status);

-- Index for looking up leads by assigned agent
create index leads_agent_idx on public.leads (assigned_agent_id);

-- Index for fetching documents belonging to a lead
create index documents_lead_idx on public.customer_documents (lead_id);

-- Index for fetching follow-ups belonging to a lead
create index followups_lead_idx on public.follow_ups (lead_id);

-- Index for activity log queries (most recent first within an agency)
create index activity_agency_idx on public.activity_logs (agency_id, created_at desc);

-- Index on profiles.phone for fast OTP-based lookups
create index profiles_phone_idx on public.profiles (phone);


-- ############################################################################
-- SECTION 7: ROW LEVEL SECURITY (RLS)
-- ############################################################################

-- ─── 7a. Enable RLS on all tables ──────────────────────────────────────────

alter table public.agencies            enable row level security;
alter table public.profiles            enable row level security;
alter table public.agents              enable row level security;
alter table public.leads               enable row level security;
alter table public.customer_documents  enable row level security;
alter table public.follow_ups          enable row level security;
alter table public.activity_logs       enable row level security;


-- ─── 7b. Profiles Policies ─────────────────────────────────────────────────

-- Any authenticated user can read profiles within their own agency
create policy "Profiles can read agency profiles"
on public.profiles for select
using (agency_id = public.current_agency_id());

-- Admins have full CRUD on profiles within their own agency
create policy "Admins manage agency profiles"
on public.profiles for all
using (
  (public.current_profile()).role = 'admin'
  and agency_id = public.current_agency_id()
)
with check (
  (public.current_profile()).role = 'admin'
  and agency_id = public.current_agency_id()
);


-- ─── 7c. Agencies Policies ─────────────────────────────────────────────────

-- Users can only see the agency they belong to
create policy "Users can read own agency"
on public.agencies for select
using (id = public.current_agency_id());


-- ─── 7d. Agents Policies ───────────────────────────────────────────────────

-- Admins can manage (CRUD) all agents within their agency
create policy "Admins manage agents"
on public.agents for all
using (
  (public.current_profile()).role = 'admin'
  and agency_id = public.current_agency_id()
)
with check (
  (public.current_profile()).role = 'admin'
  and agency_id = public.current_agency_id()
);

-- All users within the agency can view the list of agents
create policy "Agents read agency agents"
on public.agents for select
using (agency_id = public.current_agency_id());


-- ─── 7e. Leads Policies ────────────────────────────────────────────────────

-- Admins have full access to all leads in their agency
create policy "Admins manage agency leads"
on public.leads for all
using (
  (public.current_profile()).role = 'admin'
  and agency_id = public.current_agency_id()
)
with check (
  (public.current_profile()).role = 'admin'
  and agency_id = public.current_agency_id()
);

-- Agents can only manage leads that are assigned to them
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


-- ─── 7f. Customer Documents Policies ───────────────────────────────────────

-- Access to documents follows the same rules as the parent lead
create policy "Documents follow lead access"
on public.customer_documents for all
using  (public.can_access_lead(lead_id))
with check (public.can_access_lead(lead_id));


-- ─── 7g. Follow-Ups Policies ───────────────────────────────────────────────

-- Access to follow-ups follows the same rules as the parent lead
create policy "Followups follow lead access"
on public.follow_ups for all
using  (public.can_access_lead(lead_id))
with check (public.can_access_lead(lead_id));


-- ─── 7h. Activity Logs Policies ────────────────────────────────────────────

-- All users in the agency can view the audit trail
create policy "Agency users read activity"
on public.activity_logs for select
using (agency_id = public.current_agency_id());

-- Any authenticated user in the agency can write activity entries
create policy "Admins insert activity"
on public.activity_logs for insert
with check (agency_id = public.current_agency_id());


-- ############################################################################
-- SECTION 8: SEED DATA
-- ############################################################################
-- This section creates initial test data for development and testing.

-- ─── 8a. Test Agency ────────────────────────────────────────────────────────

insert into public.agencies (id, agency_code, name, primary_branch, support_email)
values (
  'a0000000-0000-0000-0000-000000000001',   -- Fixed UUID for easy reference
  'LF-001',
  'LoanFlow Financial Services',
  'Mumbai - Head Office',
  'support@loanflow.in'
)
on conflict (agency_code) do nothing;  -- Safe to re-run


-- ─── 8b. Test User Profiles ────────────────────────────────────────────────
--
-- ╔══════════════════════════════════════════════════════════════════════════╗
-- ║  IMPORTANT: Creating test users with PHONE AUTH                        ║
-- ║                                                                        ║
-- ║  You CANNOT directly insert into auth.users from the SQL Editor when   ║
-- ║  using phone-based authentication. Instead, follow these steps:        ║
-- ║                                                                        ║
-- ║  OPTION A — Via Supabase Dashboard (Recommended for testing):          ║
-- ║  1. Go to Authentication → Users → "Add User"                         ║
-- ║  2. Select "Phone" and enter a test phone number (e.g. +919999900001) ║
-- ║  3. Note the generated user UUID from the dashboard                   ║
-- ║  4. Replace the placeholder UUIDs below with the real ones            ║
-- ║  5. Run the INSERT statements for profiles                            ║
-- ║                                                                        ║
-- ║  OPTION B — Via your App (Production flow):                           ║
-- ║  1. Call supabase.auth.signInWithOtp({ phone: '+919999900001' })       ║
-- ║  2. Verify the OTP (use test mode code: 123456)                       ║
-- ║  3. After successful verification, the auth.users entry is created    ║
-- ║  4. Use a handle_new_user() trigger or your app code to create the    ║
-- ║     corresponding profile row                                         ║
-- ║                                                                        ║
-- ║  OPTION C — Using supabase.auth.admin (Server-side only):             ║
-- ║  const { data } = await supabase.auth.admin.createUser({              ║
-- ║    phone: '+919999900001',                                            ║
-- ║    phone_confirm: true,                                               ║
-- ║    user_metadata: { full_name: 'Admin User' }                         ║
-- ║  });                                                                   ║
-- ╚══════════════════════════════════════════════════════════════════════════╝
--
-- After creating users via one of the methods above, replace the placeholder
-- UUIDs below and uncomment the INSERT statements:

-- ADMIN USER (replace 'REPLACE-WITH-ADMIN-AUTH-UUID' with the real UUID)
/*
insert into public.profiles (id, agency_id, full_name, phone, email, role)
values (
  'REPLACE-WITH-ADMIN-AUTH-UUID',              -- ← UUID from auth.users
  'a0000000-0000-0000-0000-000000000001',      -- ← test agency ID
  'Rajesh Kumar',                              -- Full name
  '+919999900001',                             -- Phone (must match auth.users phone)
  'rajesh@loanflow.in',                        -- Optional email
  'admin'                                      -- Role
)
on conflict (id) do nothing;
*/

-- AGENT USER 1 (replace 'REPLACE-WITH-AGENT1-AUTH-UUID' with the real UUID)
/*
insert into public.profiles (id, agency_id, full_name, phone, email, role)
values (
  'REPLACE-WITH-AGENT1-AUTH-UUID',             -- ← UUID from auth.users
  'a0000000-0000-0000-0000-000000000001',      -- ← test agency ID
  'Priya Sharma',                              -- Full name
  '+919999900002',                             -- Phone (must match auth.users phone)
  'priya@loanflow.in',                         -- Optional email
  'agent'                                      -- Role
)
on conflict (id) do nothing;
*/

-- AGENT USER 2 (replace 'REPLACE-WITH-AGENT2-AUTH-UUID' with the real UUID)
/*
insert into public.profiles (id, agency_id, full_name, phone, email, role)
values (
  'REPLACE-WITH-AGENT2-AUTH-UUID',             -- ← UUID from auth.users
  'a0000000-0000-0000-0000-000000000001',      -- ← test agency ID
  'Amit Patel',                                -- Full name
  '+919999900003',                             -- Phone (must match auth.users phone)
  NULL,                                        -- No email (it's optional now)
  'agent'                                      -- Role
)
on conflict (id) do nothing;
*/


-- ─── 8c. Test Agents (uncomment after profiles are created) ─────────────────
/*
insert into public.agents (id, agency_id, profile_id, agent_code, full_name)
values
  (
    'b0000000-0000-0000-0000-000000000001',
    'a0000000-0000-0000-0000-000000000001',
    'REPLACE-WITH-AGENT1-AUTH-UUID',           -- ← must match profiles.id
    'LF-AGT-001',
    'Priya Sharma'
  ),
  (
    'b0000000-0000-0000-0000-000000000002',
    'a0000000-0000-0000-0000-000000000001',
    'REPLACE-WITH-AGENT2-AUTH-UUID',           -- ← must match profiles.id
    'LF-AGT-002',
    'Amit Patel'
  )
on conflict (agent_code) do nothing;
*/


-- ─── 8d. Sample Leads (uncomment after agents are created) ──────────────────
/*
insert into public.leads (agency_id, lead_code, customer_name, mobile, loan_type, loan_amount, monthly_income, employment_type, status, priority, assigned_agent_id, created_by)
values
  (
    'a0000000-0000-0000-0000-000000000001',
    'LF-LEAD-001',
    'Vikram Singh',
    '+919876500001',
    'Home Loan',
    5000000.00,
    120000.00,
    'Salaried',
    'New',
    'High',
    'b0000000-0000-0000-0000-000000000001',    -- assigned to Priya
    'REPLACE-WITH-ADMIN-AUTH-UUID'              -- created by admin
  ),
  (
    'a0000000-0000-0000-0000-000000000001',
    'LF-LEAD-002',
    'Neha Gupta',
    '+919876500002',
    'Personal Loan',
    300000.00,
    55000.00,
    'Self-Employed',
    'Contacted',
    'Medium',
    'b0000000-0000-0000-0000-000000000002',    -- assigned to Amit
    'REPLACE-WITH-ADMIN-AUTH-UUID'              -- created by admin
  )
on conflict (lead_code) do nothing;
*/


-- ############################################################################
-- SECTION 9: Auto-create profile on new user signup
-- ############################################################################
-- This trigger automatically creates a profile row when a new user signs up
-- via phone OTP. This allows seamless testing without manual profile seeding.
-- NOTE: The user's phone number from auth.users is copied into profiles.phone.
-- It automatically assigns users to the default agency and configures roles:
--   • +919999900001 -> Role: 'admin'
--   • Any other phone -> Role: 'agent' (and auto-creates an agents table row)

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  default_agency_id uuid;
  role_value public.user_role;
begin
  -- Get the first agency if exists, or use the test agency ID
  select id into default_agency_id from public.agencies limit 1;
  if default_agency_id is null then
    default_agency_id := 'a0000000-0000-0000-0000-000000000001';
  end if;

  -- Assign 'admin' role to +919999900001, 'agent' to others
  if new.phone = '+919999900001' then
    role_value := 'admin'::public.user_role;
  else
    role_value := 'agent'::public.user_role;
  end if;

  insert into public.profiles (id, agency_id, full_name, phone, email, role, active)
  values (
    new.id,
    default_agency_id,
    coalesce(new.raw_user_meta_data->>'full_name', 'Test User'),
    new.phone,
    new.email,
    role_value,
    true
  )
  on conflict (id) do update
  set phone = excluded.phone,
      email = excluded.email;

  -- If they are an agent, also auto-create an agent record so they show up in agents list
  if role_value = 'agent'::public.user_role then
    insert into public.agents (agency_id, profile_id, agent_code, full_name, active)
    values (
      default_agency_id,
      new.id,
      'LF-AGT-' || upper(substring(new.id::text from 1 for 4)),
      coalesce(new.raw_user_meta_data->>'full_name', 'Test Agent'),
      true
    )
    on conflict (agent_code) do nothing;
  end if;

  return new;
end;
$$;

-- Drop trigger if exists first to avoid duplicate trigger error
drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();


-- ============================================================================
-- SCHEMA SETUP COMPLETE ✓
-- ============================================================================
-- Next steps:
--   1. Enable Phone Auth in Authentication → Providers → Phone
--   2. Create test users via the Dashboard or your app
--   3. Replace placeholder UUIDs in Section 8 and re-run the seed data
--   4. Connect your app with NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY
--   5. Start building! 🚀
-- ============================================================================
