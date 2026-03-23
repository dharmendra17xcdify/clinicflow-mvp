-- =============================================
-- ClinicFlow MVP — indexes.sql
-- Run after schema.sql
-- =============================================

create index idx_patients_clinic_phone       on patients(clinic_id, phone);
create index idx_queue_clinic_date_status    on queue_entries(clinic_id, queue_date, status);
create index idx_queue_clinic_date_token     on queue_entries(clinic_id, queue_date, token_number);
create index idx_appointments_clinic_date    on appointments(clinic_id, appointment_date);
create index idx_payments_clinic_created     on payments(clinic_id, created_at);
create index idx_notifications_clinic_status on notifications(clinic_id, status);
