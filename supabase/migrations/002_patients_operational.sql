-- Operational patient registry and hypertension visit history.
-- Run after 001_media_items.sql in the Supabase SQL Editor.
-- Disable public sign-ups in Supabase Auth and provision staff accounts by invitation.

create table if not exists public.patients (
  id uuid primary key default gen_random_uuid(),
  nik text unique,
  full_name text not null check (char_length(trim(full_name)) between 1 and 200),
  gender text not null check (gender in ('L', 'P')),
  birth_date date,
  phone_wa text check (phone_wa is null or phone_wa ~ '^628[0-9]{7,12}$'),
  address_rt_rw text,
  status text not null default 'aktif'
    check (status in ('aktif', 'perlu_tindak_lanjut', 'meninggal', 'pindah')),
  next_visit_date date,
  last_wa_reminded_at timestamptz,
  created_by uuid references auth.users(id) on delete restrict default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint patients_nik_16_digits check (nik is null or nik ~ '^[0-9]{16}$')
);

create table if not exists public.patient_visits (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.patients(id) on delete cascade,
  visit_date date not null default current_date,
  systolic integer not null check (systolic between 50 and 300),
  diastolic integer not null check (diastolic between 30 and 200),
  medication_taken boolean not null default true,
  education_given boolean not null default true,
  notes text,
  recorded_by uuid references auth.users(id) on delete restrict default auth.uid(),
  created_at timestamptz not null default now()
);

create index if not exists idx_patients_status_next_visit
  on public.patients (status, next_visit_date);
create index if not exists idx_patient_visits_patient_date
  on public.patient_visits (patient_id, visit_date desc, created_at desc);
create index if not exists idx_patient_visits_date
  on public.patient_visits (visit_date desc);

create or replace function public.set_patients_updated_at()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_patients_updated_at on public.patients;
create trigger trg_patients_updated_at
  before update on public.patients
  for each row
  execute function public.set_patients_updated_at();

create or replace function public.keep_patient_audit_user()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  if new.created_by is distinct from old.created_by then
    raise exception 'created_by tidak dapat diubah';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_patients_keep_created_by on public.patients;
create trigger trg_patients_keep_created_by
  before update on public.patients
  for each row
  execute function public.keep_patient_audit_user();

create or replace function public.keep_visit_audit_user()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  if new.recorded_by is distinct from old.recorded_by then
    raise exception 'recorded_by tidak dapat diubah';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_patient_visits_keep_recorded_by on public.patient_visits;
create trigger trg_patient_visits_keep_recorded_by
  before update on public.patient_visits
  for each row
  execute function public.keep_visit_audit_user();

alter table public.patients enable row level security;
alter table public.patient_visits enable row level security;

revoke all on table public.patients, public.patient_visits from anon, public;
grant select, insert, update, delete on table public.patients, public.patient_visits to authenticated;

drop policy if exists "Petugas baca pasien" on public.patients;
create policy "Petugas baca pasien"
  on public.patients for select to authenticated
  using (true);

drop policy if exists "Petugas tambah pasien sendiri" on public.patients;
create policy "Petugas tambah pasien sendiri"
  on public.patients for insert to authenticated
  with check (created_by = (select auth.uid()));

drop policy if exists "Petugas ubah pasien" on public.patients;
create policy "Petugas ubah pasien"
  on public.patients for update to authenticated
  using (true)
  with check (true);

drop policy if exists "Petugas hapus pasien" on public.patients;
create policy "Petugas hapus pasien"
  on public.patients for delete to authenticated
  using (true);

drop policy if exists "Petugas baca riwayat pasien" on public.patient_visits;
create policy "Petugas baca riwayat pasien"
  on public.patient_visits for select to authenticated
  using (true);

drop policy if exists "Petugas catat pemeriksaan sendiri" on public.patient_visits;
create policy "Petugas catat pemeriksaan sendiri"
  on public.patient_visits for insert to authenticated
  with check (recorded_by = (select auth.uid()));

drop policy if exists "Petugas ubah riwayat pemeriksaan" on public.patient_visits;
create policy "Petugas ubah riwayat pemeriksaan"
  on public.patient_visits for update to authenticated
  using (true)
  with check (true);

drop policy if exists "Petugas hapus riwayat pemeriksaan" on public.patient_visits;
create policy "Petugas hapus riwayat pemeriksaan"
  on public.patient_visits for delete to authenticated
  using (true);

create or replace view public.patient_dashboard_summary
with (security_invoker = true)
as
select
  p.id,
  p.nik,
  p.full_name,
  p.gender,
  p.birth_date,
  p.phone_wa,
  p.address_rt_rw,
  p.status,
  p.next_visit_date,
  p.last_wa_reminded_at,
  p.created_by,
  p.created_at,
  p.updated_at,
  latest.id as latest_visit_id,
  latest.visit_date as latest_visit_date,
  latest.created_at as latest_visit_created_at,
  latest.systolic as latest_systolic,
  latest.diastolic as latest_diastolic,
  latest.medication_taken as latest_medication_taken,
  latest.education_given as latest_education_given,
  coalesce(latest.systolic < 140 and latest.diastolic < 90, false) as latest_bp_controlled,
  exists (
    select 1
    from public.patient_visits as monthly
    where monthly.patient_id = p.id
      and monthly.visit_date >= date_trunc('month', timezone('Asia/Jakarta', now()))::date
      and monthly.visit_date < (date_trunc('month', timezone('Asia/Jakarta', now())) + interval '1 month')::date
      and monthly.medication_taken
      and monthly.education_given
  ) as has_monthly_standard_visit
from public.patients as p
left join lateral (
  select v.id, v.visit_date, v.created_at, v.systolic, v.diastolic, v.medication_taken, v.education_given
  from public.patient_visits as v
  where v.patient_id = p.id
  order by v.visit_date desc, v.created_at desc, v.id desc
  limit 1
) as latest on true;

revoke all on public.patient_dashboard_summary from anon, public;
grant select on public.patient_dashboard_summary to authenticated;

create or replace view public.patient_monthly_recap
with (security_invoker = true)
as
with monthly_flags as (
  select
    date_trunc('month', v.visit_date)::date as month,
    v.patient_id,
    bool_or(v.medication_taken and v.education_given) as on_standard
  from public.patient_visits as v
  group by date_trunc('month', v.visit_date)::date, v.patient_id
),
latest_monthly_visit as (
  select distinct on (date_trunc('month', v.visit_date)::date, v.patient_id)
    date_trunc('month', v.visit_date)::date as month,
    v.patient_id,
    v.systolic,
    v.diastolic
  from public.patient_visits as v
  order by date_trunc('month', v.visit_date)::date, v.patient_id,
    v.visit_date desc, v.created_at desc, v.id desc
)
select
  flags.month,
  count(*)::integer as patients_examined,
  (count(*) filter (where flags.on_standard))::integer as patients_on_standard,
  (count(*) filter (where latest.systolic < 140 and latest.diastolic < 90))::integer as patients_controlled
from monthly_flags as flags
join latest_monthly_visit as latest
  on latest.month = flags.month and latest.patient_id = flags.patient_id
group by flags.month;

revoke all on public.patient_monthly_recap from anon, public;
grant select on public.patient_monthly_recap to authenticated;

create or replace function public.record_patient_visit(
  p_patient_id uuid,
  p_visit_date date,
  p_systolic integer,
  p_diastolic integer,
  p_medication_taken boolean,
  p_education_given boolean,
  p_next_visit_date date,
  p_notes text
)
returns void
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
begin
  insert into public.patient_visits (
    patient_id, visit_date, systolic, diastolic,
    medication_taken, education_given, notes, recorded_by
  )
  values (
    p_patient_id, p_visit_date, p_systolic, p_diastolic,
    p_medication_taken, p_education_given, nullif(trim(p_notes), ''), auth.uid()
  );

  update public.patients
  set next_visit_date = p_next_visit_date
  where id = p_patient_id;

  if not found then
    raise exception 'Pasien tidak ditemukan atau tidak dapat diakses';
  end if;
end;
$$;

revoke all on function public.record_patient_visit(uuid, date, integer, integer, boolean, boolean, date, text) from public, anon;
grant execute on function public.record_patient_visit(uuid, date, integer, integer, boolean, boolean, date, text) to authenticated;

create or replace function public.record_patient_reminder(p_patient_id uuid)
returns void
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
begin
  update public.patients
  set last_wa_reminded_at = now()
  where id = p_patient_id;

  if not found then
    raise exception 'Pasien tidak ditemukan atau tidak dapat diakses';
  end if;
end;
$$;

revoke all on function public.record_patient_reminder(uuid) from public, anon;
grant execute on function public.record_patient_reminder(uuid) to authenticated;
