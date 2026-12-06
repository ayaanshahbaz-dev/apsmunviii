-- ============================================================================
-- APS MUN VIII — Digital Internal Management System (Production Schema)
-- Run this in the Supabase SQL Editor (Project -> SQL Editor -> New Query)
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. Timezone Helper: Asia/Karachi (PKT)
-- ----------------------------------------------------------------------------
create or replace function public.pkt_today()
returns date
language sql
stable
as $$
  select (now() AT TIME ZONE 'Asia/Karachi')::date;
$$;

-- ----------------------------------------------------------------------------
-- 2. Core Tables
-- ----------------------------------------------------------------------------

-- User profiles linked 1:1 with auth.users
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  display_name text not null,
  role text not null check (role in ('dgi', 'president', 'vp', 'hr', 'finance', 'director')),
  department text null check (
    department is null or department in (
      'Executive Council',
      'Media & IT',
      'Marketing & Socials',
      'HR & Outreach',
      'Finance & Registrations',
      'Logistics & Security',
      'Admin & Operations'
    )
  ),
  created_at timestamptz not null default now()
);

-- Roster members across all 6 units (Executive Council + 5 Departments)
create table if not exists public.members (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  role_title text not null,
  department text not null check (
    department in (
      'Executive Council',
      'Media & IT',
      'Marketing & Socials',
      'HR & Outreach',
      'Finance & Registrations',
      'Logistics & Security',
      'Admin & Operations'
    )
  ),
  phone text not null default '',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_members_department_active
  on public.members (department, is_active);

-- Daily Departmental Progress Reports (5 Departments)
create table if not exists public.daily_reports (
  id uuid primary key default gen_random_uuid(),
  department text not null check (
    department in (
      'Media & IT',
      'Marketing & Socials',
      'HR & Outreach',
      'Finance & Registrations',
      'Logistics & Security',
      'Admin & Operations'
    )
  ),
  report_date date not null default public.pkt_today(),
  summary text not null,
  blockers text null,
  submitted_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now(),
  constraint uq_daily_reports_dept_date unique (department, report_date)
);

create index if not exists idx_daily_reports_date
  on public.daily_reports (report_date desc);

-- Daily Attendance Records
create table if not exists public.attendance_records (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.members(id) on delete cascade,
  department text not null check (
    department in (
      'Executive Council',
      'Media & IT',
      'Marketing & Socials',
      'HR & Outreach',
      'Finance & Registrations',
      'Logistics & Security',
      'Admin & Operations'
    )
  ),
  attendance_date date not null default public.pkt_today(),
  status text not null check (status in ('Present', 'Absent', 'Late')),
  marked_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now(),
  constraint uq_attendance_member_date unique (member_id, attendance_date)
);

create index if not exists idx_attendance_date_dept
  on public.attendance_records (attendance_date desc, department);

-- Student Registrations (Public submissions + Finance verification)
create table if not exists public.registrations (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  student_id text not null,
  institution text not null default 'APS NMC',
  student_class text not null,
  contact_number text not null,
  registration_date date not null default public.pkt_today(),
  status text not null default 'Pending' check (status in ('Pending', 'Approved', 'Rejected')),
  payment_status text not null default 'Unpaid' check (payment_status in ('Unpaid', 'Paid')),
  receipt_number text null,
  paid_at timestamptz null,
  registration_number text null unique,
  card_storage_path text not null,
  card_file_name text not null,
  reviewed_by text null,
  reviewed_at timestamptz null,
  review_note text null,
  created_at timestamptz not null default now()
);

create unique index if not exists uq_registrations_student_id_lower
  on public.registrations (lower(trim(student_id)));

create index if not exists idx_registrations_status
  on public.registrations (status, created_at desc);

-- Duplicate registration attempts log
create table if not exists public.duplicate_attempts (
  id uuid primary key default gen_random_uuid(),
  student_name text not null,
  student_id text not null,
  institution text not null default 'APS NMC',
  attempted_at timestamptz not null default now()
);

-- HR Outreach Tracker
create table if not exists public.outreach_records (
  id uuid primary key default gen_random_uuid(),
  institution_name text not null,
  contact_person text not null,
  contact_info text not null default '',
  date_contacted date null,
  status text not null default 'Not Contacted' check (
    status in ('Not Contacted', 'Contacted', 'Interested', 'Confirmed', 'Declined')
  ),
  notes text not null default '',
  created_at timestamptz not null default now()
);

-- HR Issued Resources
create table if not exists public.issued_items (
  id uuid primary key default gen_random_uuid(),
  item_name text not null,
  category text not null,
  quantity integer not null default 1,
  issued_to_department text not null,
  recipient_name text not null,
  issued_by text not null,
  issue_date date not null default public.pkt_today(),
  status text not null default 'Issued' check (
    status in ('Issued', 'Partially Returned', 'Returned', 'Missing', 'Damaged')
  ),
  created_at timestamptz not null default now()
);

-- Departmental Support & Printing Requests
create table if not exists public.departmental_requests (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('Printing & Documents', 'Departmental Support')),
  requesting_department text not null,
  requested_by text not null,
  description text not null,
  quantity integer null,
  submission_date date not null default public.pkt_today(),
  assigned_person text not null default '',
  instructions text not null default '',
  status text not null default 'Pending' check (
    status in ('Pending', 'Approved', 'In Progress', 'Completed', 'Rejected')
  ),
  created_at timestamptz not null default now()
);

-- Audit Logs (trigger-populated on attendance_records & daily_reports)
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  table_name text not null,
  record_id uuid not null,
  action text not null check (action in ('INSERT', 'UPDATE', 'DELETE')),
  old_data jsonb null,
  new_data jsonb null,
  changed_by uuid null,
  changed_at timestamptz not null default now()
);

create index if not exists idx_audit_logs_changed_at
  on public.audit_logs (changed_at desc);

-- ----------------------------------------------------------------------------
-- 3. Triggers (updated_at + audit_logs)
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_daily_reports_updated_at on public.daily_reports;
create trigger trg_daily_reports_updated_at
  before update on public.daily_reports
  for each row execute function public.set_updated_at();

drop trigger if exists trg_attendance_records_updated_at on public.attendance_records;
create trigger trg_attendance_records_updated_at
  before update on public.attendance_records
  for each row execute function public.set_updated_at();

create or replace function public.log_audit_changes()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (tg_op = 'INSERT') then
    insert into public.audit_logs (table_name, record_id, action, old_data, new_data, changed_by)
    values (tg_table_name, new.id, 'INSERT', null, to_jsonb(new), auth.uid());
    return new;
  elsif (tg_op = 'UPDATE') then
    insert into public.audit_logs (table_name, record_id, action, old_data, new_data, changed_by)
    values (tg_table_name, new.id, 'UPDATE', to_jsonb(old), to_jsonb(new), auth.uid());
    return new;
  elsif (tg_op = 'DELETE') then
    insert into public.audit_logs (table_name, record_id, action, old_data, new_data, changed_by)
    values (tg_table_name, old.id, 'DELETE', to_jsonb(old), null, auth.uid());
    return old;
  end if;
  return null;
end;
$$;

drop trigger if exists trg_audit_attendance_records on public.attendance_records;
create trigger trg_audit_attendance_records
  after insert or update or delete on public.attendance_records
  for each row execute function public.log_audit_changes();

drop trigger if exists trg_audit_daily_reports on public.daily_reports;
create trigger trg_audit_daily_reports
  after insert or update or delete on public.daily_reports
  for each row execute function public.log_audit_changes();

-- ----------------------------------------------------------------------------
-- 4. Public RPCs (Status Lookup & Safe Duplicate Check without exposing table)
-- ----------------------------------------------------------------------------
create or replace function public.check_registration_status(lookup_query text)
returns table (
  full_name text,
  student_id text,
  institution text,
  student_class text,
  registration_date date,
  status text,
  payment_status text,
  receipt_number text,
  registration_number text,
  review_note text
)
language sql
security definer
set search_path = public
as $$
  select
    r.full_name,
    r.student_id,
    r.institution,
    r.student_class,
    r.registration_date,
    r.status,
    r.payment_status,
    r.receipt_number,
    r.registration_number,
    r.review_note
  from public.registrations r
  where lower(trim(r.student_id)) = lower(trim(lookup_query))
     or lower(trim(coalesce(r.registration_number, ''))) = lower(trim(lookup_query))
  limit 1;
$$;

grant execute on function public.check_registration_status(text) to anon, authenticated;

-- ----------------------------------------------------------------------------
-- 5. RLS Helper Functions
-- ----------------------------------------------------------------------------
create or replace function public.current_user_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.current_user_department()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select department from public.profiles where id = auth.uid();
$$;

-- ----------------------------------------------------------------------------
-- 6. Row-Level Security (RLS) Policies
-- ----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.members enable row level security;
alter table public.daily_reports enable row level security;
alter table public.attendance_records enable row level security;
alter table public.registrations enable row level security;
alter table public.duplicate_attempts enable row level security;
alter table public.outreach_records enable row level security;
alter table public.issued_items enable row level security;
alter table public.departmental_requests enable row level security;
alter table public.audit_logs enable row level security;

-- PROFILES
drop policy if exists "profiles_select_self_or_exec" on public.profiles;
create policy "profiles_select_self_or_exec" on public.profiles
  for select to authenticated
  using (
    id = auth.uid()
    or public.current_user_role() in ('dgi', 'president', 'vp', 'hr')
  );

-- MEMBERS
drop policy if exists "members_select_policy" on public.members;
create policy "members_select_policy" on public.members
  for select to authenticated
  using (
    public.current_user_role() in ('dgi', 'president', 'vp', 'hr')
    or (
      public.current_user_role() = 'director'
      and department = public.current_user_department()
    )
    or (
      public.current_user_role() = 'finance'
      and department = 'Finance & Registrations'
    )
  );

drop policy if exists "members_insert_hr_dgi" on public.members;
create policy "members_insert_hr_dgi" on public.members
  for insert to authenticated
  with check (
    public.current_user_role() in ('hr', 'dgi')
  );

drop policy if exists "members_update_hr_dgi" on public.members;
create policy "members_update_hr_dgi" on public.members
  for update to authenticated
  using (
    public.current_user_role() in ('hr', 'dgi')
  )
  with check (
    public.current_user_role() in ('hr', 'dgi')
  );

-- DAILY REPORTS
drop policy if exists "daily_reports_select_policy" on public.daily_reports;
create policy "daily_reports_select_policy" on public.daily_reports
  for select to authenticated
  using (
    public.current_user_role() in ('dgi', 'president', 'vp', 'hr')
    or (
      public.current_user_role() = 'director'
      and department = public.current_user_department()
    )
    or (
      public.current_user_role() = 'finance'
      and department = 'Finance & Registrations'
    )
  );

drop policy if exists "daily_reports_insert_policy" on public.daily_reports;
create policy "daily_reports_insert_policy" on public.daily_reports
  for insert to authenticated
  with check (
    (
      public.current_user_role() = 'director'
      and department = public.current_user_department()
      and report_date = public.pkt_today()
    )
    or (
      public.current_user_role() = 'finance'
      and department = 'Finance & Registrations'
      and report_date = public.pkt_today()
    )
    or (
      public.current_user_role() = 'hr'
      and department = 'HR & Outreach'
      and report_date = public.pkt_today()
    )
    or public.current_user_role() = 'dgi'
  );

drop policy if exists "daily_reports_update_policy" on public.daily_reports;
create policy "daily_reports_update_policy" on public.daily_reports
  for update to authenticated
  using (
    (
      public.current_user_role() = 'director'
      and department = public.current_user_department()
      and report_date = public.pkt_today()
    )
    or (
      public.current_user_role() = 'finance'
      and department = 'Finance & Registrations'
      and report_date = public.pkt_today()
    )
    or (
      public.current_user_role() = 'hr'
      and department = 'HR & Outreach'
      and report_date = public.pkt_today()
    )
    or public.current_user_role() = 'dgi'
  )
  with check (
    (
      public.current_user_role() = 'director'
      and department = public.current_user_department()
      and report_date = public.pkt_today()
    )
    or (
      public.current_user_role() = 'finance'
      and department = 'Finance & Registrations'
      and report_date = public.pkt_today()
    )
    or (
      public.current_user_role() = 'hr'
      and department = 'HR & Outreach'
      and report_date = public.pkt_today()
    )
    or public.current_user_role() = 'dgi'
  );

-- ATTENDANCE RECORDS
drop policy if exists "attendance_select_policy" on public.attendance_records;
create policy "attendance_select_policy" on public.attendance_records
  for select to authenticated
  using (
    public.current_user_role() in ('dgi', 'president', 'vp', 'hr')
    or (
      public.current_user_role() = 'director'
      and department = public.current_user_department()
    )
    or (
      public.current_user_role() = 'finance'
      and department = 'Finance & Registrations'
    )
  );

drop policy if exists "attendance_insert_policy" on public.attendance_records;
create policy "attendance_insert_policy" on public.attendance_records
  for insert to authenticated
  with check (
    (
      public.current_user_role() = 'director'
      and department = public.current_user_department()
      and attendance_date = public.pkt_today()
    )
    or (
      public.current_user_role() = 'finance'
      and department = 'Finance & Registrations'
      and attendance_date = public.pkt_today()
    )
    or public.current_user_role() in ('hr', 'dgi')
  );

drop policy if exists "attendance_update_policy" on public.attendance_records;
create policy "attendance_update_policy" on public.attendance_records
  for update to authenticated
  using (
    (
      public.current_user_role() = 'director'
      and department = public.current_user_department()
      and attendance_date = public.pkt_today()
    )
    or (
      public.current_user_role() = 'finance'
      and department = 'Finance & Registrations'
      and attendance_date = public.pkt_today()
    )
    or public.current_user_role() in ('hr', 'dgi')
  )
  with check (
    (
      public.current_user_role() = 'director'
      and department = public.current_user_department()
      and attendance_date = public.pkt_today()
    )
    or (
      public.current_user_role() = 'finance'
      and department = 'Finance & Registrations'
      and attendance_date = public.pkt_today()
    )
    or public.current_user_role() in ('hr', 'dgi')
  );

-- REGISTRATIONS
-- Public anon can ONLY INSERT (cannot read existing records)
drop policy if exists "registrations_anon_insert" on public.registrations;
create policy "registrations_anon_insert" on public.registrations
  for insert to anon, authenticated
  with check (true);

drop policy if exists "registrations_select_auth" on public.registrations;
create policy "registrations_select_auth" on public.registrations
  for select to authenticated
  using (
    public.current_user_role() in ('finance', 'dgi', 'president', 'vp')
  );

drop policy if exists "registrations_update_finance_dgi" on public.registrations;
create policy "registrations_update_finance_dgi" on public.registrations
  for update to authenticated
  using (
    public.current_user_role() in ('finance', 'dgi')
  )
  with check (
    public.current_user_role() in ('finance', 'dgi')
  );

-- DUPLICATE ATTEMPTS
drop policy if exists "duplicate_attempts_insert_all" on public.duplicate_attempts;
create policy "duplicate_attempts_insert_all" on public.duplicate_attempts
  for insert to anon, authenticated
  with check (true);

drop policy if exists "duplicate_attempts_select_finance_dgi" on public.duplicate_attempts;
create policy "duplicate_attempts_select_finance_dgi" on public.duplicate_attempts
  for select to authenticated
  using (
    public.current_user_role() in ('finance', 'dgi', 'president', 'vp')
  );

-- OUTREACH, ISSUED ITEMS, DEPARTMENTAL REQUESTS
drop policy if exists "outreach_select_policy" on public.outreach_records;
create policy "outreach_select_policy" on public.outreach_records
  for select to authenticated
  using (public.current_user_role() in ('hr', 'dgi', 'president', 'vp'));

drop policy if exists "outreach_write_policy" on public.outreach_records;
create policy "outreach_write_policy" on public.outreach_records
  for all to authenticated
  using (public.current_user_role() in ('hr', 'dgi'))
  with check (public.current_user_role() in ('hr', 'dgi'));

drop policy if exists "issued_items_select_policy" on public.issued_items;
create policy "issued_items_select_policy" on public.issued_items
  for select to authenticated
  using (public.current_user_role() in ('hr', 'dgi', 'president', 'vp'));

drop policy if exists "issued_items_write_policy" on public.issued_items;
create policy "issued_items_write_policy" on public.issued_items
  for all to authenticated
  using (public.current_user_role() in ('hr', 'dgi'))
  with check (public.current_user_role() in ('hr', 'dgi'));

drop policy if exists "requests_select_policy" on public.departmental_requests;
create policy "requests_select_policy" on public.departmental_requests
  for select to authenticated
  using (public.current_user_role() in ('hr', 'dgi', 'president', 'vp'));

drop policy if exists "requests_write_policy" on public.departmental_requests;
create policy "requests_write_policy" on public.departmental_requests
  for all to authenticated
  using (public.current_user_role() in ('hr', 'dgi'))
  with check (public.current_user_role() in ('hr', 'dgi'));

-- AUDIT LOGS
drop policy if exists "audit_logs_select_exec_hr" on public.audit_logs;
create policy "audit_logs_select_exec_hr" on public.audit_logs
  for select to authenticated
  using (public.current_user_role() in ('dgi', 'president', 'vp', 'hr'));

-- ----------------------------------------------------------------------------
-- 7. Storage Bucket: student-ids (Private)
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('student-ids', 'student-ids', false)
on conflict (id) do update set public = false;

drop policy if exists "student_ids_anon_upload" on storage.objects;
create policy "student_ids_anon_upload" on storage.objects
  for insert to anon, authenticated
  with check (bucket_id = 'student-ids');

drop policy if exists "student_ids_auth_read" on storage.objects;
create policy "student_ids_auth_read" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'student-ids'
    and public.current_user_role() in ('finance', 'dgi', 'hr', 'president', 'vp')
  );

-- ----------------------------------------------------------------------------
-- 8. Seed Users (10 Departmental & Executive Accounts)
--    Usernames map automatically to <username>@apsmun.local in RoleLoginPage.
--    Default passwords below should be rotated after initial setup.
-- ----------------------------------------------------------------------------
do $$
declare
  v_users jsonb := '[
    {"username": "dgi.admin",     "password": "apsmun-dgi-2026",     "display_name": "Ayaan Shahbaz",                "role": "dgi",       "department": null},
    {"username": "president",     "password": "apsmun-pres-2026",    "display_name": "President APS MUN VIII",       "role": "president", "department": "Executive Council"},
    {"username": "vp.aps",        "password": "apsmun-vp-2026",      "display_name": "Vice Principal APS&C",         "role": "vp",        "department": null},
    {"username": "hr.outreach",   "password": "apsmun-hr-2026",      "display_name": "Director HR & Outreach",       "role": "hr",        "department": "HR & Outreach"},
    {"username": "finance.reg",   "password": "apsmun-fin-2026",     "display_name": "Director Finance & Reg",       "role": "finance",   "department": "Finance & Registrations"},
    {"username": "dir.media",     "password": "apsmun-media-2026",   "display_name": "Director Media & IT",          "role": "director",  "department": "Media & IT"},
    {"username": "dir.marketing", "password": "apsmun-mkt-2026",     "display_name": "Director Marketing & Socials", "role": "director",  "department": "Marketing & Socials"},
    {"username": "dir.hr",        "password": "apsmun-dirhr-2026",   "display_name": "Directorate HR & Outreach",    "role": "director",  "department": "HR & Outreach"},
    {"username": "dir.finance",   "password": "apsmun-dirfin-2026",  "display_name": "Directorate Finance & Reg",    "role": "director",  "department": "Finance & Registrations"},
    {"username": "dir.logistics", "password": "apsmun-log-2026",     "display_name": "Director Logistics & Security","role": "director",  "department": "Logistics & Security"},
    {"username": "dir.admin",     "password": "apsmun-admin-2026",   "display_name": "Director Admin & Operations",  "role": "director",  "department": "Admin & Operations"}
  ]'::jsonb;
  v_item jsonb;
  v_uid uuid;
  v_email text;
begin
  for v_item in select * from jsonb_array_elements(v_users)
  loop
    v_email := (v_item->>'username') || '@apsmun.local';

    select id into v_uid from auth.users where email = v_email limit 1;

    if v_uid is null then
      v_uid := gen_random_uuid();
      insert into auth.users (
        instance_id,
        id,
        aud,
        role,
        email,
        encrypted_password,
        email_confirmed_at,
        raw_app_meta_data,
        raw_user_meta_data,
        created_at,
        updated_at,
        confirmation_token,
        email_change,
        email_change_token_new,
        recovery_token
      ) values (
        '00000000-0000-0000-0000-000000000000',
        v_uid,
        'authenticated',
        'authenticated',
        v_email,
        crypt(v_item->>'password', gen_salt('bf')),
        now(),
        '{"provider":"email","providers":["email"]}'::jsonb,
        jsonb_build_object('username', v_item->>'username', 'display_name', v_item->>'display_name'),
        now(),
        now(),
        '',
        '',
        '',
        ''
      );

      insert into auth.identities (
        id,
        user_id,
        identity_data,
        provider,
        provider_id,
        last_sign_in_at,
        created_at,
        updated_at
      ) values (
        gen_random_uuid(),
        v_uid,
        jsonb_build_object('sub', v_uid::text, 'email', v_email),
        'email',
        v_uid::text,
        now(),
        now(),
        now()
      );
    end if;

    insert into public.profiles (id, username, display_name, role, department)
    values (
      v_uid,
      v_item->>'username',
      v_item->>'display_name',
      v_item->>'role',
      nullif(v_item->>'department', '')
    )
    on conflict (username) do update set
      display_name = excluded.display_name,
      role = excluded.role,
      department = excluded.department;
  end loop;
end $$;

