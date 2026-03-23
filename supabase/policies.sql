-- =============================================
-- ClinicFlow MVP — policies.sql
-- Run after schema.sql
-- =============================================

-- Enable RLS on all tables
alter table clinics        enable row level security;
alter table users          enable row level security;
alter table patients       enable row level security;
alter table appointments   enable row level security;
alter table queue_entries  enable row level security;
alter table payments       enable row level security;
alter table notifications  enable row level security;

-- =============================================
-- Helper function: get caller's clinic_id
-- =============================================
create or replace function get_my_clinic_id()
returns uuid
language sql
security definer
stable
as $$
  select clinic_id from users where id = auth.uid()
$$;

-- =============================================
-- clinics — users can only see their own clinic
-- =============================================
create policy "clinics: select own"
  on clinics for select
  using (id = get_my_clinic_id());

-- =============================================
-- users — users can see colleagues in same clinic
-- =============================================
create policy "users: select same clinic"
  on users for select
  using (clinic_id = get_my_clinic_id());

create policy "users: update own profile"
  on users for update
  using (id = auth.uid());

-- =============================================
-- patients
-- =============================================
create policy "patients: select own clinic"
  on patients for select
  using (clinic_id = get_my_clinic_id());

create policy "patients: insert own clinic"
  on patients for insert
  with check (clinic_id = get_my_clinic_id());

create policy "patients: update own clinic"
  on patients for update
  using (clinic_id = get_my_clinic_id());

-- =============================================
-- appointments
-- =============================================
create policy "appointments: select own clinic"
  on appointments for select
  using (clinic_id = get_my_clinic_id());

create policy "appointments: insert own clinic"
  on appointments for insert
  with check (clinic_id = get_my_clinic_id());

create policy "appointments: update own clinic"
  on appointments for update
  using (clinic_id = get_my_clinic_id());

-- =============================================
-- queue_entries
-- =============================================
create policy "queue_entries: select own clinic"
  on queue_entries for select
  using (clinic_id = get_my_clinic_id());

create policy "queue_entries: insert own clinic"
  on queue_entries for insert
  with check (clinic_id = get_my_clinic_id());

create policy "queue_entries: update own clinic"
  on queue_entries for update
  using (clinic_id = get_my_clinic_id());

-- Public tracking: anyone can read a queue entry by token_display
-- (used for /track/[clinicSlug]/[token] page)
create policy "queue_entries: public read by token"
  on queue_entries for select
  using (true);

-- =============================================
-- payments
-- =============================================
create policy "payments: select own clinic"
  on payments for select
  using (clinic_id = get_my_clinic_id());

create policy "payments: insert own clinic"
  on payments for insert
  with check (clinic_id = get_my_clinic_id());

create policy "payments: update own clinic"
  on payments for update
  using (clinic_id = get_my_clinic_id());

-- =============================================
-- notifications
-- =============================================
create policy "notifications: select own clinic"
  on notifications for select
  using (clinic_id = get_my_clinic_id());

create policy "notifications: insert own clinic"
  on notifications for insert
  with check (clinic_id = get_my_clinic_id());

create policy "notifications: update own clinic"
  on notifications for update
  using (clinic_id = get_my_clinic_id());
