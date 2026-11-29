// Living Organ: the doctor's home as a real liver, every patient's cyst a glowing point. Click to fly in.
import * as THREE from "three";
import { OrbitControls } from "/static/vendor/OrbitControls.js";
import { STLLoader } from "/static/vendor/STLLoader.js";
import { SEG_SEEDS } from "/static/anatomy3d.js?v=21";
import * as CYST from "/static/cyst3d.js?v=3";

export const PHASE_COL = { active: "#FF5A4E", transitional: "#FFB020", inactive: "#4C8DFF", undetermined: "#B8C2CC" };
export const PHASE_OF = { CL: "undetermined", CE1: "active", CE2: "active", CE3a: "transitional", CE3b: "transitional", CE4: "inactive", CE5: "inactive" };

function glowTex() {
  const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d");
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.18, "rgba(255,255,255,.85)"); r.addColorStop(0.45, "rgba(255,255,255,.18)"); r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
}
function fresnelMat(rim, deep, base = 0.04, power = 2.6, strength = 0.9) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.FrontSide,
    uniforms: { rim: { value: new THREE.Color(rim) }, deep: { value: new THREE.Color(deep) }, fade: { value: 1 }, t: { value: 0 }, scanY: { value: 9 } },
    vertexShader: `varying vec3 vN; varying vec3 vV; varying vec3 vP;
      void main(){ vec4 wp = modelMatrix*vec4(position,1.); vP = wp.xyz; vN = normalize(mat3(modelMatrix)*normal); vV = normalize(cameraPosition-wp.xyz); gl_Position = projectionMatrix*viewMatrix*wp; }`,
    fragmentShader: `uniform vec3 rim; uniform vec3 deep; uniform float fade; uniform float scanY; varying vec3 vN; varying vec3 vV; varying vec3 vP;
      void main(){ float f = pow(1.-abs(dot(normalize(vN),normalize(vV))), ${power.toFixed(2)});
        float scan = exp(-pow((vP.y-scanY)*14.,2.))*.9;
        vec3 col = mix(deep, rim, f) + rim*scan;
        float a = (${base.toFixed(3)} + ${strength.toFixed(2)}*f + scan*.6)*fade;
        gl_FragColor = vec4(col, a); }`,
  });
}

export function createOrgan(el, { onSelect, onHover, onNotes, theme = "dark", body = false } = {}) {
  const LIGHT = theme === "light";
  const W = () => el.clientWidth, H = () => el.clientHeight;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(W(), H()); renderer.localClippingEnabled = true; el.appendChild(renderer.domElement);
  const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2(LIGHT ? 0xf4efe8 : 0x05070a, LIGHT ? 0.05 : 0.08);
  const HOME = body ? new THREE.Vector3(0.7, 0.5, 15.5) : new THREE.Vector3(0.35, 0.45, 4.3);
  const HOME_T = body ? new THREE.Vector3(0.35, 0.0, 0) : new THREE.Vector3(0, 0, 0);
  const cam = new THREE.PerspectiveCamera(36, W() / H(), 0.01, 100); cam.position.copy(HOME);
  const ctl = new OrbitControls(cam, renderer.domElement);
  ctl.enableDamping = true; ctl.dampingFactor = 0.06; ctl.autoRotate = true; ctl.autoRotateSpeed = body ? 0.35 : 0.55; ctl.minDistance = 0.5; ctl.maxDistance = body ? 22 : 8; ctl.target.copy(HOME_T); ctl.enablePan = false;
  scene.background = new THREE.Color(LIGHT ? 0xf4efe8 : 0x05070a);
  scene.add(new THREE.AmbientLight(0xffffff, 0.25));
  const key = new THREE.HemisphereLight(0xffffff, 0x334155, 0.9); scene.add(key);
  const spot = new THREE.PointLight(0xffe2d6, 1.2, 3); scene.add(spot);
  // bloom (optional): loaded lazily, switched off automatically if the GPU struggles
  let composer = null, bloomOn = false;
  if (!LIGHT) Promise.all([import("/static/vendor/postprocessing/EffectComposer.js"), import("/static/vendor/postprocessing/RenderPass.js"),
    import("/static/vendor/postprocessing/UnrealBloomPass.js"), import("/static/vendor/postprocessing/OutputPass.js")])
    .then(([E, R, U, O]) => {
      composer = new E.EffectComposer(renderer); composer.setPixelRatio(Math.min(devicePixelRatio, 1.5)); composer.setSize(W(), H());
      composer.addPass(new R.RenderPass(scene, cam));
      composer.addPass(new U.UnrealBloomPass(new THREE.Vector2(W(), H()), 0.55, 0.45, 0.62));
      composer.addPass(new O.OutputPass()); bloomOn = true;
    }).catch((e) => console.warn("bloom off", e));
  let fpsN = 0, fpsT0 = performance.now(), fpsChecked = false;

  const root = new THREE.Group(); scene.add(root);
  // holographic body: lathe torso + neck + head + spine, no model download. The liver sits in the right upper abdomen.
  if (body) {
    const prof = [[0.0, -3.3], [1.2, -3.25], [1.32, -2.7], [1.18, -1.7], [1.04, -0.95], [1.12, -0.1], [1.3, 0.9], [1.5, 1.8], [1.48, 2.35], [1.05, 2.68], [0.42, 2.85], [0.33, 3.05], [0.34, 3.3], [0.0, 3.32]]
      .map(([r, y]) => new THREE.Vector2(r, y));
    const torsoGeo = new THREE.LatheGeometry(prof, 64);
    const bodyMat = fresnelMat("#9FD8FF", "#06121E", 0.015, 2.0, 0.55);
    const bodyG = new THREE.Group();
    const torso = new THREE.Mesh(torsoGeo, bodyMat); torso.scale.set(1, 1, 0.62); bodyG.add(torso);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.56, 48, 32), bodyMat); head.position.y = 3.85; head.scale.set(0.92, 1.12, 1); bodyG.add(head);
    const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 6.2, 12), new THREE.MeshBasicMaterial({ color: 0x9fd8ff, transparent: true, opacity: 0.12, depthWrite: false }));
    spine.position.set(0, -0.1, -0.5); bodyG.add(spine);
    for (let i = 0; i < 7; i++) { // faint ribs
      const y = 1.9 - i * 0.34, r = 1.28 - Math.abs(i - 2.5) * 0.05;
      const rib = new THREE.Mesh(new THREE.TorusGeometry(r, 0.012, 6, 64, Math.PI * 1.55), new THREE.MeshBasicMaterial({ color: 0x9fd8ff, transparent: true, opacity: 0.16, depthWrite: false }));
      rib.rotation.set(Math.PI / 2, 0, Math.PI * 0.22); rib.scale.set(1, 0.62, 1); rib.position.set(0, y, -0.05); bodyG.add(rib);
    }
    bodyG.position.set(0.35, -0.55, 0); // liver (origin) ends up in the right upper abdomen
    root.add(bodyG);
  }
  const shell = LIGHT ? fresnelMat("#D9705C", "#F6DDD3", 0.12, 1.8, 0.75) : fresnelMat("#FFB4A2", "#2A0B08", 0.05, 2.4, 0.95);
  const inner = new THREE.MeshBasicMaterial({ color: LIGHT ? 0xf0b4a4 : 0x5a1a14, transparent: true, opacity: LIGHT ? 0.28 : 0.16, depthWrite: false, side: THREE.BackSide });
  // dust: drifting particles in a shell around the organ
  const dustN = 900, dp = new Float32Array(dustN * 3);
  for (let i = 0; i < dustN; i++) { const r = 1.6 + Math.random() * 2.2, a = Math.random() * 6.28, b = Math.acos(2 * Math.random() - 1); dp.set([r * Math.sin(b) * Math.cos(a), r * Math.cos(b) * 0.7, r * Math.sin(b) * Math.sin(a)], i * 3); }
  const dg = new THREE.BufferGeometry(); dg.setAttribute("position", new THREE.BufferAttribute(dp, 3));
  const DOT = glowTex();
  const dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: LIGHT ? 0xc7a596 : 0x8fb3c9, size: 0.03, map: DOT, transparent: true, opacity: LIGHT ? 0.35 : 0.5, depthWrite: false, blending: LIGHT ? THREE.NormalBlending : THREE.AdditiveBlending }));
  scene.add(dust);
  // floor ring
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.55, 1.56, 128), new THREE.MeshBasicMaterial({ color: LIGHT ? 0xcfc3b6 : 0x3a5566, transparent: true, opacity: 0.5, side: THREE.DoubleSide }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = -0.85; scene.add(ring);
  const ring2 = ring.clone(); ring2.scale.setScalar(1.35); ring2.material = ring.material.clone(); ring2.material.opacity = 0.22; scene.add(ring2);

  let liverMesh = null, liverGeo = null, sparkle = null, loadedAt = -1; const clock = new THREE.Clock();
  new STLLoader().load("/static/models/liver-male-nih.stl", (geo) => {
    geo.computeBoundingBox();
    const bb = geo.boundingBox, size = bb.getSize(new THREE.Vector3()), c = bb.getCenter(new THREE.Vector3());
    const order = [0, 1, 2].sort((a, b) => [size.x, size.y, size.z][b] - [size.x, size.y, size.z][a]);
    const k = 1.9 / size.x, p = geo.attributes.position, n = p.count, v = new THREE.Vector3(), out = new Float32Array(n * 3), sub = [c.x, c.y, c.z];
    for (let i = 0; i < n; i++) { v.fromBufferAttribute(p, i); const s = [v.x - sub[0], v.y - sub[1], v.z - sub[2]];
      out[i * 3] = s[order[0]] * k * -1; out[i * 3 + 1] = s[order[2]] * k; out[i * 3 + 2] = s[order[1]] * k; }
    liverGeo = new THREE.BufferGeometry(); liverGeo.setAttribute("position", new THREE.BufferAttribute(out, 3)); liverGeo.computeVertexNormals();
    liverMesh = new THREE.Mesh(liverGeo, shell); root.add(liverMesh); root.add(new THREE.Mesh(liverGeo, inner));
    // surface sparkle: a sparse point cloud on the organ surface
    const step = Math.max(1, Math.floor(n / 4000)), sp = [];
    for (let i = 0; i < n; i += step) sp.push(out[i * 3], out[i * 3 + 1], out[i * 3 + 2]);
    const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.Float32BufferAttribute(sp, 3));
    sparkle = new THREE.Points(sg, new THREE.PointsMaterial({ color: LIGHT ? 0xd9705c : 0xffc4b5, size: 0.018, map: DOT, transparent: true, opacity: 0, depthWrite: false, blending: LIGHT ? THREE.NormalBlending : THREE.AdditiveBlending })); root.add(sparkle);
    loadedAt = clock.getElapsedTime();
    el.classList.add("loaded");
  });

  // ---- patient cysts ----
  const tex = glowTex(), pins = [];
  const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
  function setPatients(list) {
    pins.forEach((p) => root.remove(p.g)); pins.length = 0;
    list.forEach((pt, i) => {
      const seed = SEG_SEEDS[pt.segment] || [(i % 3 - 1) * 0.45, ((i * 7) % 5 - 2) * 0.08, 0.05];
      const jitter = [(Math.sin(i * 12.9) * 0.06), (Math.cos(i * 7.3) * 0.05), (Math.sin(i * 3.1) * 0.05)];
      const pos = new THREE.Vector3(seed[0] + jitter[0], seed[1] + jitter[1], seed[2] + jitter[2]);
      const col = new THREE.Color(PHASE_COL[PHASE_OF[pt.stage]] || "#fff");
      const g = new THREE.Group(); g.position.copy(pos);
      const s = 0.016 + Math.min(pt.size || 5, 14) * 0.0018;
      const core = new THREE.Mesh(new THREE.SphereGeometry(s, 24, 16), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.95, depthTest: false }));
      const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: col, transparent: true, opacity: 0.85, depthTest: false, blending: LIGHT ? THREE.NormalBlending : THREE.AdditiveBlending }));
      glow.scale.setScalar(s * 7);
      g.add(glow, core); core.renderOrder = glow.renderOrder = 10;
      let halo = null;
      if (pt.review) { halo = new THREE.Mesh(new THREE.RingGeometry(s * 1.6, s * 1.75, 48), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.8, depthTest: false, side: THREE.DoubleSide })); halo.renderOrder = 11; g.add(halo); }
      root.add(g); pins.push({ g, core, glow, halo, pt, base: s * 7, phase: i * 0.7, order: i });
    });
  }
  let hover = null, focus = null;
  function pick(e) {
    const r = renderer.domElement.getBoundingClientRect(); mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(mouse, cam); ray.params.Points = { threshold: 0 };
    const hit = ray.intersectObjects(pins.map((p) => p.glow), false)[0];
    return hit ? pins.find((p) => p.glow === hit.object) : null;
  }
  renderer.domElement.addEventListener("pointermove", (e) => {
    const p = pick(e); if (p !== hover) { hover = p; renderer.domElement.style.cursor = p ? "pointer" : "grab"; onHover && onHover(p ? p.pt : null, p ? screenOf(p) : null); }
    else if (p && onHover) onHover(p.pt, screenOf(p));
  });
  const par = { x: 0, y: 0 };
  renderer.domElement.addEventListener("pointermove", (e) => { const r = renderer.domElement.getBoundingClientRect(); par.x = (e.clientX - r.left) / r.width - 0.5; par.y = (e.clientY - r.top) / r.height - 0.5; });
  renderer.domElement.addEventListener("click", (e) => { const p = pick(e); if (p) select(p.pt.id); });
  function screenOf(p) { const v = new THREE.Vector3(); p.g.getWorldPosition(v); v.project(cam); return { x: (v.x + 1) / 2 * W(), y: (1 - v.y) / 2 * H() }; }

  // ---- camera flight ----
  let flight = null;
  function flyTo(target, camPos, ms = 1300) {
    flight = { t0: performance.now(), ms, fromC: cam.position.clone(), toC: camPos, fromT: ctl.target.clone(), toT: target };
  }
  const ease = (t) => 1 - Math.pow(1 - t, 4);
  let inner3d = null;
  function clearInner() { if (inner3d) { root.remove(inner3d.g); inner3d = null; } onNotes && onNotes([]); }
  function showInner(p) {
    clearInner();
    try {
      if (!CYST.buildStage) return; const built = CYST.buildStage(p.pt.stage), g = built.group; const k = 0.072 * Math.min(1.3, Math.max(0.8, (p.pt.size || 6) / 6));
      const holder = new THREE.Group(); holder.add(g); holder.position.copy(p.g.position); holder.scale.setScalar(0.0001);
      root.add(holder); inner3d = { g: holder, k, t0: clock.getElapsedTime(), anim: built.anim || [], notes: built.notes || [], inner: g };
    } catch (e) { console.warn("stage model off", e); }
  }
  function select(id) {
    const p = pins.find((q) => q.pt.id === id); if (!p) return;
    focus = p; ctl.autoRotate = false;
    const w = new THREE.Vector3(); p.g.getWorldPosition(w);
    const dir = cam.position.clone().sub(ctl.target).normalize();
    flyTo(w, w.clone().add(dir.multiplyScalar(0.62)).add(new THREE.Vector3(0, 0.1, 0)));
    showInner(p); spot.position.copy(w).add(new THREE.Vector3(0.3, 0.4, 0.5));
    shell.uniforms.fade.value = 1; onSelect && onSelect(p.pt);
  }
  function reset() { clearInner(); focus = null; flyTo(HOME_T.clone(), HOME.clone(), 1300); setTimeout(() => (ctl.autoRotate = true), 1200); onSelect && onSelect(null); }

  let shift = 0;
  function applyShift() { cam.setViewOffset(W() + shift * 2, H(), shift * 2, 0, W(), H()); cam.updateProjectionMatrix(); }
  let raf;
  (function loop() {
    raf = requestAnimationFrame(loop);
    const t = clock.getElapsedTime();
    if (flight) { const k = Math.min(1, (performance.now() - flight.t0) / flight.ms), e = ease(k);
      cam.position.lerpVectors(flight.fromC, flight.toC, e); ctl.target.lerpVectors(flight.fromT, flight.toT, e); if (k >= 1) flight = null; }
    shell.uniforms.scanY.value = Math.sin(t * 0.45) * 0.75;
    const since = loadedAt < 0 ? -1 : t - loadedAt;
    const intro = since < 0 ? 0 : Math.min(1, since / 1.6);
    shell.uniforms.fade.value += (((focus ? 0.45 : 1) * intro) - shell.uniforms.fade.value) * 0.06;
    if (sparkle) sparkle.material.opacity = 0.6 * Math.min(1, Math.max(0, since / 2.2));
    dust.rotation.y = t * 0.02; ring.rotation.z = t * 0.05;
    pins.forEach((p) => {
      const ig = since < 0 ? 0 : Math.min(1, Math.max(0, (since - 1.2 - p.order * 0.28) / 0.45));
      const on = !focus || focus === p, hv = hover === p;
      const pulse = 1 + Math.sin(t * 2.2 + p.phase) * 0.12;
      p.glow.scale.setScalar(p.base * pulse * (hv || focus === p ? 1.45 : 1) * (0.001 + ig * (1 + (1 - ig) * 1.5)));
      p.core.scale.setScalar(0.001 + ig);
      p.glow.material.opacity += ((on ? 0.85 : 0.12) * ig - p.glow.material.opacity) * 0.1;
      p.core.material.opacity += ((on ? 0.95 : 0.2) - p.core.material.opacity) * 0.1;
      if (p.halo) { const k = (t * 0.8 + p.phase) % 1; p.halo.scale.setScalar(1 + k * 1.3); p.halo.material.opacity = (1 - k) * (on ? 0.8 : 0.1) * ig; p.halo.lookAt(cam.position); }
    });
    // parallax tilt from the mouse when idle
    const tx = focus ? 0 : par.y * 0.1, ty = focus ? 0 : par.x * 0.14;
    root.rotation.x += (tx - root.rotation.x) * 0.04; root.rotation.z += (-ty * 0.3 - root.rotation.z) * 0.04;
    if (inner3d) { const k = Math.min(1, (t - inner3d.t0 - 0.6) / 0.9); const e = k <= 0 ? 0 : 1 - Math.pow(1 - k, 3);
      inner3d.g.scale.setScalar(0.0001 + inner3d.k * e); inner3d.g.rotation.y = t * 0.35; inner3d.anim.forEach((f) => { try { f(t); } catch {} });
      if (focus) { focus.core.material.opacity = 1 - e; focus.glow.material.opacity = 0.85 * (1 - e); if (focus.halo) focus.halo.visible = e < 0.5; }
      if (onNotes) { const v = new THREE.Vector3(), cen = new THREE.Vector3(); inner3d.g.getWorldPosition(cen); cen.project(cam);
        const cx = (cen.x + 1) / 2 * W(), cy = (1 - cen.y) / 2 * H();
        onNotes(e < 0.95 ? [] : inner3d.notes.slice(0, 3).map((n) => { v.copy(n.pos); inner3d.inner.localToWorld(v); v.project(cam);
          return { label: n.label, x: (v.x + 1) / 2 * W(), y: (1 - v.y) / 2 * H(), cx, cy, front: v.z < 1 }; })); } }
    ctl.update();
    if (composer && bloomOn) composer.render(); else renderer.render(scene, cam);
    if (!fpsChecked) { fpsN++; const dt = performance.now() - fpsT0;
      if (dt > 3500) { fpsChecked = true; const fps = fpsN * 1000 / dt; if (fps < 32 && bloomOn) { bloomOn = false; console.info("bloom auto-off, fps", fps.toFixed(0)); } } }
  })();
  const fitSize = () => { if (!el.isConnected || !W() || !H()) return; cam.aspect = W() / H(); applyShift(); renderer.setSize(W(), H()); composer && composer.setSize(W(), H()); };
  addEventListener("resize", fitSize);
  try { new ResizeObserver(fitSize).observe(el); } catch {}
  let tourT = null;
  function tour(ids, { dwell = 4500, onStep } = {}) {
    stopTour(); let i = 0;
    const step = () => { if (i >= ids.length) { stopTour(); reset(); onStep && onStep(null); return; }
      select(ids[i]); onStep && onStep(ids[i], i, ids.length); i++; tourT = setTimeout(step, dwell); };
    step();
  }
  function stopTour() { clearTimeout(tourT); tourT = null; }
  return { tour, stopTour, touring: () => !!tourT, dispose() { cancelAnimationFrame(raf); renderer.dispose(); renderer.domElement.remove(); }, setShift(px) { shift = px; applyShift(); }, setPatients, select, reset, screenOf: (id) => { const p = pins.find((q) => q.pt.id === id); return p ? screenOf(p) : null; } };
}
