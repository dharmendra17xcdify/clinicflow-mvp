-- =============================================
-- ClinicFlow MVP — schema.sql
-- Run this first in Supabase SQL Editor
-- =============================================

-- Enable UUID extension (already enabled in Supabase)
create extension if not exists "pgcrypto";

-- =============================================
-- clinics
-- =============================================
create table clinics (
  id                   uuid primary key default gen_random_uuid(),
  name                 text not null,
  slug                 text unique not null,
  phone                text,
  address              text,
  timezone             text default 'Asia/Kolkata',
  avg_consult_minutes  int default 10,
  created_at           timestamptz default now()
);

-- =============================================
-- users  (extends Supabase auth.users)
-- =============================================
create table users (
  id          uuid primary key references auth.users(id) on delete cascade,
  clinic_id   uuid references clinics(id) on delete cascade,
  full_name   text,
  phone       text,
  role        text not null check (role in ('admin', 'receptionist', 'doctor')),
  created_at  timestamptz default now()
);

-- =============================================
-- patients
-- =============================================
create table patients (
  id          uuid primary key default gen_random_uuid(),
  clinic_id   uuid not null references clinics(id) on delete cascade,
  full_name   text not null,
  phone       text not null,
  gender      text check (gender in ('male', 'female', 'other')),
  dob         date,
  created_at  timestamptz default now(),
  unique (clinic_id, phone)
);

-- =============================================
-- appointments
-- =============================================
create table appointments (
  id                uuid primary key default gen_random_uuid(),
  clinic_id         uuid not null references clinics(id) on delete cascade,
  patient_id        uuid not null references patients(id) on delete cascade,
  appointment_date  date not null,
  slot_time         time,
  status            text not null default 'booked'
                    check (status in ('booked', 'arrived', 'completed', 'cancelled', 'no_show')),
  notes             text,
  created_at        timestamptz default now()
);

-- =============================================
-- queue_entries  (core table)
-- =============================================
create table queue_entries (
  id                       uuid primary key default gen_random_uuid(),
  clinic_id                uuid not null references clinics(id) on delete cascade,
  patient_id               uuid not null references patients(id) on delete cascade,
  appointment_id           uuid references appointments(id) on delete set null,

  queue_date               date not null default current_date,
  token_prefix             text default 'A',
  token_number             int not null,
  token_display            text not null,

  source                   text not null check (source in ('walk_in', 'appointment')),
  status                   text not null default 'waiting'
                           check (status in ('waiting', 'called', 'in_consultation', 'hold', 'completed', 'cancelled', 'skipped')),

  priority                 int default 0,
  estimated_wait_minutes   int default 0,
  checked_in_at            timestamptz default now(),
  called_at                timestamptz,
  completed_at             timestamptz,

  created_at               timestamptz default now(),

  unique (clinic_id, queue_date, token_number)
);

-- =============================================
-- payments
-- =============================================
create table payments (
  id                   uuid primary key default gen_random_uuid(),
  clinic_id            uuid not null references clinics(id) on delete cascade,
  patient_id           uuid not null references patients(id) on delete cascade,
  queue_entry_id       uuid references queue_entries(id) on delete set null,

  amount               numeric(10,2) not null,
  mode                 text not null check (mode in ('cash', 'upi', 'card', 'online')),
  status               text not null default 'paid'
                       check (status in ('paid', 'pending', 'failed')),
  razorpay_payment_id  text,
  created_at           timestamptz default now()
);

-- =============================================
-- notifications  (for future WhatsApp/SMS)
-- =============================================
create table notifications (
  id              uuid primary key default gen_random_uuid(),
  clinic_id       uuid not null references clinics(id) on delete cascade,
  patient_id      uuid references patients(id) on delete cascade,
  queue_entry_id  uuid references queue_entries(id) on delete set null,

  type            text not null,
  channel         text not null check (channel in ('whatsapp', 'sms')),
  payload         jsonb,
  status          text not null default 'pending'
                  check (status in ('pending', 'sent', 'failed')),
  attempts        int default 0,
  created_at      timestamptz default now()
);
