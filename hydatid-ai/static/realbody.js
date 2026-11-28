// One realistic body view for every panel (location, close-up, what-if, home, sign-in).
// Wraps the anatomical viewer (NIH liver and lung models, real lighting and shadows) and remembers the last
// settings, so a partial update such as { size } keeps the current stage and organ.
import { createAnatomyViewer } from "/static/anatomy3d.js";

export function createRealBody(el, opts = {}) {
  const view = createAnatomyViewer(el, { distance: opts.distance || 4.4, onPick: opts.onPick });
  const cur = { organ: opts.organ || "liver", stage: opts.stage || "CE1", size: opts.size || 5,
    segment: opts.segment || "VII", lobe: opts.lobe || "RLL", depth: opts.depth || "central" };
  const push = () => view.set({ ...cur });
  push();
  return {
    set(patch = {}) { Object.assign(cur, patch); push(); },
    setStage(stage, size) { Object.assign(cur, { stage, ...(size ? { size } : {}) }); push(); },
    setSlice: view.setSlice,
    destroy: view.destroy,
  };
}
