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

const ICON = { doctor: "🩺", patient: "📄", info: "🔔" };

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
