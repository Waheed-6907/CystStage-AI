// Living Organ hero for the doctor home: real triage patients placed in their liver segments.
// Falls back silently (returns false) if WebGL is unavailable, leaving the normal dashboard.
import { createOrgan, PHASE_COL, PHASE_OF } from "/static/organ.js?v=21";
import { store } from "/static/store.js";

const CLUE = { wall_visible: "Cyst wall visible", hydatid_sand: "Hydatid sand", septations: "Septations", daughter_cysts: "Daughter cysts",
  detached_membrane: "Detached membrane (water-lily)", solid_matrix: "Solid matrix", ball_of_wool: "Ball-of-wool pattern", multiple_membranes: "Multiple membranes" };
const KEY = ["wall_visible", "daughter_cysts", "detached_membrane", "solid_matrix", "ball_of_wool"];
const PH = { active: "Active", transitional: "Transitional", inactive: "Inactive", undetermined: "Undetermined" };
const CONF = { high: "High", medium: "Medium", low: "Low" };
let current = null;

function webgl() { try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch { return false; } }
function seg(v) {
  if (!v) return null; let s = String(v).toUpperCase().replace(/SEGMENT|SEG\.?|\s/g, "");
  const ar = { "1": "I", "2": "II", "3": "III", "4": "IVA", "5": "V", "6": "VI", "7": "VII", "8": "VIII" }; s = ar[s] || s;
  if (s === "IV") s = "IVA"; return { IVA: "IVa", IVB: "IVb" }[s] || (["I", "II", "III", "V", "VI", "VII", "VIII"].includes(s) ? s : null);
}

export async function mountOrganHero(root, q, ctx) {
  if (current) { current.dispose(); current = null; }
  if (!webgl() || !q.length) return false;
  const { esc, go, openTwin } = ctx;
  // segment + findings for each patient's latest exam (read-only)
  let byCode = {};
  try {
    const codes = q.map((r) => r.patient_code);
    const { data } = await store.sb.from("assessments").select("patient_code,assessment_code,findings,exam_date,created_at")
      .in("patient_code", codes).order("exam_date", { ascending: false }).order("created_at", { ascending: false });
    (data || []).forEach((a) => { if (!byCode[a.patient_code]) byCode[a.patient_code] = a; });
  } catch { byCode = {}; }
  const liver = q.filter((r) => ((byCode[r.patient_code]?.findings?.organ) || "liver").toLowerCase() !== "lung");
  const lungN = q.length - liver.length;
  const pts = liver.map((r) => {
    const f = byCode[r.patient_code]?.findings || {};
    const ev = Object.keys(CLUE).filter((k) => String(f[k]).toLowerCase() === "yes").map((k) => CLUE[k]);
    if (f.calcification && f.calcification !== "none") ev.push(`Calcification: ${f.calcification}`);
    const miss = KEY.filter((k) => String(f[k] ?? "unknown").toLowerCase() === "unknown").map((k) => CLUE[k].toLowerCase());
    return { id: r.patient_code, email: r.patient_email, stage: r.final_stage, size: Number(r.size_cm) || null, segment: seg(f.segment),
      conf: CONF[String(r.ai_confidence || "").toLowerCase()] || r.ai_confidence || "–", review: r.priority <= 2, complicated: r.complicated, ev, miss, date: r.exam_date };
  });
  const review = pts.filter((p) => p.review).length, active = pts.filter((p) => PHASE_OF[p.stage] === "active").length;
  const col = (s) => PHASE_COL[PHASE_OF[s]] || "#B8C2CC";

  const hero = document.createElement("section");
  hero.className = "organ-hero"; hero.innerHTML = `
    <div class="oh-stage"></div><div class="oh-vig"></div>
    <div class="oh-hello"><div class="oh-k">Liver view · ${pts.length} cyst${pts.length === 1 ? "" : "s"}${lungN ? ` · ${lungN} lung not shown` : ""}</div>
      <h2>${review ? `${review} cyst${review === 1 ? "" : "s"} need<br><em>your eyes</em> today.` : `All cysts<br><em>reviewed</em>.`}</h2>
      <p>Each point is a patient’s cyst, placed in its liver segment. Click one to go inside.</p></div>
    <div class="oh-legend">${Object.keys(PH).map((k) => `<span style="color:${PHASE_COL[k]}"><i></i>${PH[k]}</span>`).join("")}</div>
    <div class="oh-stats"><div><b>${pts.length}</b><span>Cysts</span></div><div><b>${review}</b><span>Need review</span></div><div><b>${active}</b><span>Active</span></div></div>
    <button class="oh-tour" title="Presenter tour (P)">▶ Tour urgent cysts <kbd>P</kbd></button>
    <aside class="oh-rail"><h4><span>Triage</span><span>most urgent first</span></h4><div class="oh-rows">
      ${pts.map((p) => `<div class="oh-row" data-id="${esc(p.id)}"><i style="color:${col(p.stage)};background:${col(p.stage)}"></i>
        <div><div class="n">${esc(p.id)}${p.review ? '<span class="rv">REVIEW</span>' : ""}</div>
        <div class="s">${p.segment ? "Segment " + p.segment : "Segment not stated"}${p.size ? " · " + p.size + " cm" : ""} · ${esc(String(p.conf))}</div></div>
        <span class="st" style="color:${col(p.stage)}">${esc(p.stage)}</span></div>`).join("")}</div></aside>
    <svg class="oh-lines"></svg><div class="oh-notes"></div><div class="oh-tag"></div><div class="oh-panel"></div><div class="oh-cap"></div>`;
  root.prepend(hero);

  const tag = hero.querySelector(".oh-tag"), panel = hero.querySelector(".oh-panel"), rail = hero.querySelector(".oh-rail"), cap = hero.querySelector(".oh-cap");
  const notesEl = hero.querySelector(".oh-notes"), linesEl = hero.querySelector(".oh-lines");
  const organ = createOrgan(hero.querySelector(".oh-stage"), {
    onNotes(list) {
      if (!list.length) { notesEl.innerHTML = ""; linesEl.innerHTML = ""; return; }
      const W = hero.clientWidth, maxX = W - 420;
      const placed = list.map((n, i) => { let side = n.x < n.cx ? -1 : 1; if (side < 0 && n.x - 120 < 230) side = 1; else if (side > 0 && n.x + 120 > W - 230) side = -1; const lx = Math.min(maxX, Math.max(30, n.x + side * 120)); const ly = n.y - 40 + i * 6; return { ...n, lx, ly, side }; });
      linesEl.setAttribute("viewBox", `0 0 ${W} ${hero.clientHeight}`);
      linesEl.innerHTML = placed.map((n) => `<circle cx="${n.x}" cy="${n.y}" r="3"/><polyline points="${n.x},${n.y} ${n.lx},${n.ly + 12} ${n.lx + (n.side < 0 ? -6 : 6)},${n.ly + 12}"/>`).join("");
      notesEl.innerHTML = placed.map((n) => `<div class="oh-note" style="left:${n.lx}px;top:${n.ly}px;transform:translateX(${n.side < 0 ? "-100%" : "0"})">${esc(n.label)}</div>`).join("");
    },
    onHover(pt, xy) {
      hero.querySelectorAll(".oh-row").forEach((r) => r.classList.toggle("hl", !!pt && r.dataset.id === pt.id));
      if (!pt) return tag.classList.remove("on");
      tag.style.left = xy.x + "px"; tag.style.top = xy.y + "px";
      tag.innerHTML = `<b style="color:${col(pt.stage)}">${esc(pt.stage)}</b> · ${esc(pt.id)}${pt.segment ? " · Seg " + pt.segment : ""}`; tag.classList.add("on");
    },
    onSelect(pt) {
      tag.classList.remove("on"); hero.classList.toggle("focus", !!pt);
      if (!pt) { panel.classList.remove("on"); rail.classList.remove("away"); return; }
      rail.classList.add("away"); const c = col(pt.stage);
      panel.innerHTML = `<div class="back">← back to liver</div>
        <div class="pid">${esc(pt.id)} · liver${pt.segment ? " · segment " + pt.segment : ""}</div>
        <div class="big"><div><div class="stg" style="color:${c}">${esc(pt.stage)}</div><div class="ph" style="color:${c}">${PH[PHASE_OF[pt.stage]] || ""}</div></div>
          <div class="cf"><span>AI confidence</span><b>${esc(String(pt.conf))}</b></div></div>
        <div class="meta"><div><span>Size</span><b>${pt.size ? pt.size + " cm" : "–"}</b></div><div><span>Segment</span><b>${pt.segment || "–"}</b></div><div><span>Status</span><b>${pt.review ? "Review" : "Confirmed"}</b></div></div>
        ${pt.ev.length ? `<ul class="ev">${pt.ev.slice(0, 4).map((e) => `<li>Report shows <q>${esc(e)}</q></li>`).join("")}</ul>` : `<p class="none">No findings recorded for this exam.</p>`}
        ${pt.complicated ? `<div class="flag red">Complication reported.</div>` : ""}
        ${pt.review && pt.miss.length ? `<div class="flag">Needs your eyes: not reported: ${esc(pt.miss.slice(0, 3).join(", "))}.</div>` : ""}
        <div class="acts"><button class="p" data-twin>Open digital twin</button><button data-assess>New assessment</button></div>`;
      panel.querySelector(".back").onclick = () => { organ.stopTour(); organ.reset(); };
      panel.querySelector("[data-twin]").onclick = () => openTwin(pt.id);
      panel.querySelector("[data-assess]").onclick = () => go("assess");
      panel.classList.add("on");
    },
  });
  organ.setPatients(pts.slice().sort((a, b) => (b.review - a.review)));
  const fit = () => organ.setShift(hero.clientWidth > 1000 ? 60 : 0); fit(); addEventListener("resize", fit);
  hero.querySelectorAll(".oh-row").forEach((r) => (r.onclick = () => { organ.stopTour(); cap.classList.remove("on"); organ.select(r.dataset.id); }));
  const startTour = () => {
    const ids = pts.filter((p) => p.review).map((p) => p.id).slice(0, 4); if (!ids.length) return;
    organ.tour(ids.length ? ids : pts.slice(0, 3).map((p) => p.id), { dwell: 5000, onStep(id, i, n) {
      if (!id) return cap.classList.remove("on");
      const p = pts.find((x) => x.id === id);
      cap.innerHTML = `<span>${i + 1} / ${n}</span> ${esc(id)}: <b style="color:${col(p.stage)}">${esc(p.stage)}</b>${p.review ? ", flagged for review" : ""}`; cap.classList.add("on"); } });
  };
  hero.querySelector(".oh-tour").onclick = startTour;
  const key = (e) => { if (!document.body.contains(hero)) return removeEventListener("keydown", key);
    if (/input|textarea|select/i.test(e.target.tagName)) return;
    if (e.key === "p" || e.key === "P") organ.touring() ? (organ.stopTour(), organ.reset(), cap.classList.remove("on")) : startTour();
    if (e.key === "Escape") { organ.stopTour(); cap.classList.remove("on"); organ.reset(); } };
  addEventListener("keydown", key);
  current = organ;
  return true;
}

/* ======================= PATIENT: "Your liver" (calm, light) ======================= */
const PT_TXT = {
  en: { show: "Show me where", where: "Where your cyst is", inside: "Look inside my cyst", back: "Back to liver", tag: "Your cyst", note: "An illustration built from your report, not your actual scan.", seg: "Segment", noseg: "Segment not stated" },
  hi: { show: "मुझे दिखाएँ कहाँ", where: "आपकी सिस्ट कहाँ है", inside: "मेरी सिस्ट के अंदर देखें", back: "लिवर पर वापस", tag: "आपकी सिस्ट", note: "यह आपकी रिपोर्ट से बना चित्र है, आपका असली स्कैन नहीं।", seg: "सेगमेंट", noseg: "सेगमेंट नहीं बताया गया" },
  te: { show: "ఎక్కడ ఉందో చూపించు", where: "మీ సిస్ట్ ఎక్కడ ఉంది", inside: "నా సిస్ట్ లోపల చూడండి", back: "లివర్‌కు తిరిగి", tag: "మీ సిస్ట్", note: "ఇది మీ రిపోర్ట్ ఆధారంగా చేసిన చిత్రం, మీ అసలు స్కాన్ కాదు.", seg: "సెగ్మెంట్", noseg: "సెగ్మెంట్ చెప్పలేదు" },
  ur: { show: "مجھے دکھائیں کہاں", where: "آپ کا سسٹ کہاں ہے", inside: "میرے سسٹ کے اندر دیکھیں", back: "جگر پر واپس", tag: "آپ کا سسٹ", note: "یہ آپ کی رپورٹ سے بنی تصویر ہے، آپ کا اصل اسکین نہیں۔", seg: "سیگمنٹ", noseg: "سیگمنٹ نہیں بتایا گیا" },
};
let ptCurrent = null;
// patient home card: the drawn liver with their cyst in its segment (the full body lives in My Reports)
export async function mountPatientOrgan(anchor, { stage, segment, size, name, plain, color, lang = "en", esc }) {
  if (ptCurrent) { try { (ptCurrent.dispose || ptCurrent.destroy).call(ptCurrent); } catch {} ptCurrent = null; }
  if (!webgl() || !stage) return false;
  const T = PT_TXT[lang] || PT_TXT.en, sg = seg(segment);
  const card = document.createElement("section");
  card.className = "pt-organ";
  card.innerHTML = `<div class="po-stage"></div>
    <div class="po-copy"><div class="po-k">${T.where} · ${sg ? `${T.seg} ${sg}` : T.noseg}</div>
      <h2 style="color:${color}">${esc(name || stage)}</h2><p>${esc(plain || "")}</p>
      <button class="po-btn">${T.inside}</button><p class="po-note">${T.note}</p></div>
    <svg class="oh-lines po-lines"></svg><div class="po-notes"></div>`;
  anchor.insertAdjacentElement("beforebegin", card);
  const btn = card.querySelector(".po-btn"), notesEl = card.querySelector(".po-notes"), linesEl = card.querySelector(".po-lines");
  let inside = false;
  try {
    const organ = createOrgan(card.querySelector(".po-stage"), {
      onSelect(pt) { inside = !!pt; btn.textContent = inside ? T.back : T.inside; card.classList.toggle("in", inside); },
      onNotes(list) {
        if (!list.length) { notesEl.innerHTML = ""; linesEl.innerHTML = ""; return; }
        const W = card.clientWidth;
        const pl = list.map((n, i) => { let side = n.x < n.cx ? -1 : 1; if (side < 0 && n.x - 120 < 230) side = 1; else if (side > 0 && n.x + 120 > W - 230) side = -1; return { ...n, side, lx: Math.min(W - 30, Math.max(30, n.x + side * 110)), ly: n.y - 36 + i * 6 }; });
        linesEl.setAttribute("viewBox", `0 0 ${W} ${card.clientHeight}`);
        linesEl.innerHTML = pl.map((n) => `<circle cx="${n.x}" cy="${n.y}" r="3"/><polyline points="${n.x},${n.y} ${n.lx},${n.ly + 12}"/>`).join("");
        notesEl.innerHTML = pl.map((n) => `<div class="po-note-tag" style="left:${n.lx}px;top:${n.ly}px;transform:translateX(${n.side < 0 ? "-100%" : "0"})">${esc(n.label)}</div>`).join("");
      },
    });
    organ.setPatients([{ id: "me", stage, segment: sg, size: 16, review: true }]);
    const fit = () => organ.setShift(card.clientWidth > 860 ? Math.round(card.clientWidth * 0.17) : 0); fit(); addEventListener("resize", fit);
    btn.onclick = () => (inside ? organ.reset() : organ.select("me"));
    ptCurrent = organ;
    return true;
  } catch (e) { console.warn("patient liver off", e); card.remove(); return false; }
}

function trackTag(host, tagEl, organ, id, visible, text) {
  tagEl.textContent = text;
  const tick = () => {
    if (!host.isConnected) return;
    const xy = organ.screenOf(id);
    if (xy && visible()) { tagEl.style.left = xy.x + "px"; tagEl.style.top = xy.y + "px"; tagEl.classList.add("on"); } else tagEl.classList.remove("on");
    requestAnimationFrame(tick);
  };
  setTimeout(tick, 2200);
}

/* ======================= 3D Stages hero: real liver, flies into the chosen stage ======================= */
export function createStageViewer(el, { body = false, segment = "VII" } = {}) {
  if (!webgl()) return null;
  const lines = document.createElementNS("http://www.w3.org/2000/svg", "svg"); lines.setAttribute("class", "sv-lines");
  const notes = document.createElement("div"); notes.className = "sv-notes";
  let lastStage = null, ready = false;
  let inside = false;
  const organ = createOrgan(el, {
    body,
    onSelect(pt) { inside = !!pt; if (btn) btn.textContent = inside ? "Back to body" : "Look inside the cyst"; },
    onNotes(list) {
      if (!list.length) { notes.innerHTML = ""; lines.innerHTML = ""; return; }
      const W = el.clientWidth;
      const pl = list.map((n, i) => { let side = n.x < n.cx ? -1 : 1; if (side < 0 && n.x - 120 < 230) side = 1; else if (side > 0 && n.x + 120 > W - 230) side = -1; return { ...n, side, lx: Math.min(W - 24, Math.max(24, n.x + side * 120)), ly: n.y - 40 + i * 8 }; });
      lines.setAttribute("viewBox", `0 0 ${W} ${el.clientHeight}`);
      lines.innerHTML = pl.map((n) => `<circle cx="${n.x}" cy="${n.y}" r="3"/><polyline points="${n.x},${n.y} ${n.lx},${n.ly + 12}"/>`).join("");
      notes.innerHTML = pl.map((n) => `<div class="sv-note" style="left:${n.lx}px;top:${n.ly}px;transform:translateX(${n.side < 0 ? "-100%" : "0"})"></div>`).join("");
      notes.querySelectorAll(".sv-note").forEach((d, i) => (d.textContent = pl[i].label));
    },
  });
  el.append(lines, notes);
  let btn = null, tag = null;
  if (body) {
    btn = document.createElement("button"); btn.className = "sv-btn"; btn.textContent = "Look inside the cyst";
    btn.onclick = () => (inside ? organ.reset() : organ.select("s"));
    tag = document.createElement("div"); tag.className = "body-tag";
    el.append(btn, tag);
    trackTag(el, tag, organ, "s", () => !inside, "Your cyst · liver");
  }
  setTimeout(() => (ready = true), 1600); // let the liver draw in before the first fly-in
  function show(stage, size) {
    organ.setPatients([{ id: "s", stage, segment, size: body ? 16 : size || 6, review: body }]);
    if (body) { if (inside) organ.select("s"); return; } // body view: stay outside until asked
    const go = () => organ.select("s");
    ready ? go() : setTimeout(go, 1700);
  }
  return {
    set({ stage, size }) { if (!stage || stage === lastStage) return; lastStage = stage; show(stage, size); },
    dispose: () => organ.dispose(),
  };
}
