-- CystStage AI · doctor ↔ patient links, readable IDs, and report uploads.
-- Run after access_codes.sql, care_team.sql and patient_qr_v2.sql. Safe to re-run.
--
-- DOCTOR can: see only the patients linked to them, upload reports for them, run analysis for them,
--             and see the updates their patients upload.
-- PATIENT can: see only their own doctor (the one whose ID they registered with), see the doctor's
--              uploads and analysis, and upload updated reports to keep the doctor informed.

-- ---------- 1. readable IDs: doctor_001, patient_001 ----------
create sequence if not exists public.doctor_seq;
create sequence if not exists public.patient_seq;

alter table public.profiles add column if not exists public_id text unique;

create or replace function public.assign_public_id() returns trigger
language plpgsql set search_path = public as $$
begin
  if new.public_id is null then
    if new.role = 'doctor' then
      new.public_id := 'doctor_' || lpad(nextval('public.doctor_seq')::text, 3, '0');
    else
      new.public_id := 'patient_' || lpad(nextval('public.patient_seq')::text, 3, '0');
    end if;
  end if;
  return new;
end $$;

drop trigger if exists profiles_public_id on public.profiles;
create trigger profiles_public_id before insert on public.profiles
  for each row execute function public.assign_public_id();

-- give existing profiles an ID (oldest first), and move the sequences past them
with d as (select id, row_number() over (order by created_at) as rn from public.profiles where role = 'doctor' and public_id is null)
update public.profiles p set public_id = 'doctor_' || lpad(d.rn::text, 3, '0') from d where p.id = d.id;
with pt as (select id, row_number() over (order by created_at) as rn from public.profiles where role = 'patient' and public_id is null)
update public.profiles p set public_id = 'patient_' || lpad(pt.rn::text, 3, '0') from pt where p.id = pt.id;
select setval('public.doctor_seq', greatest((select count(*) from public.profiles where role = 'doctor'), 1),
              (select count(*) from public.profiles where role = 'doctor') > 0);
select setval('public.patient_seq', greatest((select count(*) from public.profiles where role = 'patient'), 1),
              (select count(*) from public.profiles where role = 'patient') > 0);

-- ---------- 2. who is linked to whom ----------
create table if not exists public.doctor_patients (
  doctor_id uuid not null references public.profiles(id) on delete cascade,
  patient_id uuid not null references public.profiles(id) on delete cascade,
  linked_at timestamptz not null default now(),
  primary key (doctor_id, patient_id)
);
alter table public.doctor_patients enable row level security;
drop policy if exists "doctor sees own links" on public.doctor_patients;
create policy "doctor sees own links" on public.doctor_patients for select using (doctor_id = auth.uid());
drop policy if exists "patient sees own link" on public.doctor_patients;
create policy "patient sees own link" on public.doctor_patients for select using (patient_id = auth.uid());
grant select on public.doctor_patients to authenticated;

-- ---------- 3. reports (uploaded by the doctor, or by the patient as an update) ----------
create table if not exists public.patient_reports (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.profiles(id) on delete cascade,
  doctor_id uuid references public.profiles(id) on delete set null,
  uploaded_by uuid not null references auth.users(id) on delete cascade,
  uploaded_role text not null check (uploaded_role in ('doctor', 'patient')),
  report_type text not null default 'other',          -- ultrasound, ct, lab, follow-up, other
  title text,
  note text,
  storage_path text not null,
  file_name text,
  content_type text,
  size_bytes int,
  assessment_code text,                               -- the analysis saved with this report, if any
  seen_by_doctor boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists patient_reports_patient_idx on public.patient_reports (patient_id, created_at);
create index if not exists patient_reports_doctor_idx on public.patient_reports (doctor_id, seen_by_doctor);
alter table public.patient_reports enable row level security;

drop policy if exists "doctor uploads for linked patient" on public.patient_reports;
create policy "doctor uploads for linked patient" on public.patient_reports for insert
  with check (uploaded_role = 'doctor' and uploaded_by = auth.uid() and doctor_id = auth.uid()
    and exists (select 1 from public.doctor_patients l where l.doctor_id = auth.uid() and l.patient_id = patient_reports.patient_id));
drop policy if exists "patient uploads own update" on public.patient_reports;
create policy "patient uploads own update" on public.patient_reports for insert
  with check (uploaded_role = 'patient' and uploaded_by = auth.uid() and patient_id = auth.uid());
drop policy if exists "read patient reports" on public.patient_reports;
create policy "read patient reports" on public.patient_reports for select
  using (patient_id = auth.uid() or doctor_id = auth.uid());
drop policy if exists "doctor marks updates seen" on public.patient_reports;
create policy "doctor marks updates seen" on public.patient_reports for update
  using (doctor_id = auth.uid()) with check (doctor_id = auth.uid());
grant select, insert, update on public.patient_reports to authenticated;

-- ---------- 4. the analysis remembers which patient profile it belongs to ----------
alter table public.assessments add column if not exists patient_id uuid references public.profiles(id) on delete set null;
create index if not exists assessments_patient_id_idx on public.assessments (patient_id);
-- patients read their own analyses through their profile too (the email rule in schema.sql still applies)
drop policy if exists "patients read by profile" on public.assessments;
create policy "patients read by profile" on public.assessments for select using (patient_id = auth.uid());

-- ---------- 5. registration: a patient enters a doctor's ID and is linked to that doctor ----------
create or replace function public.check_doctor_id(p_id text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where public_id = lower(trim(p_id)) and role = 'doctor');
$$;
grant execute on function public.check_doctor_id(text) to anon, authenticated;

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public, extensions as $$
declare
  v_role text := 'patient';
  v_code uuid;
  v_doctor uuid;
  v_new uuid;
begin
  if new.raw_user_meta_data->>'role' = 'doctor' then
    select c.id into v_code from public.access_codes c
    where c.active and (c.expires_at is null or c.expires_at > now()) and c.uses < c.max_uses
      and crypt(new.raw_user_meta_data->>'doctor_code', c.code_hash) = c.code_hash
    limit 1;
    if v_code is not null then
      update public.access_codes set uses = uses + 1 where id = v_code;
      v_role := 'doctor';
    end if;
  end if;
  insert into public.profiles (id, full_name, email, role)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''), new.email, v_role)
  on conflict (id) do nothing
  returning id into v_new;
  -- a patient who entered a valid doctor ID is linked to that doctor
  if v_role = 'patient' and nullif(trim(new.raw_user_meta_data->>'doctor_public_id'), '') is not null then
    select p.id into v_doctor from public.profiles p
    where p.public_id = lower(trim(new.raw_user_meta_data->>'doctor_public_id')) and p.role = 'doctor';
    if v_doctor is not null then
      insert into public.doctor_patients (doctor_id, patient_id) values (v_doctor, new.id) on conflict do nothing;
    end if;
  end if;
  return new;
end $$;

-- ---------- 6. doctor: my patients (only the linked ones) ----------
create or replace function public.my_patients()
returns table (patient_id uuid, public_id text, full_name text, email text, linked_at timestamptz,
               analyses bigint, last_exam date, new_updates bigint)
language sql stable security definer set search_path = public as $$
  select p.id, p.public_id, p.full_name, p.email, l.linked_at,
         (select count(*) from public.assessments a where a.patient_id = p.id),
         (select max(a.exam_date) from public.assessments a where a.patient_id = p.id),
         (select count(*) from public.patient_reports r
            where r.patient_id = p.id and r.doctor_id = auth.uid() and r.uploaded_role = 'patient' and not r.seen_by_doctor)
  from public.doctor_patients l
  join public.profiles p on p.id = l.patient_id
  where l.doctor_id = auth.uid() and public.is_doctor()
  order by p.public_id;
$$;
grant execute on function public.my_patients() to authenticated;

-- ---------- 7. patient: my doctor (only what the doctor allows) ----------
create or replace function public.my_doctor()
returns table (doctor_id uuid, public_id text, full_name text, specialty text, hospital_name text,
               hospital_phone text, clinic_phone text, city text, email text)
language sql stable security definer set search_path = public as $$
  select d.id, d.public_id, d.full_name, d.specialty,
         case when d.contact_visible then d.hospital_name end,
         case when d.contact_visible then d.hospital_phone end,
         case when d.contact_visible then d.clinic_phone end,
         case when d.contact_visible then d.city end,
         case when d.contact_visible then d.email end
  from public.doctor_patients l
  join public.profiles d on d.id = l.doctor_id
  where l.patient_id = auth.uid();
$$;
grant execute on function public.my_doctor() to authenticated;

-- ---------- 8. doctor: mark a patient's updates as seen ----------
create or replace function public.mark_updates_seen(p_patient uuid) returns integer
language sql security definer set search_path = public as $$
  with u as (
    update public.patient_reports set seen_by_doctor = true
    where patient_id = p_patient and doctor_id = auth.uid() and uploaded_role = 'patient' and not seen_by_doctor
    returning 1)
  select count(*)::int from u;
$$;
grant execute on function public.mark_updates_seen(uuid) to authenticated;

-- ---------- 9. storage for uploaded reports (private) ----------
insert into storage.buckets (id, name, public) values ('patient-reports', 'patient-reports', false)
  on conflict (id) do nothing;
drop policy if exists "upload patient reports" on storage.objects;
create policy "upload patient reports" on storage.objects for insert
  with check (bucket_id = 'patient-reports' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "read patient report files" on storage.objects;
create policy "read patient report files" on storage.objects for select using (
  bucket_id = 'patient-reports' and exists (
    select 1 from public.patient_reports r
    where r.storage_path = storage.objects.name and (r.patient_id = auth.uid() or r.doctor_id = auth.uid())));

-- ---------- 10. handy queries (the SQL Editor sees everything) ----------
-- all doctor ↔ patient links with readable IDs:
--   select d.public_id as doctor, p.public_id as patient, p.full_name, l.linked_at
--   from public.doctor_patients l
--   join public.profiles d on d.id = l.doctor_id join public.profiles p on p.id = l.patient_id
--   order by d.public_id, p.public_id;
-- the patients of one doctor (replace doctor_001):
--   select p.public_id, p.full_name, p.email from public.doctor_patients l
--   join public.profiles d on d.id = l.doctor_id join public.profiles p on p.id = l.patient_id
--   where d.public_id = 'doctor_001' order by p.public_id;
-- link one patient to a doctor by IDs (use when a patient registered without the doctor ID):
--   insert into public.doctor_patients (doctor_id, patient_id)
--   select d.id, p.id from public.profiles d, public.profiles p
--   where d.public_id = 'doctor_001' and p.public_id = 'patient_001' on conflict do nothing;
-- all reports and updates for one patient, newest first:
--   select r.created_at, r.uploaded_role, r.report_type, r.title, r.note, r.file_name, r.seen_by_doctor
--   from public.patient_reports r join public.profiles p on p.id = r.patient_id
--   where p.public_id = 'patient_001' order by r.created_at desc;
-- patient updates a doctor has not seen yet:
--   select p.public_id as patient, r.title, r.note, r.created_at
--   from public.patient_reports r join public.profiles p on p.id = r.patient_id
--   where r.uploaded_role = 'patient' and not r.seen_by_doctor order by r.created_at desc;
-- analyses saved for one patient (by readable ID):
--   select a.exam_date, a.final_stage, a.assessment_code from public.assessments a
--   join public.profiles p on p.id = a.patient_id where p.public_id = 'patient_001' order by a.exam_date;
