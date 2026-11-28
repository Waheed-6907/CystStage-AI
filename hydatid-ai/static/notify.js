// Pop-up notifications: slide in from the right, a timer bar, click to open, swipe or × to dismiss.
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

let stack = null;
function ensureStack() {
  if (stack && document.body.contains(stack)) return stack;
  stack = document.createElement("div");
  stack.id = "notify-stack";
  stack.setAttribute("role", "status");
  stack.setAttribute("aria-live", "polite");
  document.body.appendChild(stack);
  return stack;
}

// a short two-tone chime; only plays once the user has interacted with the page (browser rule)
let audio = null;
function chime(kind) {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === "suspended") return;
    const t = audio.currentTime;
    [kind === "doctor" ? 880 : 660, kind === "doctor" ? 1174 : 990].forEach((f, i) => {
      const o = audio.createOscillator(), g = audio.createGain();
      o.type = "sine"; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t + i * 0.12);
      g.gain.exponentialRampToValueAtTime(0.12, t + i * 0.12 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.12 + 0.3);
      o.connect(g).connect(audio.destination);
      o.start(t + i * 0.12); o.stop(t + i * 0.12 + 0.32);
    });
  } catch { /* no audio: the visual pop-up still shows */ }
}

const ICON = { doctor: "<svg class='li-ico' viewBox='0 0 24 24' aria-hidden='true' fill='none' stroke='currentColor' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><path d='M19 14c1.5-1.5 3-3.2 3-5.2A4.8 4.8 0 0 0 12 7a4.8 4.8 0 0 0-10 1.8c0 2 1.5 3.7 3 5.2L12 21z'/></svg>", patient: "<svg class='li-ico' viewBox='0 0 24 24' aria-hidden='true' fill='none' stroke='currentColor' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><path d='M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z M14 3v5h5'/></svg>", info: "<svg class='li-ico' viewBox='0 0 24 24' aria-hidden='true' fill='none' stroke='currentColor' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><path d='M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8 M10 21a2 2 0 0 0 4 0'/></svg>" };

// show one pop-up. onOpen runs when the card is clicked
export function notify({ kind = "info", title, body = "", onOpen = null, ttl = 7000, sound = true }) {
  const root = ensureStack();
  const card = document.createElement("div");
  card.className = `nt nt-${kind}`;
  card.innerHTML = `
    <div class="nt-ico">${ICON[kind] || ICON.info}</div>
    <div class="nt-body"><div class="nt-title">${esc(title)}</div>${body ? `<div class="nt-text">${esc(body)}</div>` : ""}
      ${onOpen ? `<div class="nt-cta">Open →</div>` : ""}</div>
    <button class="nt-x" aria-label="Dismiss">×</button>
    <div class="nt-bar"><i style="animation-duration:${ttl}ms"></i></div>`;
  root.prepend(card);
  // keep at most four on screen
  [...root.querySelectorAll(".nt:not(.out)")].slice(4).forEach(close);

  let timer = setTimeout(() => close(card), ttl);
  const pause = () => { clearTimeout(timer); card.classList.add("paused"); };
  const resume = () => { card.classList.remove("paused"); timer = setTimeout(() => close(card), 2500); };
  card.addEventListener("mouseenter", pause);
  card.addEventListener("mouseleave", resume);
  card.querySelector(".nt-x").onclick = (e) => { e.stopPropagation(); close(card); };
  card.addEventListener("click", () => { if (onOpen) { onOpen(); close(card); } });
  if (sound) chime(kind);
  requestAnimationFrame(() => card.classList.add("in"));
  return card;
}

function close(card) {
  if (!card || card.classList.contains("out")) return;
  card.classList.add("out");
  card.addEventListener("animationend", () => card.remove(), { once: true });
  setTimeout(() => card.remove(), 600);
}

// a centred alert for patients: it stays on screen until the patient clicks Open
export function alertModal({ title, body = "", cta = "Open", onOpen = null, kind = "doctor" }) {
  const wrap = document.createElement("div");
  wrap.className = "am-wrap";
  wrap.setAttribute("role", "alertdialog");
  wrap.setAttribute("aria-modal", "true");
  wrap.innerHTML = `
    <div class="am nt-${kind}">
      <div class="am-ico">${ICON[kind] || ICON.info}</div>
      <h3 class="am-title">${esc(title)}</h3>
      ${body ? `<p class="am-text">${esc(body)}</p>` : ""}
      <button class="am-btn" type="button">${esc(cta)}</button>
    </div>`;
  document.body.appendChild(wrap);
  requestAnimationFrame(() => wrap.classList.add("in"));
  chime(kind);
  wrap.querySelector(".am-btn").onclick = () => {
    wrap.classList.add("out");
    setTimeout(() => wrap.remove(), 350);
    if (onOpen) onOpen();
  };
  wrap.querySelector(".am-btn").focus();
  return wrap;
}
