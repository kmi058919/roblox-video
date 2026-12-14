// LoopFarm kit: reusable blocky ("brick game") diorama toolkit.
// Every frame is a pure function of t: episodes build the scene once, then
// update(t) sets all state from t. No clocks, no Math.random at frame time.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
export { THREE };

export const W = 1080, H = 1920;

// ---------- math / timing ----------
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, x) => a + (b - a) * x;
export const sm = x => { x = clamp(x); return x * x * (3 - 2 * x); };
export const span = (t, a, b) => clamp((t - a) / (b - a)); // 0..1 progress
export const easeOutBack = x => { x = clamp(x); const c = 1.9; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };
/** pop-in scale: 0 before t0, overshoot, then 1; optional pop-out at t1 */
export function popScale(t, t0, t1 = Infinity, d = 0.35) {
  if (t < t0 || t > t1 + d) return 0;
  if (t > t1) return 1 - sm((t - t1) / d);
  return easeOutBack((t - t0) / d);
}
export function mulberry(seed) {
  return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let r = Math.imul(seed ^ seed >>> 15, 1 | seed);
    r = r + Math.imul(r ^ r >>> 7, 61 | r) ^ r; return ((r ^ r >>> 14) >>> 0) / 4294967296; };
}

// ---------- stage ----------
export function stage({ bg = 0x9fd8ff } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(W, H);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  document.body.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(bg);
  const hemi = new THREE.HemisphereLight(0xdff2ff, 0x6b5a3a, 1.6);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff4e0, 2.6);
  sun.position.set(9, 16, 7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 50 });
  sun.shadow.bias = -0.0005;
  sun.shadow.radius = 3;
  scene.add(sun);
  const camera = new THREE.PerspectiveCamera(34, W / H, 0.1, 300);
  return { renderer, scene, camera, hemi, sun };
}

// ---------- materials ----------
const matCache = new Map();
// Look of the whole episode: 'plastic' (blocky game look) or 'toon' (hand-drawn cel look).
export const STYLE = { name: 'plastic', outline: 0.035 };
const GRADS = {};
function toonGradient() {
  const name = STYLE.name;
  if (!GRADS[name]) {
    // toon: 3 hard steps. sketch: 5 gentle steps, softly blended (hand-painted look)
    const v = { sketch: [150, 182, 210, 236, 255], story: [178, 214, 240, 255] }[name] || [120, 200, 255];
    const g = new THREE.DataTexture(new Uint8Array(v.flatMap(x => [x, x, x, 255])), v.length, 1, THREE.RGBAFormat);
    g.minFilter = g.magFilter = name !== 'toon' ? THREE.LinearFilter : THREE.NearestFilter; g.needsUpdate = true;
    GRADS[name] = g;
  }
  return GRADS[name];
}
export { toonGradient };
export function setStyle(name) {
  STYLE.name = name; STYLE.outline = { toon: 0.05, sketch: 0.03, story: 0.022 }[name] ?? 0.035; matCache.clear();
  OUTLINE.color.set(name === 'story' ? 0x1d1d2b : 0x141414);
}
export function plastic(color, opts = {}) {
  const key = STYLE.name + color + JSON.stringify(opts);
  if (!matCache.has(key)) {
    const { roughness, metalness, ...rest } = opts;
    matCache.set(key, STYLE.name !== 'plastic'
      ? new THREE.MeshToonMaterial({ color, gradientMap: toonGradient(), ...rest })
      : new THREE.MeshStandardMaterial({ color, roughness: roughness ?? 0.5, metalness: metalness ?? 0, ...rest }));
  }
  return matCache.get(key);
}
const OUTLINE = new THREE.MeshBasicMaterial({ color: 0x141414, side: THREE.BackSide });
const INKLINE = new THREE.LineBasicMaterial({ color: 0x2a1d12 });
export const FATLINE = new LineMaterial({ color: 0x1d1d2b, linewidth: 2.6, resolution: new THREE.Vector2(1080, 1920) });
/** Ink lines along the hard edges of a geometry (pixel-width lines). */
export function inkEdges(geo, angle = 25, mat = FATLINE) {
  const e = new THREE.EdgesGeometry(geo, angle);
  const lg = new LineSegmentsGeometry().fromEdgesGeometry(e);
  return new LineSegments2(lg, mat);
}
const geoCache = new Map();
function rbox(w, h, d, r) {
  const key = [w, h, d, r].join();
  if (!geoCache.has(key)) geoCache.set(key, r > 0 ? new RoundedBoxGeometry(w, h, d, 2, r) : new THREE.BoxGeometry(w, h, d));
  return geoCache.get(key);
}

/** A brick part. Origin at its center unless opts.anchor = 'bottom'. */
export function part(w, h, d, color, opts = {}) {
  const sk = STYLE.name === 'sketch' || STYLE.name === 'story';
  const { round = sk ? 0 : Math.min(0.08, w / 4, h / 4, d / 4), outline = STYLE.outline, mat, anchor, shadow = true, edges = sk } = opts;
  const g = new THREE.Group();
  const m = new THREE.Mesh(rbox(w, h, d, round), mat || plastic(color));
  m.castShadow = shadow; m.receiveShadow = true;
  g.add(m);
  if (edges) g.add(STYLE.name === 'story' ? inkEdges(rbox(w, h, d, round)) : new THREE.LineSegments(new THREE.EdgesGeometry(rbox(w, h, d, round), 25), INKLINE));
  if (outline) {
    const o = new THREE.Mesh(rbox(w, h, d, round), OUTLINE);
    o.scale.set((w + 2 * outline) / w, (h + 2 * outline) / h, (d + 2 * outline) / d);
    g.add(o);
  }
  if (anchor === 'bottom') { m.position.y = h / 2; g.children.forEach(c => c.position.y = h / 2); }
  g.userData.mesh = m;
  return g;
}

/** Any geometry with a back-face outline (for organic toon shapes). */
export function shape(geo, color, opts = {}) {
  const { outline = STYLE.outline, mat } = opts;
  const g = new THREE.Group();
  const m = new THREE.Mesh(geo, mat || plastic(color)); m.castShadow = true; m.receiveShadow = true; g.add(m);
  if (outline) {
    geo.computeBoundingBox(); const b = geo.boundingBox, sz = new THREE.Vector3(); b.getSize(sz);
    const c = new THREE.Vector3(); b.getCenter(c);
    const o = new THREE.Mesh(geo, OUTLINE);
    o.scale.set(1 + 2 * outline / Math.max(sz.x, 0.01), 1 + 2 * outline / Math.max(sz.y, 0.01), 1 + 2 * outline / Math.max(sz.z, 0.01));
    o.position.set(c.x * (1 - o.scale.x), c.y * (1 - o.scale.y), c.z * (1 - o.scale.z));
    g.add(o);
  }
  g.userData.mesh = m;
  return g;
}
/** Full-screen paper grain over the image (attach to the camera). */
export function paperOverlay(camera, amount = 0.10) {
  const tex = canvasTex(512, 512, (g, w, h) => {
    const img = g.createImageData(w, h); const r = mulberry(99);
    for (let i = 0; i < w * h; i++) { const v = 128 + (r() - 0.5) * 255; img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v; img.data[i * 4 + 3] = 255; }
    g.putImageData(img, 0, 0);
  });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(2, 3.5);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: amount, depthTest: false, depthWrite: false }));
  m.renderOrder = 999; m.position.z = -0.2;
  const fit = () => { const h = 2 * 0.2 * Math.tan(camera.fov * Math.PI / 360); m.scale.set(h * camera.aspect, h, 1); };
  fit(); m.onBeforeRender = fit;
  camera.add(m);
  return m;
}

/** Cylinder part (posts, bulbs, buckets). */
export function cyl(rt, rb, h, color, opts = {}) {
  const { seg = 16, outline = STYLE.outline * 0.86, mat, open = false } = opts;
  const g = new THREE.Group();
  const geo = new THREE.CylinderGeometry(rt, rb, h, seg, 1, open);
  const m = new THREE.Mesh(geo, mat || plastic(color, open ? { side: THREE.DoubleSide } : {}));
  m.castShadow = true; m.receiveShadow = true; g.add(m);
  if (outline) {
    const o = new THREE.Mesh(new THREE.CylinderGeometry(rt + outline, rb + outline, h + 2 * outline, seg, 1, open), OUTLINE);
    g.add(o);
  }
  return g;
}

/** Triangular prism (gable roofs without gaps): width along x, ridge along z. */
export function prism(w, h, d, color) {
  const shape = new THREE.Shape();
  shape.moveTo(-w / 2, 0); shape.lineTo(w / 2, 0); shape.lineTo(0, h); shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false });
  geo.translate(0, 0, -d / 2);
  const g = new THREE.Group();
  const m = new THREE.Mesh(geo, plastic(color)); m.castShadow = m.receiveShadow = true; g.add(m);
  const o = new THREE.Mesh(geo, OUTLINE); o.scale.set(1 + 0.08 / w, 1 + 0.08 / h, 1 + 0.08 / d); o.position.y = -0.02; g.add(o);
  return g;
}

// ---------- textures / decals ----------
export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
export function decal(tex, w, h) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
    new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  return m;
}
/** Simple classic smiley face decal (generic, not any game's asset). */
export function faceTex(kind = 'smile') {
  return canvasTex(128, 128, (g) => {
    g.fillStyle = '#111';
    g.beginPath(); g.ellipse(42, 50, 9, 14, 0, 0, 7); g.fill();
    g.beginPath(); g.ellipse(86, 50, 9, 14, 0, 0, 7); g.fill();
    g.lineWidth = 8; g.lineCap = 'round'; g.strokeStyle = '#111'; g.beginPath();
    if (kind === 'smile') g.arc(64, 74, 24, 0.2 * Math.PI, 0.8 * Math.PI);
    else if (kind === 'o') { g.ellipse(64, 92, 9, 11, 0, 0, 7); }
    else g.moveTo(46, 92), g.lineTo(82, 92);
    g.stroke();
  });
}
/** Billboard label (speech-bubble style icons like "?", "$", "14h"). Width fits the text. */
export function label(text, { fg = '#111', bg = '#fff', border = '#111', size = 1, font = 900 } = {}) {
  const probe = document.createElement('canvas').getContext('2d');
  probe.font = `${font} 150px Arial Black, Arial, sans-serif`;
  const cw = Math.max(256, Math.ceil(probe.measureText(text).width + 120));
  const tex = canvasTex(cw, 256, (g, w, h) => {
    g.font = `${font} 150px Arial Black, Arial, sans-serif`;
    if (bg) {
      g.fillStyle = bg; g.strokeStyle = border; g.lineWidth = 14;
      g.beginPath(); g.roundRect(10, 28, w - 20, 200, 60); g.fill(); g.stroke();
    }
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (!bg) { g.lineWidth = 22; g.strokeStyle = border; g.strokeText(text, w / 2, h / 2 + 6); }
    g.fillText(text, w / 2, h / 2 + 6);
  });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
  s.userData.aspect = cw / 256;
  s.scale.set(size * cw / 256, size, 1);
  s.renderOrder = 10;
  return s;
}
/** Grid texture like a building baseplate. */
export function gridTex(base = '#5cbf4a', line = 'rgba(0,0,0,0.10)', n = 8) {
  const t = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    g.strokeStyle = line; g.lineWidth = 3;
    for (let i = 0; i <= n; i++) { const p = i * w / n; g.beginPath(); g.moveTo(p, 0); g.lineTo(p, h); g.moveTo(0, p); g.lineTo(w, p); g.stroke(); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

// ---------- diorama base with soil cross-section ----------
export function diorama(sx, sz, { grass = 0x5cbf4a, layers = [[0.5, 0x8a5a2b], [1.2, 0x6e4422], [1.3, 0x4f3119]] } = {}) {
  const g = new THREE.Group();
  const tex = gridTex(); tex.repeat.set(sx / 4, sz / 4);
  const top = new THREE.Mesh(rbox(sx, 0.4, sz, 0.1), new THREE.MeshStandardMaterial({ color: grass, map: tex, roughness: 0.8 }));
  top.position.y = -0.2; top.receiveShadow = true; g.add(top);
  g.userData.top = top;
  let y = -0.4;
  for (const [th, c] of layers) {
    const l = part(sx - 0.02, th, sz - 0.02, c, { outline: 0, round: 0.05 });
    l.position.y = y - th / 2; g.add(l); y -= th;
  }
  // pebbles in the cut face
  const rnd = mulberry(7);
  for (let i = 0; i < 40; i++) {
    const s = 0.15 + rnd() * 0.25;
    const p = part(s, s * 0.7, 0.1, rnd() < 0.5 ? 0x9c8f7d : 0x7d6e5b, { outline: 0 });
    const face = rnd() < 0.5;
    p.position.set(face ? (rnd() - 0.5) * (sx - 1) : sx / 2 + 0.01, -0.7 - rnd() * (-y - 1), face ? sz / 2 + 0.01 : (rnd() - 0.5) * (sz - 1));
    if (!face) p.rotation.y = Math.PI / 2;
    g.add(p);
  }
  // outline frame of slab
  const o = new THREE.Mesh(rbox(sx + 0.08, -y + 0.08, sz + 0.08, 0.1), OUTLINE); o.position.y = y / 2; g.add(o);
  return g;
}

// ---------- characters ----------
/** Blocky humanoid. Height ~2.5 units at scale 0.5. */
export function avatar({ skin = 0xf5cd30, shirt = 0x1e88e5, pants = 0x2e7d32, hat = null, face = 'smile' } = {}) {
  const root = new THREE.Group();
  const body = new THREE.Group(); root.add(body);
  const torso = part(2, 2, 1, shirt); torso.position.y = 3; body.add(torso);
  const head = new THREE.Group(); head.position.y = 4.6; body.add(head);
  head.add(part(1.25, 1.25, 1.25, skin, { round: 0.22 }));
  const f = decal(faceTex(face), 1.1, 1.1); f.position.z = 0.64; head.add(f);
  if (hat) { const h = part(1.6, 0.18, 1.6, hat); h.position.y = 0.7; head.add(h); const c = part(1.15, 0.5, 1.15, hat); c.position.y = 0.95; head.add(c); }
  const limb = (x, y, color) => { const p = new THREE.Group(); p.position.set(x, y, 0); const l = part(1, 2, 1, color); l.position.y = -1; p.add(l); body.add(p); return p; };
  const armL = limb(-1.5, 4, skin), armR = limb(1.5, 4, skin);
  const legL = limb(-0.5, 2, pants), legR = limb(0.5, 2, pants);
  // shirt sleeves
  for (const a of [armL, armR]) { const s = part(1.04, 0.8, 1.04, shirt); s.position.y = -0.4; a.add(s); }
  root.scale.setScalar(0.5);
  root.userData = { body, head, armL, armR, legL, legR };
  root.pose = ({ walk = 0, wave = 0, build = 0, hold = 0, bob = 0 } = {}) => {
    const s = Math.sin(walk * Math.PI * 2) * 0.7 * (walk ? 1 : 0);
    legL.rotation.x = s; legR.rotation.x = -s;
    armL.rotation.x = -s; armR.rotation.x = s;
    armR.rotation.z = 0; armL.rotation.z = 0;
    if (wave) { armR.rotation.z = 2.6; armR.rotation.x = Math.sin(wave * 18) * 0.3; }
    if (build) { armR.rotation.x = -1.4 + Math.sin(build * 22) * 0.5; }
    if (hold) { armL.rotation.x = -1.3 * hold; armR.rotation.x = -1.3 * hold; }
    body.position.y = Math.abs(Math.sin(walk * Math.PI * 2)) * 0.25 + bob;
  };
  return root;
}

/** Blocky hen. Faces +z. ~0.9 units tall. */
export function hen({ color = 0xffffff, seed = 1 } = {}) {
  const root = new THREE.Group();
  const body = new THREE.Group(); root.add(body);
  const torso = part(0.6, 0.5, 0.8, color, { round: 0.12 }); torso.position.y = 0.55; body.add(torso);
  const tail = part(0.45, 0.4, 0.2, color); tail.position.set(0, 0.85, -0.42); tail.rotation.x = -0.4; body.add(tail);
  const head = new THREE.Group(); head.position.set(0, 0.95, 0.35); body.add(head);
  head.add(part(0.36, 0.4, 0.36, color, { round: 0.08 }));
  const comb = part(0.1, 0.18, 0.28, 0xe53935); comb.position.set(0, 0.27, 0); head.add(comb);
  const beak = part(0.14, 0.1, 0.16, 0xffa000); beak.position.set(0, 0, 0.25); head.add(beak);
  const watt = part(0.08, 0.14, 0.06, 0xe53935); watt.position.set(0, -0.13, 0.2); head.add(watt);
  for (const x of [-0.19, 0.19]) { const e = part(0.02, 0.08, 0.08, 0x111111, { outline: 0 }); e.position.set(x, 0.07, 0.08); head.add(e); }
  const wingL = new THREE.Group(), wingR = new THREE.Group();
  wingL.position.set(-0.32, 0.65, 0); wingR.position.set(0.32, 0.65, 0);
  const wl = part(0.08, 0.32, 0.55, color); wl.position.y = -0.1; wingL.add(wl);
  const wr = part(0.08, 0.32, 0.55, color); wr.position.y = -0.1; wingR.add(wr);
  body.add(wingL, wingR);
  const legs = [];
  for (const x of [-0.14, 0.14]) { const l = new THREE.Group(); l.position.set(x, 0.32, 0); const p = part(0.07, 0.32, 0.07, 0xffa000, { outline: 0.02 }); p.position.y = -0.16; l.add(p); const ft = part(0.16, 0.04, 0.2, 0xffa000, { outline: 0.02 }); ft.position.set(0, -0.32, 0.04); l.add(ft); body.add(l); legs.push(l); }
  root.userData = { body, head, wingL, wingR, legs, seed };
  root.pose = ({ walk = 0, peck = 0, flap = 0, scratch = 0 } = {}) => {
    const s = Math.sin(walk * Math.PI * 2) * 0.6 * (walk ? 1 : 0);
    legs[0].rotation.x = s; legs[1].rotation.x = -s;
    if (scratch) { legs[0].rotation.x = Math.max(0, Math.sin(scratch * 25)) * -0.9; }
    body.rotation.x = peck * 0.7;
    head.rotation.x = peck * 0.5;
    head.position.z = 0.35 + Math.sin(walk * Math.PI * 4) * 0.04;
    wingL.rotation.z = flap * (0.6 + 0.6 * Math.sin(flap * 40));
    wingR.rotation.z = -wingL.rotation.z;
    body.position.y = flap ? Math.abs(Math.sin(flap * 20)) * 0.2 : 0;
  };
  return root;
}

// ---------- camera ----------
/** Orbit-style camera keys: [t, {at:[x,y,z], d, az, el, fov}] (degrees; az 0 = from +z,
 * 90 = from +x). At key time the camera starts an eased move (<=1.4s) to that framing. */
export function cameraAt(cam, keys, t) {
  let i = 0;
  while (i < keys.length - 1 && keys[i + 1][0] <= t) i++;
  const a = keys[i][1], prevK = keys[Math.max(0, i - 1)];
  const p = prevK[1];
  const dur = clamp(keys[i][0] - prevK[0], 0.01, 1.0);
  const u = i === 0 ? 1 : sm((t - keys[i][0]) / dur);
  const at = p.at.map((v, k) => lerp(v, a.at[k], u));
  const d = lerp(p.d, a.d, u), az = lerp(p.az, a.az, u) * Math.PI / 180, el = lerp(p.el, a.el, u) * Math.PI / 180;
  const fov = lerp(p.fov || 34, a.fov || 34, u);
  if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
  cam.position.set(at[0] + d * Math.cos(el) * Math.sin(az), at[1] + d * Math.sin(el), at[2] + d * Math.cos(el) * Math.cos(az));
  cam.lookAt(at[0], at[1], at[2]);
  return { at, d, az, el };
}

/** Small deterministic "drift" so holds never look frozen. */
export function drift(cam, t, amt = 0.15) {
  cam.position.x += Math.sin(t * 0.37) * amt;
  cam.position.y += Math.sin(t * 0.23 + 1) * amt * 0.6;
}

// ---------- page glue ----------
/** Call with an episode's build() result: {scene, camera, renderer, update(t)} */
export function mount(ep) {
  window.renderFrame = (t, q = 0.92) => {
    ep.update(t);
    ep.renderer.render(ep.scene, ep.camera);
    return ep.renderer.domElement.toDataURL('image/jpeg', q);
  };
  window.ready = true;
}
