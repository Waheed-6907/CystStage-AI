-- CystStage AI · every patient, visible to any signed-in clinician (for the Digital Twin page).
-- Run after doctor_patient_links.sql. Safe to re-run.
--
-- Clinicians already read every saved assessment (triage queue, twin). These functions extend that
-- to the patient profiles and their reports, so the twin page shows ALL patients, not only linked ones.
-- Only clinicians get rows: each function checks public.is_doctor().

-- ---------- 1. every patient, with their latest cyst and counts ----------
create or replace function public.doctor_patient_overview()
returns table (patient_id uuid, public_id text, full_name text, email text, linked_doctor text,
               patient_code text, final_stage text, size_cm numeric, last_exam date, exams bigint,
               reports_sent bigint, updates_from_patient bigint, unseen_updates bigint)
language sql stable security definer set search_path = public as $$
  select p.id, p.public_id, p.full_name, p.email,
         d.public_id,
         la.patient_code,
         coalesce(la.final_stage, la.ai_stage),
         nullif(la.findings->>'size_cm', '')::numeric,
         la.exam_date,
         (select count(*) from public.assessments a where a.patient_id = p.id),
         (select count(*) from public.patient_reports r where r.patient_id = p.id and r.uploaded_role = 'doctor'),
         (select count(*) from public.patient_reports r where r.patient_id = p.id and r.uploaded_role = 'patient'),
         (select count(*) from public.patient_reports r where r.patient_id = p.id and r.uploaded_role = 'patient' and not r.seen_by_doctor)
  from public.profiles p
  left join lateral (select l.doctor_id from public.doctor_patients l where l.patient_id = p.id
                     order by l.linked_at limit 1) lk on true
  left join public.profiles d on d.id = lk.doctor_id
  left join lateral (select a.* from public.assessments a where a.patient_id = p.id
                     order by a.exam_date desc, a.created_at desc limit 1) la on true
  where p.role = 'patient' and public.is_doctor()
  order by p.public_id;
$$;
grant execute on function public.doctor_patient_overview() to authenticated;

-- ---------- 2. one patient's full record: every report, update and analysis ----------
create or replace function public.doctor_patient_record(p_patient uuid)
returns json language sql stable security definer set search_path = public as $$
  select case when public.is_doctor() then json_build_object(
    'reports', coalesce((select json_agg(r order by r.created_at desc)
                         from public.patient_reports r where r.patient_id = p_patient), '[]'::json),
    'analyses', coalesce((select json_agg(x order by x.exam_date desc)
                          from (select a.id, a.assessment_code, a.patient_code, a.exam_date, a.ai_stage, a.final_stage,
                                       a.created_at, a.findings
                                from public.assessments a where a.patient_id = p_patient) x), '[]'::json))
  end;
$$;
grant execute on function public.doctor_patient_record(uuid) to authenticated;

-- ---------- 3. storage: clinicians can open the files of any patient's record ----------
drop policy if exists "read patient report files" on storage.objects;
create policy "read patient report files" on storage.objects for select using (
  bucket_id = 'patient-reports' and (
    public.is_doctor()
    or exists (select 1 from public.patient_reports r
               where r.storage_path = storage.objects.name and r.patient_id = auth.uid())));

-- ---------- handy queries ----------
-- every patient and the doctor they are linked to (the SQL Editor sees all rows):
--   select p.public_id, p.full_name, p.email, d.public_id as doctor
--   from public.profiles p
--   left join public.doctor_patients l on l.patient_id = p.id
--   left join public.profiles d on d.id = l.doctor_id
--   where p.role = 'patient' order by p.public_id;
-- the same overview the twin page uses, as a table:
--   select * from public.doctor_patient_overview();   -- only works while signed in as a clinician
