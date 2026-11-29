// Role-specific home screens.
// Doctors: a triage workspace (who needs attention first, the numbers, stage mix).
// Patients: a plain-language journey (where the cyst is, what changed, what to ask, their files).
import * as S from "/static/store.js";
import { mountMap } from "/static/map.js";
import { t, tf, stageText, setLang, LANGS, LANG } from "/static/patient_lang.js";
import { mountPatientChat, setChatData } from "/static/chat.js";

const ORDER = ["CL", "CE1", "CE2", "CE3a", "CE3b", "CE4", "CE5"];
const PRI = { 1: ["Urgent", "pri-1"], 2: ["Review", "pri-2"], 3: ["Treat", "pri-3"], 4: ["Follow-up", "pri-4"] };
const PATIENT_QUESTIONS = [
  "What stage is my cyst, and what does that mean for me day to day?",
  "Does it need treatment now, or is watching it enough?",
  "When should my next scan be?",
  "Which warning signs mean I should come in sooner?",
];

const fmt = (d) => d ? new Date(String(d).length <= 10 ? d + "T00:00:00" : d)
  .toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }) : "–";
const greeting = () => { const h = new Date().getHours(); return h < 12 ? "morning" : h < 17 ? "afternoon" : "evening"; };
const loading = (root) => (root.innerHTML = `<div class="dash-loading muted">Loading…</div>`);
// each render gets a number; a render that is no longer the latest stops, so sections are never added twice
let SEQ = 0;
const fail = (root, esc, e) => (root.innerHTML = `<div class="card"><p class="err">Could not load this screen: ${esc(e.message || e)}</p></div>`);

// patients choose their language; the switch lives at the top of their home screen
let PATIENT_CTX = null;
const langSwitch = () => `<div class="lang-switch" role="group" aria-label="${t("language")}">${LANGS.map((l) =>
  `<button type="button" data-lang="${l.code}" class="${l.code === LANG ? "on" : ""}">${l.label}</button>`).join("")}</div>`;
document.addEventListener("click", (e) => {
  const b = e.target.closest && e.target.closest("[data-lang]");
  if (!b || !PATIENT_CTX) return;
  setLang(b.dataset.lang);
  window.dispatchEvent(new Event("pt-lang-change"));
  PATIENT_CTX.go("home");
});

/* ============================ DOCTOR ============================ */
export async function renderDoctor(root, ctx) {
  document.body.classList.remove("pt-dark");
  const { esc, HEX, go, openTwin, profile } = ctx;
  // the patient assistant belongs to the patient home only
  document.getElementById("chat-fab")?.remove(); document.getElementById("chat-panel")?.remove();
  loading(root);
  const my = ++SEQ;
  let k, mix, q;
  try { [k, mix, q] = await Promise.all([S.dashboardKpis(), S.stageMix(), S.triageQueue(20)]); }
  catch (e) { return fail(root, esc, e); }
  if (my !== SEQ) return;
  const top = Math.max(1, ...mix.map((m) => m.patients));
  const name = profile.full_name || profile.email || "colleague";
  const kpi = (i, label, val, sub, tone = "", icon = "") =>
    `<div class="kpi ${tone} rv" style="--d:${(i * 0.06).toFixed(2)}s"><span class="kpi-ico">${icon}</span>
      <div class="kpi-v" data-count="${Number(val) || 0}">0</div><div class="kpi-l">${label}</div><div class="kpi-s">${sub}</div></div>`;
  root.innerHTML = `
    <div class="dash doctor">
      <header class="dash-head rv">
        <div>
          <span class="eyebrow">Clinician workspace · ${fmt(new Date().toISOString())}</span>
          <h2>Good ${greeting()}, ${esc(name)}</h2>
          <p class="muted">${k.needs_review ?? 0} patient${k.needs_review === 1 ? "" : "s"} need your review${k.complicated ? ` · ${k.complicated} with a reported complication` : ""}.</p>
        </div>
        <div class="dash-actions">
          <button class="btn btn-primary" data-go="assess">+ New assessment</button>
          <button class="btn" data-go="twin">Digital twins</button>
          <button class="btn" data-go="records">Records</button>
        </div>
      </header>

      <section class="kpis">
        ${kpi(0, "Patients under care", k.patients, `${k.assessments_total ?? 0} assessments in total`, "", "<svg class='li-ico' viewBox='0 0 24 24' aria-hidden='true' fill='none' stroke='currentColor' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><path d='M9 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z M2 21a7 7 0 0 1 14 0 M16 5a3.5 3.5 0 0 1 0 7 M22 21a7 7 0 0 0-5-6.7'/></svg>")}
        ${kpi(1, "This week", k.assessments_7d, "assessments in the last 7 days", "", "<svg class='li-ico' viewBox='0 0 24 24' aria-hidden='true' fill='none' stroke='currentColor' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><path d='M4 5h16v15H4z M4 10h16 M8 3v4 M16 3v4'/></svg>")}
        ${kpi(2, "Need review", k.needs_review, "low AI confidence or CL", k.needs_review ? "alert" : "", "<svg class='li-ico' viewBox='0 0 24 24' aria-hidden='true' fill='none' stroke='currentColor' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><path d='M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z M21 21l-5-5'/></svg>")}
        ${kpi(3, "Complications", k.complicated, "rupture, infection or leak reported", k.complicated ? "danger" : "", "<svg class='li-ico' viewBox='0 0 24 24' aria-hidden='true' fill='none' stroke='currentColor' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><path d='M12 3l10 18H2z M12 10v5 M12 18h.01'/></svg>️")}
        ${kpi(4, "Active or transitional", k.active_or_transitional, "need treatment planning", "", "<svg class='li-ico' viewBox='0 0 24 24' aria-hidden='true' fill='none' stroke='currentColor' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><path d='M19 14c1.5-1.5 3-3.2 3-5.2A4.8 4.8 0 0 0 12 7a4.8 4.8 0 0 0-10 1.8c0 2 1.5 3.7 3 5.2L12 21z'/></svg>")}
        ${kpi(5, "CT scans stored", k.ct_scans, "in the secure scan store", "", "<svg class='li-ico' viewBox='0 0 24 24' aria-hidden='true' fill='none' stroke='currentColor' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><path d='M3 7h4l2-3h6l2 3h4v12H3z M12 10a4 4 0 1 0 0 8 4 4 0 0 0 0-8z'/></svg>")}
        ${kpi(6, "PDF reports", k.pdf_reports, "issued to patients", "", "<svg class='li-ico' viewBox='0 0 24 24' aria-hidden='true' fill='none' stroke='currentColor' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><path d='M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z M14 3v5h5'/></svg>")}
        ${kpi(7, "Live QR links", k.live_qr_links, "patient links still valid", "", "<svg class='li-ico' viewBox='0 0 24 24' aria-hidden='true' fill='none' stroke='currentColor' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><path d='M6 11h12v10H6z M8 11V7a4 4 0 0 1 8 0v4'/></svg>")}
      </section>

      <div class="dash-grid">
        <section class="card rv" style="--d:.05s">
          <div class="sec-head"><h3 class="card-h">Triage queue</h3>
            <span class="small muted">most urgent first</span></div>
          ${q.length ? `<div class="tbl-wrap"><table class="dtable"><thead><tr><th>Priority</th><th>Patient</th><th>Stage</th><th>Size</th><th>Last exam</th><th></th></tr></thead><tbody>
            ${q.map((r, i) => `<tr class="row-in" style="--d:${(i * 0.05).toFixed(2)}s">
              <td><span class="pri ${PRI[r.priority][1]}">${PRI[r.priority][0]}</span></td>
              <td><b>${esc(r.patient_code)}</b><div class="small muted">${esc(r.patient_email || "no email")}</div></td>
              <td><span class="stg-pill" style="background:${HEX[r.final_stage] || "#64748B"}">${esc(r.final_stage)}</span>${r.complicated ? ` <span class="small" style="color:#B91C1C"><svg class='li-ico' viewBox='0 0 24 24' aria-hidden='true' fill='none' stroke='currentColor' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><path d='M12 3l10 18H2z M12 10v5 M12 18h.01'/></svg> complication</span>` : ""}</td>
              <td>${r.size_cm ? esc(r.size_cm) + " cm" : "–"}</td>
              <td>${fmt(r.exam_date)}</td>
              <td><button class="btn" data-open="${esc(r.patient_code)}">Open</button></td></tr>`).join("")}
          </tbody></table></div>` : `<div class="empty-note">No patients yet. Run an assessment and confirm it to start the queue.</div>`}
        </section>

        <section class="card rv" style="--d:.12s">
          <div class="sec-head"><h3 class="card-h">Stage mix</h3><span class="small muted">latest exam</span></div>
          ${mix.map((m, i) => `<div class="mix-row" style="--d:${(i * 0.07 + 0.2).toFixed(2)}s">
            <span class="stg-pill" style="background:${HEX[m.stage]}">${m.stage}</span>
            <div class="mix-bar"><i data-w="${((m.patients / top) * 100).toFixed(0)}" style="background:${HEX[m.stage]}"></i></div>
            <span class="mix-n">${m.patients}</span></div>`).join("")}
          <div class="dash-links" style="margin-top:14px"><button class="btn" data-go="graph">Knowledge graph</button> <button class="btn" data-go="explore">3D stages</button></div>
        </section>
      </div>
    </div>`;
  root.querySelectorAll("[data-go]").forEach((b) => (b.onclick = () => go(b.dataset.go)));
  root.querySelectorAll("[data-open]").forEach((b) => (b.onclick = () => openTwin(b.dataset.open)));
  try { const OH = await import("/static/organ_home.js?v=22"); await OH.mountOrganHero(root.querySelector(".dash.doctor") || root, q, ctx); } catch (e) { console.warn("organ hero off", e); }
  if (my !== SEQ) return;
  await renderDoctorPatients(root, ctx, my);
  if (my === SEQ) wireMotion(root);
}

// scroll rv, count-up numbers, bars that grow, and a reading-progress bar
function wireMotion(root) {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let bar = document.getElementById("scroll-progress");
  if (!bar) { bar = document.createElement("div"); bar.id = "scroll-progress"; document.body.appendChild(bar); }
  const onScroll = () => {
    const h = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${h > 0 ? Math.min(1, scrollY / h) : 0})`;
  };
  window.removeEventListener("scroll", wireMotion._onScroll);
  wireMotion._onScroll = onScroll;
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  const countUp = (el) => {
    const end = Number(el.dataset.count) || 0;
    if (still || end === 0) { el.textContent = end; return; }
    const t0 = performance.now(), dur = 900;
    const step = (t) => {
      const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(end * e);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const rv = (el) => {
    el.classList.add("in");
    el.querySelectorAll("[data-count]").forEach(countUp);
    el.querySelectorAll("[data-w]").forEach((i) => (i.style.width = i.dataset.w + "%"));
  };
  const items = [...root.querySelectorAll(".rv, .row-in")];
  if (still || !("IntersectionObserver" in window)) return items.forEach(rv);
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) { rv(en.target); io.unobserve(en.target); }
  }), { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  items.forEach((el) => io.observe(el));
}

/* ============================ PATIENT ============================ */
export async function renderPatient(root, ctx) {
  PATIENT_CTX = ctx;
  document.body.classList.add("pt-dark");
  mountPatientChat(root);
  const { esc, META, HEX, SHORT_PHASE, go, profile } = ctx;
  loading(root);
  const my = ++SEQ;
  let rows, files;
  try { [rows, files] = await Promise.all([S.myReports(), S.patientFiles()]); }
  catch (e) { return fail(root, esc, e); }
  if (my !== SEQ) return;
  const first = (profile.full_name || "").split(" ")[0] || "there";
  if (!rows.length) {
    root.innerHTML = `
      <div class="dash patient">${langSwitch()}
        <div class="pt-hero card">
          <div><span class="eyebrow">Patient portal</span><h2>${t("hello")} ${esc(first)}</h2>
          <p>${t("no_result")}</p>
          <p class="muted small">${t("no_result_sub")}</p></div>
        </div>
        <div class="card"><h3 class="card-h">${t("questions")}</h3><ul class="ask">${t("questions_list").map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>
      </div>`;
    await renderPatientFeatures(root, ctx, my);
    return;
  }
  const twin = S.toTwin(rows[0].patient_code, rows);
  const exams = twin.exams;
  const last = exams[exams.length - 1];
  const st = last.final_stage || last.stage;
  const info = META.stage_info[st] || {};
  const idx = ORDER.indexOf(st);
  const pct = (idx + 1) / ORDER.length;
  const C = 2 * Math.PI * 50;
  const prevStage = exams.length > 1 ? exams[exams.length - 2].final_stage : null;
  const tx = (rows[rows.length - 1].result && rows[rows.length - 1].result.treatment) || { options: [], reason: "" };
  setChatData({ stage: st, info, options: tx.options || [], reports: rows.length });
  const questions = [...t("questions_list")];
  if (["CE1", "CE2", "CE3a", "CE3b"].includes(st)) questions.splice(1, 0, "Is medicine or a procedure the right option for my cyst's size?");
  if (["CE4", "CE5"].includes(st)) questions.splice(1, 0, "Can my cyst be left alone safely?");

  root.innerHTML = `
    <div class="dash patient">${langSwitch()}
      <div class="pt-hero card">
        <div class="ring-wrap">
          <svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="50" fill="none" stroke="var(--line)" stroke-width="10"/>
            <circle cx="60" cy="60" r="50" fill="none" stroke="${HEX[st]}" stroke-width="10" stroke-linecap="round"
              stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C * (1 - pct)).toFixed(1)}"/></svg>
          <div class="ring-t" style="color:${HEX[st]}">${st}<small>${esc(SHORT_PHASE[st] || "")}</small></div>
        </div>
        <div>
          <span class="eyebrow">${t("result_sub")} · ${fmt(last.date)}</span>
          <h2 style="margin:6px 0 4px;color:${HEX[st]}">${esc(stageText(st, info).name)}</h2>
          <p style="font-size:16px;margin:6px 0">${esc(stageText(st, info).plain)}</p>
          <p class="small"><b>What it means:</b> ${esc(info.means || "")}</p>
          ${prevStage && prevStage !== st ? `<p class="small" style="margin-top:8px"><b>${t("change_since")}:</b> ${esc(prevStage)} → ${esc(st)}</p>` : ""}
          <p class="small muted" style="margin-top:8px">Assessed by ${esc(last.doctor || "your doctor")}. Always discuss results with your doctor.</p>
        </div>
      </div>

      <div class="card slim-journey">
        <h3 class="card-h">${t("journey")}</h3>
        <div class="journey">${ORDER.map((s, i) => `<div class="jstep ${s === st ? "on" : i < idx ? "past" : ""}"
          style="${s === st ? `background:${HEX[s]}` : ""}">${s}<span class="jsub">${esc(SHORT_PHASE[s] || "")}</span></div>`).join("")}</div>
        <p class="small muted" style="margin:10px 0 0">${t("journey_help")}</p>
      </div>

      <div class="${exams.length > 1 ? "dash-grid" : "pt-single"}">
        ${exams.length > 1 ? `<div class="card">
          <h3 class="card-h">${t("what_changed")}</h3>
          ${(last.changes || []).map((c) => `<p class="small" style="margin:6px 0">• ${esc(c)}</p>`).join("")}
          <h3 class="card-h" style="margin-top:14px">${t("exam_history")}</h3>
          <div class="hist">${exams.slice().reverse().map((e) => `<div class="hist-row">
            <span class="small muted">${fmt(e.date)}</span>
            <span class="stg-pill" style="background:${HEX[e.final_stage]}">${esc(e.final_stage)}</span>
            <span class="small">${(e.changes || []).map(esc).join(" · ")}</span></div>`).join("")}</div>
        </div>` : ""}
        <div class="card next-card">
          <h3 class="card-h">${t("may_consider")}</h3>
          <div class="treatments">${(tx.options || []).map((o, i) => `<div class="tx ${i === 0 ? "first" : ""}"><span class="n">${i + 1}</span><span>${esc(o)}</span></div>`).join("")}</div>
          <p class="small muted">${esc(tx.reason || "")} Your doctor decides the right option for you.</p>
          <h3 class="card-h" style="margin-top:14px">${t("questions")}</h3>
          <ul class="ask">${questions.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
        </div>
      </div>

      <div class="card">
        <h3 class="card-h">${t("files")}</h3>
        ${files.pdfs.length || files.scans.length ? `<div class="files">
          ${files.pdfs.map((p) => `<div class="file"><b>${t("pdf_report")}</b><div class="small muted">${fmt(p.created_at)}</div>
            ${p.url ? `<a href="${esc(p.url)}" target="_blank" rel="noopener">${t("open_pdf")}</a>` : `<span class="muted">${t("unavailable")}</span>`}</div>`).join("")}
          ${files.scans.map((s) => `<div class="file">${s.url ? `<img src="${esc(s.url)}" alt="CT scan" />` : ""}
            <div class="small muted" style="margin-top:6px">CT scan · ${fmt(s.created_at)}</div></div>`).join("")}
        </div>` : `<p class="muted small">${t("no_files")}</p>`}
      </div>
    </div>`;
  try {
    const OH = await import("/static/organ_home.js?v=22"), hero = root.querySelector(".dash.patient .pt-hero");
    if (hero && my === SEQ && await OH.mountPatientOrgan(hero, { stage: st, segment: (last.case || {}).segment, size: (last.case || {}).size_cm,
      name: stageText(st, info).name, plain: stageText(st, info).plain, color: HEX[st], lang: LANG, esc })) hero.hidden = true;
  } catch (e) { console.warn("patient organ off", e); }
  await renderCareAndMap(root, ctx, last, st, tx, my);
  await renderMyPass(root, my);
  await renderPatientFeatures(root, ctx, my);
  if (my === SEQ) slimPatient(root);
}

// keep the patient home short: map and QR live behind two buttons
function slimPatient(root) {
  const dash = root.querySelector(".dash.patient"); if (!dash || dash.querySelector(".pt-actions")) return;
  const care = root.querySelector(".care-grid"), pass = root.querySelector("#mypass");
  const bar = document.createElement("div"); bar.className = "pt-actions";
  bar.innerHTML = `${pass ? `<button class="btn" data-d="share">Share my report (QR)</button>` : ""}${care ? `<button class="btn" data-d="map">Find a hospital</button>` : ""}`;
  const files = [...dash.querySelectorAll(".card")].pop();
  (files || dash).insertAdjacentElement("afterend", bar);
  const drawer = (el, key) => { if (!el) return; el.classList.add("pt-drawer"); el.hidden = true; el.dataset.drawer = key; bar.insertAdjacentElement("afterend", el); };
  drawer(care, "map"); drawer(pass, "share");
  bar.querySelectorAll("[data-d]").forEach((b) => (b.onclick = () => {
    root.querySelectorAll(".pt-drawer").forEach((d) => { const on = d.dataset.drawer === b.dataset.d && d.hidden; d.hidden = !on; });
    bar.querySelectorAll("[data-d]").forEach((x) => x.classList.toggle("on", x.dataset.d === b.dataset.d && !root.querySelector(`.pt-drawer[data-drawer="${b.dataset.d}"]`).hidden));
    window.dispatchEvent(new Event("resize"));
  }));
}

/* ============================ POINT 2: CARE TEAM + HOSPITAL MAP (patient) ============================ */
const STAGE_NEEDS = { CL: "a confirmatory scan", CE1: "albendazole and drainage planning", CE2: "albendazole and drainage planning",
  CE3a: "albendazole and PAIR or surgery planning", CE3b: "surgery or PAIR planning", CE4: "follow-up imaging", CE5: "follow-up imaging" };
const CAP_NAME = { ultrasound: "Ultrasound", medicine: "Albendazole (physician)", interventional_radiology: "PAIR / drainage",
  hepatobiliary_surgery: "Liver surgery", thoracic_surgery: "Chest surgery", ct_mri: "CT / MRI", emergency: "24x7 emergency" };

function getPosition() {
  return new Promise((resolve) => {
    if (!navigator.geolocation) return resolve(null);
    navigator.geolocation.getCurrentPosition(
      (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => resolve(null),
      { enableHighAccuracy: true, timeout: 6000, maximumAge: 300000 });
  });
}

const escText = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const tel = (n) => (n ? `<a href="tel:${String(n).replace(/[^+\d]/g, "")}">${escText(n)}</a>` : null);

let MAP_CTRL = null;
async function renderCareAndMap(root, ctx, last, st, tx, my) {
  const { esc } = ctx;
  let team = [];
  try { team = await S.myCareTeam(); } catch (e) { console.warn("care team", e); }
  if (my !== SEQ) return;
  const careHtml = team.length ? team.map((d) => {
    const phones = [d.hospital_phone && `${t("hospital_phone")}: ${tel(d.hospital_phone)}`, d.clinic_phone && `${t("clinic_phone")}: ${tel(d.clinic_phone)}`].filter(Boolean);
    return `<div class="team-row">
      <div class="avatar big">${esc((d.doctor_name || "D")[0].toUpperCase())}</div>
      <div class="team-info">
        <b>${esc(d.doctor_name || "Your doctor")}</b>
        <div class="small muted">${esc(d.specialty || "")}${d.city ? " · " + esc(d.city) : ""}</div>
        ${d.hospital_name ? `<div class="small"><b>${esc(d.hospital_name)}</b></div>` : ""}
        ${phones.length ? `<div class="small">${phones.join(" · ")}</div>`
          : `<div class="small muted">${t("no_phone")}</div>`}
        ${d.email ? `<div class="small"><a href="mailto:${esc(d.email)}">${t("email_doctor")} ${esc(d.email)}</a></div>` : ""}
        <div class="small muted">${t("last_exam")}: ${fmt(d.last_exam)}</div>
      </div></div>`;
  }).join("") : `<p class="muted small">${t("no_doctor_linked")}</p>`;

  root.insertAdjacentHTML("beforeend", `
    <div class="dash-grid care-grid">
      <div class="card"><h3 class="card-h">${t("care_team")}</h3>
        <p class="small muted" style="margin-top:0">${t("care_help")}</p>${careHtml}</div>
      <div class="card"><h3 class="card-h">${t("next_step")}</h3>
        <p class="small">${tf("next_step_text", { stage: `<b>${esc(st)}</b>`, need: `<b>${esc(stageText(st).need || "a review with your doctor")}</b>` })}</p>
        <p class="small muted">${t("rank_note")}</p>
        <div class="kpi-s" id="route-why"></div></div>
    </div>
    <div class="card map-card">
      <div class="map-head"><div><h3 class="card-h">${t("hospitals_near")}</h3>
        <p class="small muted" id="map-note">${t("finding_location")}</p></div>
        <button class="btn" id="loc-btn"><svg class='li-ico' viewBox='0 0 24 24' aria-hidden='true' fill='none' stroke='currentColor' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><path d='M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z M12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z'/></svg> Use my location</button></div>
      <div class="map-grid"><div id="pt-map" class="map"></div><div class="hlist" id="hlist"><div class="muted small">${t("loading_hospitals")}</div></div></div>
      <p class="small muted map-foot">${t("map_foot")}</p>
    </div>`);

  const alreadyBy = team.map((d) => d.hospital_name).filter(Boolean);
  const complicated = last.case && String(last.case.complicated || "").toLowerCase() === "yes" ? "yes" : "no";
  const organ = (last.case && last.case.organ && last.case.organ !== "unknown") ? last.case.organ : "liver";
  async function loadRoute(pos) {
    const body = { stage: st, options: tx.options || [], organ, complicated, ...(pos || {}) };
    const r = await fetch("/api/hospitals", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (!r.ok) throw new Error("Could not load hospitals");
    return r.json();
  }
  const pos = await getPosition();
  let route;
  try { route = await loadRoute(pos); }
  catch (e) { $$note("Could not load hospitals: " + e.message); return; }
  draw(route, !!pos);

  $("#loc-btn").onclick = async () => {
    const p = await getPosition();
    if (!p) return $$note("Location was not allowed. Showing hospitals near the campus instead.");
    route = await loadRoute(p); draw(route, true);
  };

  function $(id) { return document.querySelector(id); }
  function $$note(t) { const n = $("#map-note"); if (n) n.textContent = t; }

  function draw(r, precise) {
    const hs = r.hospitals.map((h, i) => ({ ...h, id: "h" + i, has: h.has || [],
      careTeam: alreadyBy.includes(h.name) }));
    $("#route-why").textContent = r.why || "";
    $$note(precise ? `Distances from your location. ${hs.filter((h) => h.match).length} hospitals can deliver what you need.`
      : `Location not shared, so distances are from the campus. Allow location for exact distances.`);
    if (MAP_CTRL) MAP_CTRL.destroy();
    const ctrl = mountMap($("#pt-map"), { user: { lat: r.origin.lat, lng: r.origin.lng, label: r.origin.name },
      hospitals: hs, onSelect: (id) => highlight(id) });
    MAP_CTRL = ctrl;
    setTimeout(() => ctrl.resize(), 150);
    $("#hlist").innerHTML = hs.map((h) => `
      <div class="hrow ${h.match ? "ok" : ""}" data-id="${h.id}">
        <div class="hrow-top"><b>${esc(h.name)}</b><span class="dist">${h.distance_km} km</span></div>
        <div class="small muted">${esc(h.area || "")} · ${esc(h.type || "")}</div>
        <div class="small">${h.match ? `<span class="pill-ok">${t("can_deliver")}</span>` : `<span class="pill-part">${t("missing")}: ${h.missing.map((m) => esc(CAP_NAME[m] || m)).join(", ")}</span>`}
          ${h.careTeam ? ` <span class="pill-care">${t("your_hospital")}</span>` : ""}</div>
        <div class="hrow-actions"><button class="btn" data-show="${h.id}">${t("show_on_map")}</button>
          <a class="btn btn-primary" href="${esc(h.maps)}" target="_blank" rel="noopener">${t("directions")}</a></div>
      </div>`).join("");
    document.querySelectorAll("#hlist [data-show]").forEach((b) => (b.onclick = () => highlight(b.dataset.show)));
  }
  function highlight(id) {
    document.querySelectorAll("#hlist .hrow").forEach((x) => x.classList.toggle("sel", x.dataset.id === id));
    if (MAP_CTRL) MAP_CTRL.select(id);
    const row = document.querySelector(`#hlist .hrow[data-id="${id}"]`);
    if (row) row.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }
}

/* ============================ POINT 2: CONTACT CARD (doctor) ============================ */
export async function renderContact(root, ctx, my) {
  const { esc, profile } = ctx;
  let dir = [];
  try { dir = await S.hospitalDirectory(); } catch (e) { console.warn("hospitals", e); }
  if (my !== SEQ) return;
  const opts = dir.map((h) => `<option value="${esc(h.name)}" ${profile.hospital_name === h.name ? "selected" : ""}>${esc(h.name)}</option>`).join("");
  root.insertAdjacentHTML("beforeend", `
    <div class="card contact-card">
      <div class="row-between"><div><h3 class="card-h">Your contact details for patients</h3>
        <p class="small muted" style="margin:0">Patients see these on their dashboard, so they can call you directly. Leave a field empty if you do not want to share it.</p></div>
        <label class="switch"><input type="checkbox" id="c-visible" ${profile.contact_visible !== false ? "checked" : ""}/> <span>Share with my patients</span></label></div>
      <div class="form-grid">
        <label class="field"><span>Hospital</span><select id="c-hosp"><option value="">Not listed / other</option>${opts}</select></label>
        <label class="field"><span>Hospital name (if not listed)</span><input id="c-hosp-other" value="${esc(profile.hospital_name && !dir.some((h) => h.name === profile.hospital_name) ? profile.hospital_name : "")}" placeholder="e.g. District Hospital" /></label>
        <label class="field"><span>Hospital phone</span><input id="c-hphone" value="${esc(profile.hospital_phone || "")}" placeholder="+91 …" inputmode="tel" /></label>
        <label class="field"><span>Your clinic phone</span><input id="c-cphone" value="${esc(profile.clinic_phone || "")}" placeholder="+91 …" inputmode="tel" /></label>
        <label class="field"><span>City</span><input id="c-city" value="${esc(profile.city || "")}" placeholder="Hyderabad" /></label>
        <label class="field"><span>Specialty</span><input id="c-spec" value="${esc(profile.specialty || "")}" placeholder="Hepatology / hydatid disease" /></label>
      </div>
      <div class="row-between" style="margin-top:10px"><span class="small muted" id="c-status"></span>
        <button class="btn btn-primary" id="c-save">Save contact details</button></div>
    </div>`);
  const status = document.getElementById("c-status");
  document.getElementById("c-save").onclick = async () => {
    const hospSel = document.getElementById("c-hosp").value;
    const hospName = hospSel || document.getElementById("c-hosp-other").value.trim() || null;
    const phone = (v) => (v.trim() || null);
    const fields = {
      hospital_name: hospName,
      hospital_phone: phone(document.getElementById("c-hphone").value),
      clinic_phone: phone(document.getElementById("c-cphone").value),
      city: phone(document.getElementById("c-city").value),
      specialty: phone(document.getElementById("c-spec").value),
      contact_visible: document.getElementById("c-visible").checked,
    };
    try {
      await S.updateMyProfile(fields);
      status.textContent = "Saved. Patients will see the new details on their next visit.";
      status.className = "small ok";
    } catch (e) { status.textContent = e.message; status.className = "small err"; }
  };
}

/* ============================ POINT 3: PATIENT QR PASS ============================ */
const passLink = (token) => `${location.origin}/p/${token}`;

function openModal(html) {
  closeModal();
  const d = document.createElement("div");
  d.className = "modal-wrap"; d.id = "modal";
  d.innerHTML = `<div class="modal" role="dialog" aria-modal="true"><button class="modal-x" aria-label="Close">×</button>${html}</div>`;
  d.addEventListener("click", (e) => { if (e.target === d || e.target.classList.contains("modal-x")) closeModal(); });
  document.body.appendChild(d);
  return d;
}
function closeModal() { document.getElementById("modal")?.remove(); }

function qrBlock(qr, link) {
  return `<div class="qr-box"><img src="${qr}" alt="QR code for this patient" class="qr-img" />
    <div class="qr-link"><code>${escText(link)}</code></div>
    <div class="row-btns"><button class="btn" id="qr-copy">Copy link</button><button class="btn" id="qr-print">Print</button></div></div>`;
}
function wireQrBlock(link) {
  document.getElementById("qr-copy").onclick = async (e) => {
    try { await navigator.clipboard.writeText(link); e.target.textContent = "Copied ✓"; } catch { e.target.textContent = "Copy failed"; }
  };
  document.getElementById("qr-print").onclick = () => window.print();
}

async function passModal(code, email) {
  const d = openModal(`<span class="eyebrow">Patient QR</span><h3 class="card-h">Patient ${escText(code)}</h3>
    <p class="small muted">Making a new code replaces the old one. The patient shows it at visits. Scanning it opens the clinician sign-in, and only a signed-in doctor sees the record. Every view is logged.</p>
    <div id="qr-area"><div class="muted small">Making the code…</div></div>`);
  try {
    const token = await S.createPass(code, email);
    const link = passLink(token);
    const qr = await S.makeQr(link);
    d.querySelector("#qr-area").innerHTML = qrBlock(qr, link);
    wireQrBlock(link);
    refreshPassList();
  } catch (e) {
    d.querySelector("#qr-area").innerHTML = `<p class="err">${escText(e.message)}</p>`;
  }
}

async function renderPasses(root, ctx, my) {
  const { esc } = ctx;
  let list = [];
  try { list = await S.listPasses(); } catch (e) { console.warn("passes", e); }
  if (my !== SEQ) return;
  root.insertAdjacentHTML("beforeend", `
    <div class="card" id="passes-card">
      <div class="row-between"><div><h3 class="card-h">Patient QR codes you issued</h3>
        <p class="small muted" style="margin:0">Each code opens one patient's record after clinician sign-in. Revoke a code if it is lost or a patient stops using it.</p></div></div>
      ${list.length ? `<table class="dtable"><thead><tr><th>Patient</th><th>Issued</th><th>Opened</th><th></th></tr></thead><tbody>
        ${list.map((p) => `<tr><td><b>${esc(p.patient_code)}</b><div class="small muted">${esc(p.patient_email || "")}</div></td>
          <td>${fmt(p.created_at)}</td><td>${p.views || 0}×</td>
          <td><div class="row-btns"><button class="btn" data-showqr="${esc(p.token)}">Show QR</button>
          <button class="btn btn-ghost" data-revoke="${esc(p.token)}">Revoke</button></div></td></tr>`).join("")}
      </tbody></table>` : `<div class="empty-note" style="margin-top:10px">No QR codes yet. Use the QR button on a patient in the triage queue.</div>`}
    </div>`);
  wirePassList(root);
}

function wirePassList(scope) {
  scope.querySelectorAll("[data-showqr]").forEach((b) => (b.onclick = async () => {
    const link = passLink(b.dataset.showqr);
    const d = openModal(`<span class="eyebrow">Patient QR</span><h3 class="card-h">Scan to open the record</h3>
      <div id="qr-area"><div class="muted small">Making the code…</div></div>`);
    try { d.querySelector("#qr-area").innerHTML = qrBlock(await S.makeQr(link), link); wireQrBlock(link); }
    catch (e) { d.querySelector("#qr-area").innerHTML = `<p class="err">${escText(e.message)}</p>`; }
  }));
  scope.querySelectorAll("[data-revoke]").forEach((b) => (b.onclick = async () => {
    if (!confirm("Revoke this QR code? The patient will need a new one from you.")) return;
    try { await S.revokePass(b.dataset.revoke); toastPass("QR code revoked"); refreshPassList(); }
    catch (e) { toastPass(e.message); }
  }));
}

async function refreshPassList() {
  const old = document.getElementById("passes-card");
  if (!old) return;
  const ctx = { esc: escText };
  const tmp = document.createElement("div");
  await renderPasses(tmp, ctx, SEQ);
  const fresh = tmp.querySelector("#passes-card");
  if (fresh) old.replaceWith(fresh);
  // the new card is in the document now; re-wire its buttons
  wirePassList(document.getElementById("passes-card") || document);
}
function toastPass(m) { const t = document.getElementById("toast"); if (!t) return; t.textContent = m; t.hidden = false; clearTimeout(toastPass._t); toastPass._t = setTimeout(() => (t.hidden = true), 2800); }

async function renderMyPass(root, my) {
  let token = null;
  try { token = await S.myPass(); } catch (e) { console.warn("my pass", e); }
  if (my !== SEQ) return;
  let qr = null;
  if (token) { try { qr = await S.makeQr(passLink(token)); } catch (e) { console.warn("qr", e); } }
  root.insertAdjacentHTML("beforeend", `
    <div class="card mypass-card" id="mypass">
      <div class="mypass-qr">${qr ? `<img src="${qr}" alt="Your QR code" />` : `<div class="qr-empty"><svg class='li-ico' viewBox='0 0 24 24' aria-hidden='true' fill='none' stroke='currentColor' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><path d='M6 11h12v10H6z M8 11V7a4 4 0 0 1 8 0v4'/></svg></div>`}</div>
      <div>
        <span class="eyebrow">${t("my_qr")}</span>
        <h3 class="card-h">${token ? t("show_to_doctor") : t("create_qr")}</h3>
        <p class="small">${token
          ? "Your doctor scans this code to open your summary: your stage, history, treatment options, and the hospitals and doctors near you. The clinician must sign in first, and each look is logged."
          : "Create a code to show your doctor at a visit. It opens your summary when your doctor signs in."}</p>
        <div class="row-btns" style="margin-top:8px">
          <button class="btn btn-primary" id="mypass-make">${token ? t("replace_qr") : t("make_qr")}</button>
          ${token ? `<button class="btn" id="mypass-copy">${t("copy_link")}</button>` : ""}
        </div>
        <p class="small muted" id="mypass-msg"></p>
      </div>
    </div>`);
  const make = document.getElementById("mypass-make");
  if (make) make.onclick = async () => {
    make.disabled = true; document.getElementById("mypass-msg").textContent = "Making your code…";
    try { await S.createMyPass(); const home = document.getElementById("mypass"); home.remove(); await renderMyPass(root, SEQ); }
    catch (e) { document.getElementById("mypass-msg").textContent = e.message; make.disabled = false; }
  };
  const copy = document.getElementById("mypass-copy");
  if (copy) copy.onclick = async () => { try { await navigator.clipboard.writeText(passLink(token)); copy.textContent = "Copied ✓"; } catch { copy.textContent = "Copy failed"; } };
}

/* ============================ DOCTOR FEATURES: my patients ============================ */
const tag = (who) => `<span class="role-tag ${who}">${who === "doctor" ? "Doctor" : "Patient"}</span>`;
async function renderDoctorPatients(root, ctx, my) {
  const { esc, profile } = ctx;
  let list = [];
  try { list = await S.myPatients(); } catch (e) { console.warn("my patients", e); }
  if (my !== SEQ) return;
  root.querySelector(".dash").insertAdjacentHTML("beforeend", `
    <section class="card rv feature-block doctor-block" id="doctor-patients" style="--d:.1s">
      <div class="feature-head">${tag("doctor")}<h3 class="card-h">My patients</h3>
        <span class="small muted">linked to your doctor ID (${esc(profile.public_id || "")})</span></div>
      ${list.length ? `<div class="tbl-wrap"><table class="dtable"><thead><tr><th>Patient ID</th><th>Name</th><th>Analyses</th><th>Last exam</th><th>From patient</th><th></th></tr></thead><tbody>
        ${list.map((p, i) => `<tr class="row-in" style="--d:${(i * 0.05).toFixed(2)}s">
          <td><b>${esc(p.public_id)}</b></td><td>${esc(p.full_name || p.email || "")}</td>
          <td>${p.analyses || 0}</td><td>${p.last_exam ? fmt(p.last_exam) : "–"}</td>
          <td>${Number(p.new_updates) ? `<button class="badge-new" data-detail="${esc(p.patient_id)}" data-pid="${esc(p.public_id)}">${p.new_updates} new · view</button>` : `<button class="btn btn-ghost" data-detail="${esc(p.patient_id)}" data-pid="${esc(p.public_id)}">View</button>`}</td>
          <td><div class="row-btns">
            <button class="btn btn-primary" data-assess="${esc(p.patient_id)}" data-pid="${esc(p.public_id)}" data-email="${esc(p.email || "")}">Analyse</button>
            <button class="btn" data-upload="${esc(p.patient_id)}" data-pid="${esc(p.public_id)}">Upload report</button>
          </div></td></tr>`).join("")}
      </tbody></table></div>` : `<div class="empty-note">No patients yet. Patients appear here after they register with your doctor ID (${esc(profile.public_id || "")}).</div>`}
    </section>`);
  const scope = document.getElementById("doctor-patients");
  scope.querySelectorAll("[data-assess]").forEach((b) => (b.onclick = () => {
    sessionStorage.setItem("assessPatient", JSON.stringify({ patient_id: b.dataset.assess, public_id: b.dataset.pid, email: b.dataset.email }));
    ctx.go("assess");
  }));
  scope.querySelectorAll("[data-upload]").forEach((b) => (b.onclick = () => uploadModal(b.dataset.upload, b.dataset.pid, ctx)));
  scope.querySelectorAll("[data-detail]").forEach((b) => (b.onclick = () => patientDetailModal(b.dataset.detail, b.dataset.pid, ctx)));
}

function uploadModal(patientId, publicId, ctx) {
  const d = openModal(`<span class="role-tag doctor">Doctor</span><h3 class="card-h">Upload a report for ${escText(publicId)}</h3>
    <p class="small muted">The patient sees this report on their dashboard straight away.</p>
    <form id="up-form" class="form-stack">
      <label class="field"><span>File (PDF or image)</span><input type="file" id="up-file" accept="application/pdf,image/*" required /></label>
      <label class="field"><span>Type</span><select id="up-type"><option value="ultrasound">Ultrasound</option><option value="ct">CT scan</option><option value="lab">Lab report</option><option value="follow-up">Follow-up</option><option value="other">Other</option></select></label>
      <label class="field"><span>Title</span><input id="up-title" placeholder="e.g. Liver ultrasound, March" /></label>
      <label class="field"><span>Note for the patient (optional)</span><textarea id="up-note" rows="2"></textarea></label>
      <div class="row-btns" style="justify-content:flex-end"><button class="btn btn-primary" type="submit" id="up-go">Upload</button></div>
      <p class="small" id="up-msg"></p>
    </form>`);
  d.querySelector("#up-form").onsubmit = async (e) => {
    e.preventDefault();
    const file = d.querySelector("#up-file").files[0], msg = d.querySelector("#up-msg");
    if (!file) return;
    d.querySelector("#up-go").disabled = true; msg.textContent = "Uploading…";
    try {
      await S.uploadReport({ role: "doctor", patientId, doctorId: ctx.profile.id, file, reportType: d.querySelector("#up-type").value,
        title: d.querySelector("#up-title").value.trim(), note: d.querySelector("#up-note").value.trim() });
      closeModal(); toastPass("Report uploaded for " + publicId);
    } catch (err) { msg.textContent = err.message; d.querySelector("#up-go").disabled = false; }
  };
}

/* ============================ PATIENT FEATURES: my doctor, reports, updates ============================ */
async function renderPatientFeatures(root, ctx, my) {
  const { esc, profile } = ctx;
  let doc = [], reps = [];
  try { [doc, reps] = await Promise.all([S.myDoctor(), S.patientReports()]); } catch (e) { console.warn("patient features", e); }
  if (my !== SEQ) return;
  const d = doc[0];
  setChatData({ doctor: d ? d.full_name || d.public_id : null, reports: reps.length });
  const fromDoctor = reps.filter((r) => r.uploaded_role === "doctor");
  const myUpdates = reps.filter((r) => r.uploaded_role === "patient");
  root.insertAdjacentHTML("beforeend", `
    <section class="feature-block patient-block" id="patient-features">
      <div class="feature-head">${tag("patient")}<h3 class="card-h">${t("doc_section")}</h3>
        <span class="small muted">${t("your_id")}: <b>${esc(profile.public_id || "")}</b></span></div>
      <div class="dash-grid">
        <div class="card">
          <h3 class="card-h">My doctor</h3>
          ${d ? `<div class="team-row"><div class="avatar big">${esc((d.full_name || "D")[0].toUpperCase())}</div>
            <div class="team-info"><b>${esc(d.full_name || "Your doctor")}</b><div class="small muted">Doctor ID ${esc(d.public_id || "")}${d.city ? " · " + esc(d.city) : ""}</div>
            ${d.hospital_name ? `<div class="small">${esc(d.hospital_name)}</div>` : ""}
            ${d.hospital_phone ? `<div class="small">Hospital: <a href="tel:${esc(d.hospital_phone)}">${esc(d.hospital_phone)}</a></div>` : ""}
            ${d.clinic_phone ? `<div class="small">Clinic: <a href="tel:${esc(d.clinic_phone)}">${esc(d.clinic_phone)}</a></div>` : ""}</div></div>`
          : `<p class="muted small">You are not linked to a doctor yet. Register again with your doctor's ID, or ask them to link you.</p>`}
        </div>
        <div class="card">
          <h3 class="card-h">${t("send_update")}</h3>
          <p class="small muted">${t("send_help")}</p>
          ${d ? `<form id="upd-form" class="form-stack">
            <label class="field"><span>File (PDF or image)</span><input type="file" id="upd-file" accept="application/pdf,image/*" required /></label>
            <label class="field"><span>Type</span><select id="upd-type"><option value="follow-up">Follow-up</option><option value="ultrasound">Ultrasound</option><option value="ct">CT scan</option><option value="lab">Lab report</option><option value="other">Other</option></select></label>
            <label class="field"><span>What has changed? (optional)</span><textarea id="upd-note" rows="2" placeholder="e.g. pain on the right side since last week"></textarea></label>
            <div class="row-btns" style="justify-content:flex-end"><button class="btn btn-primary" type="submit" id="upd-go">Send update</button></div>
            <p class="small" id="upd-msg"></p></form>` : `<p class="muted small">Link a doctor first to send updates.</p>`}
        </div>
      </div>
      <div class="card" style="margin-top:14px">
        <h3 class="card-h">${t("from_doctor")}</h3>
        ${fromDoctor.length ? `<div class="files">${fromDoctor.map((r) => `<div class="file"><b>${esc(r.title || r.file_name)}</b>
          <div class="small muted">${esc(r.report_type)} · ${fmt(r.created_at)}</div>${r.note ? `<div class="small">${esc(r.note)}</div>` : ""}
          ${r.url ? `<a href="${esc(r.url)}" target="_blank" rel="noopener">Open</a>` : ""}</div>`).join("")}</div>`
          : `<p class="muted small">${t("no_from_doctor")}</p>`}
      </div>
      <div class="card" style="margin-top:14px">
        <h3 class="card-h">${t("my_updates")}</h3>
        ${myUpdates.length ? `<div class="hist">${myUpdates.map((r) => `<div class="hist-row"><span class="small muted">${fmt(r.created_at)}</span>
          <span class="small">${esc(r.title || r.file_name)}${r.note ? " · " + esc(r.note) : ""}</span>
          <span class="small ${r.seen_by_doctor ? "ok" : "muted"}">${r.seen_by_doctor ? t("seen") : t("not_seen")}</span></div>`).join("")}</div>`
          : `<p class="muted small">${t("no_updates")}</p>`}
      </div>
    </section>`);
  const f = document.getElementById("upd-form");
  if (f && d) f.onsubmit = async (e) => {
    e.preventDefault();
    const file = document.getElementById("upd-file").files[0], msg = document.getElementById("upd-msg");
    if (!file) return;
    document.getElementById("upd-go").disabled = true; msg.textContent = "Sending…";
    try {
      await S.uploadReport({ role: "patient", patientId: profile.id, doctorId: d.doctor_id, file,
        reportType: document.getElementById("upd-type").value, title: "Update: " + file.name, note: document.getElementById("upd-note").value.trim() });
      toastPass("Update sent to your doctor"); ctx.go("home");
    } catch (err) { msg.textContent = err.message; document.getElementById("upd-go").disabled = false; }
  };
}
