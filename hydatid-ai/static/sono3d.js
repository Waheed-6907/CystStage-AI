// Sonographic digital twin: the cyst is rendered as a 3D ultrasound volume, not an anatomical model.
// A ray-marched speckle field gives echoes from the wall, daughter cysts, hydatid sand, detached
// membranes and calcification, with acoustic shadows behind calcified walls and a live scan sweep.
import * as THREE from "three";
import { OrbitControls } from "/static/vendor/OrbitControls.js";

const STAGES = ["CL", "CE1", "CE2", "CE3a", "CE3b", "CE4", "CE5"];
const FEATURES = {
  CL: ["Anechoic fluid", "No wall echo"],
  CE1: ["Double-line wall", "Hydatid sand"],
  CE2: ["Daughter cysts", "Honeycomb septa"],
  CE3a: ["Detached membrane", "Water-lily sign"],
  CE3b: ["Multiple daughter cysts", "Solid matrix"],
  CE4: ["Solid matrix", "Partial calcification"],
  CE5: ["Egg-shell calcification", "Acoustic shadow"],
};
const TINT = { CL: [0.55, 0.85, 1.0], CE1: [1.0, 0.55, 0.55], CE2: [1.0, 0.7, 0.4], CE3a: [1.0, 0.82, 0.4],
  CE3b: [1.0, 0.7, 0.3], CE4: [0.75, 0.82, 0.9], CE5: [0.9, 0.95, 1.0] };
const SIZE_R = (cm) => (cm ? Math.min(0.78, Math.max(0.34, 0.2 + cm * 0.045)) : 0.5);

const VERT = `
varying vec3 vPos;
void main() {
  vPos = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const FRAG = `
precision highp float;
varying vec3 vPos;
uniform vec3 uCam;
uniform float uStage;
uniform float uR;
uniform float uTime;
uniform float uReveal;
uniform vec3 uTint;

float h(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float vnoise(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = mix(mix(h(i), h(i + vec3(1,0,0)), f.x), mix(h(i + vec3(0,1,0)), h(i + vec3(1,1,0)), f.x), f.y);
  float b = mix(mix(h(i + vec3(0,0,1)), h(i + vec3(1,0,1)), f.x), mix(h(i + vec3(0,1,1)), h(i + vec3(1,1,1)), f.x), f.y);
  return mix(a, b, f.z);
}
float fbm(vec3 p) { return vnoise(p) * 0.5 + vnoise(p * 2.1) * 0.3 + vnoise(p * 4.3) * 0.2; }

// echo strength (x) and acoustic attenuation (y) at a point
vec2 field(vec3 p) {
  float r = length(p);
  float R = uR;
  float w = 0.03;
  float echo = 0.0, absorb = 0.0;
  float isCL = 1.0 - step(0.5, uStage);
  float isCE1 = step(0.5, uStage) * step(uStage, 1.5);
  float isCE2 = step(1.5, uStage) * step(uStage, 2.5);
  float isCE3a = step(2.5, uStage) * step(uStage, 3.5);
  float isCE3b = step(3.5, uStage) * step(uStage, 4.5);
  float isCE4 = step(4.5, uStage) * step(uStage, 5.5);
  float isCE5 = step(5.5, uStage);

  // the wall: a thin echogenic line, a bright double line in CE1, thick and calcified later
  float wallK = 0.55 + 0.35 * isCE1 + 0.55 * isCE4 + 0.9 * isCE5;
  float wall = exp(-pow((r - R) / w, 2.0));
  echo += wall * wallK * (1.0 - isCL * 0.6);
  echo += isCE1 * exp(-pow((r - (R - 0.055)) / 0.018, 2.0)) * 0.7;
  absorb += wall * (isCE4 * 1.2 + isCE5 * 3.2);

  // inside: fluid is dark; hydatid sand settles towards the bottom; membranes float inside
  float inside = step(r, R - w);
  float sandOn = (isCE1 + isCE2);
  float settle = smoothstep(0.1, -0.7, p.y);
  float sand = smoothstep(0.35, 0.85, fbm(p * 13.0 + vec3(0.0, uTime * 0.05, 0.0)));
  echo += inside * sandOn * sand * settle * 0.85;

  // daughter cysts: small echogenic rims around hypoechoic cores
  float count = 5.0 * isCE2 + 8.0 * isCE3b;
  float dOn = isCE2 + isCE3b;
  for (int i = 0; i < 8; i++) {
    float fi = float(i);
    if (fi >= count) break;
    vec3 c = vec3(sin(fi * 2.37 + 0.4), cos(fi * 1.71 + 0.9), sin(fi * 3.13 + 1.7)) * R * 0.55;
    float d = length(p - c) - 0.13 * R;
    echo += dOn * (exp(-d * d * 900.0) * 0.9 + inside * (d < 0.0 ? 0.12 : 0.0));
  }

  // detached laminated membrane (CE3a): a curved sheet across the cavity
  vec3 n = normalize(vec3(0.35, 1.0, 0.25));
  float md = dot(p, n) - 0.22 * R;
  echo += isCE3a * inside * exp(-md * md * 2600.0) * 0.8;

  return vec2(echo, absorb);
}

void main() {
  vec3 rd = normalize(vPos - uCam);
  vec3 p = vPos;
  float dt = 0.018;
  float T = 1.0, I = 0.0;
  for (int k = 0; k < 120; k++) {
    if (abs(p.x) > 1.0 || abs(p.y) > 1.0 || abs(p.z) > 1.0) break;
    vec2 f = field(p);
    float speckle = 0.5 + 0.5 * h(floor(p * 110.0) + floor(uTime * 6.0));
    // a live scan sweep that moves through the volume
    float sweep = exp(-pow((p.y - (fract(uTime * 0.12) * 2.0 - 1.0)) * 16.0, 2.0)) * 0.06;
    I += (f.x * speckle + sweep) * T * dt * 2.1;
    T *= exp(-f.y * dt * 2.2);
    p += rd * dt;
  }
  float v = clamp(I * uReveal, 0.0, 1.0);
  vec3 bg = vec3(0.02, 0.06, 0.12);
  vec3 col = bg + vec3(v * v) * mix(vec3(0.85), uTint, 0.42);
  gl_FragColor = vec4(col, 1.0);
}`;

export function createSonoViewer(el, opts = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  el.appendChild(renderer.domElement);

  const hud = document.createElement("div");
  hud.className = "sono-hud";
  hud.innerHTML = `<div class="sono-scan"></div><div class="sono-chips"></div>`;
  el.appendChild(hud);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 50);
  camera.position.set(0, 0.5, opts.distance || 3.4);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.enablePan = false;
  controls.minDistance = 2.2; controls.maxDistance = 6;
  controls.autoRotate = opts.autoRotate !== false; controls.autoRotateSpeed = 0.9;

  const uniforms = {
    uCam: { value: new THREE.Vector3() },
    uStage: { value: 0 },
    uR: { value: 0.5 },
    uTime: { value: 0 },
    uReveal: { value: 1 },
    uTint: { value: new THREE.Vector3(...TINT.CL) },
  };
  const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms, side: THREE.FrontSide });
  const volume = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), mat);
  scene.add(volume);

  let stageIdx = -1, radius = 0.5, targetR = 0.5, tint = new THREE.Vector3(...TINT.CL), revealT0 = 0;
  let showNotes = opts.notes !== false;

  const chips = () => {
    const box = hud.querySelector(".sono-chips");
    if (!showNotes) { box.innerHTML = ""; return; }
    box.innerHTML = FEATURES[STAGES[Math.max(0, stageIdx)]].map((f, i) => `<span style="animation-delay:${i * 0.12}s">${f}</span>`).join("");
  };

  function setStage(stage, sizeCm) {
    targetR = SIZE_R(sizeCm);
    const idx = Math.max(0, STAGES.indexOf(stage));
    if (idx !== stageIdx) {
      stageIdx = idx;
      uniforms.uStage.value = idx;
      tint.set(...(TINT[stage] || TINT.CL));
      uniforms.uReveal.value = 0;
      revealT0 = performance.now();
      chips();
    }
  }
  function setSize(cm) { targetR = SIZE_R(cm); }
  function setXray() { /* the sonographic view is always see-through */ }
  function setNotes(on) { showNotes = on; hud.style.display = on ? "" : "none"; chips(); }

  function resize() {
    const w = el.clientWidth, hgt = el.clientHeight; if (!w || !hgt) return;
    renderer.setSize(w, hgt, false);
    renderer.domElement.style.width = "100%"; renderer.domElement.style.height = "100%";
    camera.aspect = w / hgt; camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(el); resize();

  let visible = true; new IntersectionObserver((e) => (visible = e[0].isIntersecting)).observe(el);
  const inv = new THREE.Matrix4(), t0 = performance.now();
  renderer.setAnimationLoop(() => {
    if (!visible || !el.offsetParent) return;
    controls.update();
    radius += (targetR - radius) * 0.12;
    uniforms.uR.value = radius;
    uniforms.uTime.value = (performance.now() - t0) / 1000;
    uniforms.uTint.value.lerp(tint, 0.1);
    if (uniforms.uReveal.value < 1) uniforms.uReveal.value = Math.min(1, (performance.now() - revealT0) / 900);
    inv.copy(volume.matrixWorld).invert();
    uniforms.uCam.value.copy(camera.position).applyMatrix4(inv);
    renderer.render(scene, camera);
  });

  chips();
  return { setStage, setSize, setXray, setNotes, controls, destroy: () => { renderer.setAnimationLoop(null); renderer.dispose(); el.innerHTML = ""; } };
}
