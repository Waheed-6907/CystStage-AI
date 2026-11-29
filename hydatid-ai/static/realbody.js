// One realistic body view for every panel (location, close-up, what-if, home, sign-in).
// Wraps the anatomical viewer (NIH liver and lung models, real lighting and shadows), remembers the last
// settings so a partial update such as { size } keeps the current stage and organ, and adds a zoom
// sequence: whole body, then organ, then cyst, with Body / Organ / Cyst buttons and an automatic tour.
import { createAnatomyViewer, bodyModelReady } from "/static/anatomy3d.js?v=21";

export function createRealBody(el, opts = {}) {
  const view = createAnatomyViewer(el, { distance: opts.distance || 4.4, onPick: opts.onPick, body: true });
  const cur = { organ: opts.organ || "liver", stage: opts.stage || "CE1", size: opts.size || 5,
    segment: opts.segment || null, lobe: opts.lobe || null, depth: opts.depth || "central" };
  const push = () => view.set({ ...cur });
  push();

  // a loading note instead of a black box while the body model downloads
  if (!bodyModelReady()) {
    const load = document.createElement("div"); load.className = "body-loading"; load.textContent = "Loading 3D body…";
    el.appendChild(load);
    const off = () => { load.classList.add("done"); setTimeout(() => load.remove(), 500); };
    document.addEventListener("body-model-ready", off, { once: true });
    if (bodyModelReady()) off();
  }

  // zoom controls, drawn over the 3D view
  const ctl = document.createElement("div");
  ctl.className = "zoom-ctl";
  ctl.innerHTML = `<button data-z="body">Body</button><button data-z="organ">Organ</button><button data-z="cyst">Cyst</button><button data-z="tour" class="tour">▶ Tour</button>`;
  el.appendChild(ctl);
  ctl.querySelectorAll("button").forEach((b) => (b.onclick = (e) => {
    e.stopPropagation();
    ctl.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b));
    if (b.dataset.z === "tour") view.tour(); else view.zoomTo(b.dataset.z);
  }));

  // play the tour the first time the panel scrolls into view
  let played = false;
  const io = new IntersectionObserver((entries) => {
    if (played || !entries[0].isIntersecting) return;
    played = true; io.disconnect();
    setTimeout(() => view.tour(), 300);
  }, { threshold: 0.35 });
  io.observe(el);

  return {
    set(patch = {}) { Object.assign(cur, patch); push(); },
    setStage(stage, size) { Object.assign(cur, { stage, ...(size ? { size } : {}) }); push(); },
    setSlice: view.setSlice,
    zoomTo: view.zoomTo,
    tour: view.tour,
    destroy: () => { io.disconnect(); view.destroy(); },
  };
}
