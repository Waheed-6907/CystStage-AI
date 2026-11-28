// Watches patient_reports and raises a pop-up when a doctor gets a patient update, or a patient gets a doctor report.
// Uses Supabase Realtime when the table is in the publication, and polls every 15 seconds as a fallback.
import * as S from "/static/store.js";
import { notify, alertModal } from "/static/notify.js";
import { t } from "/static/patient_lang.js";

const POLL_MS = 15000;
let started = false;

export function startInbox({ role, profileId, go }) {
  if (started || !S.store.sb || !profileId) return;
  started = true;
  const seen = new Set();
  const names = { patients: new Map(), doctor: null };
  let primed = false;

  // the other side's name, for the pop-up text
  async function nameFor(row) {
    try {
      if (role === "doctor") {
        if (!names.patients.size) (await S.myPatients()).forEach((p) => names.patients.set(p.patient_id, p.public_id));
        return names.patients.get(row.patient_id) || "a patient";
      }
      if (!names.doctor) { const d = (await S.myDoctor())[0]; names.doctor = d ? d.full_name || d.public_id : "Your doctor"; }
      return names.doctor;
    } catch { return role === "doctor" ? "a patient" : "Your doctor"; }
  }

  // only the reports this user should be told about
  const relevant = (row) => (role === "doctor" ? row.uploaded_role === "patient" && row.doctor_id === profileId
    : row.uploaded_role === "doctor" && row.patient_id === profileId);

  async function announce(row) {
    if (seen.has(row.id) || !relevant(row)) return;
    seen.add(row.id);
    if (!primed) return; // existing reports are not announced on the first load
    const who = await nameFor(row);
    const what = row.title || row.file_name || "a file";
    if (role === "doctor") {
      notify({ kind: "patient", title: `New update from ${who}`,
        body: `${what}${row.note ? " — " + row.note : ""}`, onOpen: () => go("home") });
    } else {
      // patients get a centred alert that waits until they click Open
      alertModal({ kind: "doctor", title: t("popup_title_doctor"), cta: t("popup_open"),
        body: `${who}: ${what}${row.note ? " — " + row.note : ""}`, onOpen: () => go("reports") });
    }
  }

  async function poll() {
    const { data, error } = await S.store.sb.from("patient_reports")
      .select("id,title,note,file_name,uploaded_role,patient_id,doctor_id,created_at")
      .order("created_at", { ascending: false }).limit(40);
    if (error || !data) return;
    if (!primed) { data.forEach((r) => relevant(r) && seen.add(r.id)); primed = true; return; }
    for (const r of data.slice().reverse()) await announce(r);
  }

  poll();
  setInterval(poll, POLL_MS);

  // live inserts (needs supabase/inbox_realtime.sql once)
  try {
    S.store.sb.channel("inbox-" + profileId)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "patient_reports" }, (payload) => {
        if (primed) announce(payload.new);
      })
      .subscribe();
  } catch (e) { console.warn("realtime unavailable; polling only", e); }
}
