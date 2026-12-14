// "Story" look: flat paint, thin dark ink lines, soft shading, natural shapes.
// Use with setStyle('story'). No grain, no thick game outlines, no boxy parts.
import { THREE, toonGradient, part, cyl, shape, plastic, canvasTex, mulberry, lerp, inkEdges } from './kit.js';

export const INK = '#1d1d2b';
const R = (seed) => mulberry(seed);

export function tm(map, extra = {}) { return new THREE.MeshToonMaterial({ map, gradientMap: toonGradient(), ...extra }); }
export function rep(t, x, y) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(x, y); return t; }
export function smooth(g, pts, close = true) {
  g.beginPath(); g.moveTo((pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2);
  const n = pts.length;
  for (let i = 1; i <= (close ? n : n - 1); i++) { const a = pts[i % n], b = pts[(i + 1) % n]; g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); }
  if (close) g.closePath();
}
export function blob(g, cx, cy, rx, ry, r, n = 12, jit = 0.08) {
  const pts = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, k = 1 + (r() - 0.5) * jit * 2; pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); }
  smooth(g, pts);
}
/** Camera-facing painted sprite anchored at bottom center. */
export function painted(cw, ch, worldH, draw, { center = [0.5, 0] } = {}) {
  const tex = canvasTex(cw, ch, draw);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, alphaTest: 0.05 }));
  s.center.set(...center); s.scale.set(worldH * cw / ch, worldH, 1); s.userData.aspect = cw / ch;
  return s;
}

// ---------- fonts & floating text ----------
export const FONT = 'StoryFont';
export async function loadFonts() {
  for (const [w, f] of [[600, 'Poppins-SemiBold.ttf'], [700, 'Poppins-Bold.ttf']]) {
    const ff = new FontFace(FONT, `url(./fonts/${f})`, { weight: String(w) }); await ff.load(); document.fonts.add(ff);
  }
}
/** Floating word(s): colored text with a dark rim, no box (like an annotation). */
export function word(text, { color = '#ffffff', size = 0.5, tilt = -0.05, weight = 700 } = {}) {
  const probe = document.createElement('canvas').getContext('2d'); probe.font = `${weight} 120px ${FONT}`;
  const cw = Math.ceil(probe.measureText(text).width + 60), ch = 190;
  const s = painted(cw, ch, size, (g, w, h) => {
    g.translate(w / 2, h / 2); g.rotate(tilt); g.font = `${weight} 120px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineJoin = 'round'; g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 20; g.strokeText(text, 3, 10);
    g.strokeStyle = INK; g.lineWidth = 14; g.strokeText(text, 0, 6); g.fillStyle = color; g.fillText(text, 0, 6);
  }, { center: [0.5, 0.5] });
  s.material.depthTest = false; s.renderOrder = 60;
  return s;
}
/** Simple marks: 'x' (red cross), 'check', 'sun', 'zzz', 'moon', 'heat', 'drop'. */
export function mark(kind, size = 0.6) {
  return painted(256, 256, size, (g, w, h) => {
    g.lineCap = g.lineJoin = 'round';
    const stroke2 = (path, color, lw) => { g.strokeStyle = INK; g.lineWidth = lw + 10; path(); g.stroke(); g.strokeStyle = color; g.lineWidth = lw; path(); g.stroke(); };
    if (kind === 'x') stroke2(() => { g.beginPath(); g.moveTo(60, 60); g.lineTo(196, 196); g.moveTo(196, 60); g.lineTo(60, 196); }, '#e2483d', 34);
    if (kind === 'check') stroke2(() => { g.beginPath(); g.moveTo(50, 136); g.lineTo(108, 192); g.lineTo(210, 64); }, '#4fbf5a', 34);
    if (kind === 'sun') {
      g.translate(128, 128);
      for (let i = 0; i < 12; i++) { g.save(); g.rotate(i / 12 * 6.283); stroke2(() => { g.beginPath(); g.moveTo(84, 0); g.lineTo(112, 0); }, '#ffcf3f', 12); g.restore(); }
      g.beginPath(); g.arc(0, 0, 62, 0, 7); g.fillStyle = '#ffd84a'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
    }
    if (kind === 'moon') { g.fillStyle = '#f6efcf'; g.beginPath(); g.arc(128, 128, 96, 0, 7); g.fill(); g.fillStyle = 'rgba(200,190,150,0.5)'; for (const [x, y, r] of [[95, 100, 18], [160, 150, 24], [120, 175, 12]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }
    if (kind === 'zzz') { g.font = `700 80px ${FONT}`; g.lineJoin = 'round'; [['z', 50, 210, 60], ['z', 110, 150, 80], ['Z', 165, 90, 104]].forEach(([t, x, y, s]) => { g.font = `700 ${s}px ${FONT}`; g.strokeStyle = INK; g.lineWidth = 12; g.strokeText(t, x, y); g.fillStyle = '#ffffff'; g.fillText(t, x, y); }); }
    if (kind === 'heat') for (let i = 0; i < 3; i++) stroke2(() => { g.beginPath(); for (let y = 230; y > 30; y -= 4) g.lineTo(60 + i * 68 + Math.sin(y / 20) * 12, y); }, '#ff8a3d', 9);
    if (kind === 'cold') for (let i = 0; i < 3; i++) stroke2(() => { g.beginPath(); for (let y = 230; y > 30; y -= 4) g.lineTo(60 + i * 68 + Math.sin(y / 20) * 12, y); }, '#5fb4ff', 9);
  }, { center: [0.5, 0.5] });
}

// ---------- surfaces ----------
export function grassTex() {
  return rep(canvasTex(1024, 1024, (g, w, h) => {
    g.fillStyle = '#86c65a'; g.fillRect(0, 0, w, h);
    const r = R(8); g.filter = 'blur(40px)';
    for (let i = 0; i < 26; i++) { g.fillStyle = r() < 0.5 ? 'rgba(150,210,100,0.5)' : 'rgba(110,175,75,0.45)'; g.beginPath(); g.ellipse(r() * w, r() * h, 90 + r() * 120, 60 + r() * 80, r() * 3, 0, 7); g.fill(); }
    g.filter = 'none';
    g.lineCap = 'round';
    for (let i = 0; i < 70; i++) { const x = r() * w, y = r() * h; g.strokeStyle = 'rgba(70,130,50,0.55)'; g.lineWidth = 3; for (let k = -1; k <= 1; k++) { g.beginPath(); g.moveTo(x + k * 5, y); g.lineTo(x + k * 9, y - 12 - r() * 6); g.stroke(); } }
  }), 7, 7);
}
export function sidingTex(color = '#b8c7d8') {
  return rep(canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = color; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 28) { g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(0, y, w, 8); g.strokeStyle = 'rgba(29,29,43,0.45)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, y + 27); g.lineTo(w, y + 27); g.stroke(); }
  }), 5, 2.6);
}
/** Privacy fence of vertical dog-ear boards, two rails, soft tree shadows. Transparent above the boards. */
export function fenceTex(boards = 10, seed = 3) {
  return canvasTex(2048, 640, (g, w, h) => {
    const r = R(seed), bw = w / boards / 1.0, top = 60;
    for (let i = 0; i < boards * 1; i++) {
      const x = i * bw; const c = ['#d9a46e', '#d49e68', '#dcaa74'][i % 3];
      g.beginPath(); g.moveTo(x, h); g.lineTo(x, top + 26); g.lineTo(x + 20, top); g.lineTo(x + bw - 20, top); g.lineTo(x + bw, top + 26); g.lineTo(x + bw, h); g.closePath();
      g.fillStyle = c; g.fill(); g.strokeStyle = INK; g.lineWidth = 5; g.stroke();
      g.strokeStyle = 'rgba(120,70,30,0.25)'; g.lineWidth = 2; for (let k = 0; k < 3; k++) { const xx = x + 25 + r() * (bw - 50); g.beginPath(); g.moveTo(xx, top + 60 + r() * 100); g.lineTo(xx + (r() - 0.5) * 8, top + 260 + r() * 200); g.stroke(); }
    }
    for (const y of [h * 0.28, h * 0.78]) { g.fillStyle = '#c38c58'; g.fillRect(0, y, w, 44); g.strokeStyle = INK; g.lineWidth = 5; g.strokeRect(-10, y, w + 20, 44); }
    g.save(); g.globalCompositeOperation = 'source-atop'; g.filter = 'blur(18px)'; g.fillStyle = 'rgba(80,50,25,0.0)';
    for (let i = 0; i < 4; i++) { const cx = r() * w; for (let k = 0; k < 6; k++) { g.beginPath(); g.ellipse(cx + (r() - 0.5) * 260, top + 40 + r() * 160, 80 + r() * 60, 60 + r() * 40, 0, 0, 7); g.fill(); } }
    g.restore();
  });
}
export function soilPaint(g, w, h, ppu, yTopPx, seed = 31) {
  const r = R(seed);
  const grd = g.createLinearGradient(0, yTopPx, 0, h);
  grd.addColorStop(0, '#9a6542'); grd.addColorStop(0.06, '#b8774a'); grd.addColorStop(0.25, '#c98a56'); grd.addColorStop(1, '#b97c4c');
  g.fillStyle = grd; g.fillRect(0, yTopPx, w, h - yTopPx);
  // dark topsoil band with roots
  g.fillStyle = 'rgba(90,55,35,0.55)'; g.beginPath(); g.moveTo(0, yTopPx);
  for (let x = 0; x <= w; x += 40) g.lineTo(x, yTopPx + ppu * 0.45 + Math.sin(x / 140) * ppu * 0.08 + r() * ppu * 0.05);
  g.lineTo(w, yTopPx); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(70,40,25,0.6)'; g.lineWidth = 3; g.lineCap = 'round';
  for (let i = 0; i < w / 18; i++) { const x = r() * w; g.beginPath(); g.moveTo(x, yTopPx); let y = yTopPx, xx = x; for (let k = 0; k < 4; k++) { xx += (r() - 0.5) * 16; y += ppu * (0.05 + r() * 0.09); g.lineTo(xx, y); } g.stroke(); }
  // soft blotches
  g.filter = 'blur(5px)';
  for (let i = 0; i < w * h / 9000; i++) { const x = r() * w, y = yTopPx + ppu * 0.4 + r() * (h - yTopPx); const rr = ppu * (0.05 + r() * 0.12); g.fillStyle = r() < 0.6 ? 'rgba(150,95,60,0.55)' : 'rgba(225,165,115,0.5)'; g.beginPath(); g.ellipse(x, y, rr * 1.3, rr, r() * 3, 0, 7); g.fill(); }
  g.filter = 'none';
  // a few pebbles and worms
  for (let i = 0; i < w * h / 160000; i++) {
    const x = r() * w, y = yTopPx + ppu * 0.6 + r() * (h - yTopPx), rr = ppu * (0.06 + r() * 0.06);
    g.fillStyle = ['#9aa0a8', '#b3b7bc', '#8a8f96'][i % 3]; g.beginPath(); g.ellipse(x, y, rr * 1.2, rr, r(), 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.45)'; g.beginPath(); g.ellipse(x - rr * 0.35, y - rr * 0.35, rr * 0.35, rr * 0.2, -0.5, 0, 7); g.fill();
  }
  for (let i = 0; i < w * h / 700000; i++) {
    const x = r() * w, y = yTopPx + ppu * 1.2 + r() * (h - yTopPx - ppu); g.strokeStyle = '#e59a9a'; g.lineWidth = ppu * 0.05; g.lineCap = 'round';
    g.beginPath(); for (let k = 0; k < 20; k++) g.lineTo(x + k * ppu * 0.02, y + Math.sin(k / 3 + i) * ppu * 0.03); g.stroke();
  }
}
export function stoneTex() {
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#6e7178'; g.fillRect(0, 0, w, h); g.filter = 'blur(6px)'; const r = R(6);
    for (let i = 0; i < 30; i++) { g.fillStyle = r() < 0.5 ? 'rgba(50,52,58,0.35)' : 'rgba(150,152,160,0.35)'; g.beginPath(); g.arc(r() * w, r() * h, 10 + r() * 20, 0, 7); g.fill(); }
  });
}

// ---------- plants ----------
export function treeSprite(seed, worldH) {
  return painted(640, 800, worldH, (g, w, h) => {
    const r = R(seed); g.lineCap = g.lineJoin = 'round';
    // trunk & branches
    const branch = (x0, y0, x1, y1, wd) => { g.strokeStyle = INK; g.lineWidth = wd + 8; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2 + 10, (y0 + y1) / 2, x1, y1); g.stroke(); g.strokeStyle = '#8a7a6a'; g.lineWidth = wd; g.stroke(); };
    branch(w / 2, h, w / 2 + 6, h * 0.38, 26);
    const tips = [[w * 0.22, h * 0.3], [w * 0.78, h * 0.27], [w * 0.5, h * 0.12], [w * 0.33, h * 0.5], [w * 0.68, h * 0.48]];
    tips.forEach(([x, y], i) => branch(w / 2 + 4, h * (0.45 + i * 0.03), x, y, 12));
    // puff clusters (cabbage-like rounds with inner arcs)
    tips.concat([[w * 0.5, h * 0.3]]).forEach(([x, y], i) => {
      for (let k = 0; k < 5; k++) {
        const cx = x + (r() - 0.5) * 110, cy = y + (r() - 0.5) * 70, rad = 44 + r() * 20;
        g.fillStyle = ['#a8cf8e', '#9cc683', '#b3d69a'][k % 3]; g.beginPath(); g.arc(cx, cy, rad, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 5; g.stroke();
        g.strokeStyle = 'rgba(29,29,43,0.55)'; g.lineWidth = 3; g.beginPath(); g.arc(cx + rad * 0.15, cy + rad * 0.1, rad * 0.6, 3.6, 5.4); g.stroke();
        g.beginPath(); g.arc(cx - rad * 0.2, cy + rad * 0.2, rad * 0.45, 4.4, 6.0); g.stroke();
        g.fillStyle = 'rgba(70,120,60,0.25)'; g.beginPath(); g.arc(cx + rad * 0.2, cy + rad * 0.35, rad * 0.55, 0, 3.1); g.fill();
        for (let q = 0; q < 3; q++) { const a = r() * 6.28; g.strokeStyle = '#6aa457'; g.lineWidth = 4; g.beginPath(); g.moveTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad); g.lineTo(cx + Math.cos(a) * (rad + 14), cy + Math.sin(a) * (rad + 14)); g.stroke(); }
      }
    });
  });
}
/** Smooth rounded bush (3D blob). */
export function bush(seed, size = 1.4, color = 0x4f9a47) {
  const geo = new THREE.SphereGeometry(1, 32, 20); const p = geo.attributes.position; const r = R(seed);
  const ph = [r() * 6, r() * 6, r() * 6];
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const k = 1 + 0.07 * Math.sin(x * 3 + ph[0]) * Math.sin(y * 3 + ph[1]) + 0.05 * Math.sin(z * 4 + ph[2]); p.setXYZ(i, x * k, Math.max(y * k * 0.8, -0.1), z * k); }
  geo.computeVertexNormals();
  const b = shape(geo, color); b.scale.setScalar(size); b.position.y = size * 0.6;
  const g = new THREE.Group(); g.add(b); return g;
}
export function tuft(seed, worldH = 0.35) {
  return painted(96, 72, worldH, (g, w, h) => {
    const r = R(seed); g.lineCap = 'round';
    for (let i = 0; i < 7; i++) { const x = w * (0.3 + r() * 0.4), lean = (r() - 0.5) * 40, top = h * (0.05 + r() * 0.35); g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(x, h); g.quadraticCurveTo(x + lean * 0.3, h * 0.6, x + lean, top); g.stroke(); g.strokeStyle = '#6fb04f'; g.lineWidth = 3.5; g.stroke(); }
  });
}

// ---------- tortoise ----------
function shellTex() {
  // Top view of the carapace: x,z in [-1,1] -> canvas. Voronoi cells = scutes, with growth rings.
  const N = 1024;
  return canvasTex(N, N, (g) => {
    const seeds = [];
    [-0.66, -0.33, 0, 0.33, 0.66].forEach(z => seeds.push([0, z, 0]));
    [-0.56, -0.19, 0.19, 0.56].forEach(z => { seeds.push([0.55, z, 1]); seeds.push([-0.55, z, 1]); });
    for (let k = 0; k < 24; k++) { const a = (k + 0.5) / 24 * Math.PI * 2; seeds.push([Math.cos(a) * 0.98, Math.sin(a) * 0.98, 2]); }
    const img = g.createImageData(N, N), d = img.data;
    const base = [[203, 160, 92], [196, 152, 86], [176, 130, 72]], seam = [58, 38, 20], hi = [228, 196, 136];
    for (let py = 0; py < N; py++) for (let px = 0; px < N; px++) {
      const x = px / N * 2 - 1, z = py / N * 2 - 1;
      let d1 = 9, d2 = 9, i1 = 0;
      for (let i = 0; i < seeds.length; i++) { const dx = x - seeds[i][0], dz = (z - seeds[i][1]) * 1.05; const dd = dx * dx + dz * dz; if (dd < d1) { d2 = d1; d1 = dd; i1 = i; } else if (dd < d2) d2 = dd; }
      const r1 = Math.sqrt(d1), r2 = Math.sqrt(d2), edge = r2 - r1, type = seeds[i1][2];
      let c = base[type];
      const cell = r1 / (r1 + edge + 1e-6); // 0 at center, ~1 at seam
      if (cell < 0.32 && type < 2) c = hi;
      else if (Math.abs(((cell * 6) % 1) - 0.5) < 0.07 && type < 2) c = c.map(v => v * 0.82);
      if (edge < 0.022) c = seam;
      const o = (py * N + px) * 4; d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
    }
    g.putImageData(img, 0, 0);
  });
}
function skinTex() {
  return rep(canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#c9ad80'; g.fillRect(0, 0, w, h); const r = R(13);
    for (let y = 0; y < h; y += 40) for (let x = (y / 40) % 2 ? 20 : 0; x < w; x += 40) { g.fillStyle = r() < 0.5 ? '#d2b88c' : '#c2a577'; g.beginPath(); g.ellipse(x + 20, y + 20, 17, 15, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(29,29,43,0.28)'; g.lineWidth = 2; g.stroke(); }
  }), 2, 2);
}
/** Sulcata-like tortoise, faces +z, ~1.1 tall, 2.7 long. pose({walk,tuck,chew,flip,dig}). */
export function tortoise() {
  const root = new THREE.Group();
  const body = new THREE.Group(); root.add(body);
  const sg = new THREE.SphereGeometry(1, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2);
  const p = sg.attributes.position, uv = sg.attributes.uv;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setY(i, Math.pow(y, 0.85) * (1 - 0.12 * y * y)); uv.setXY(i, p.getX(i) * 0.5 + 0.5, 0.5 - p.getZ(i) * 0.5); }
  sg.computeVertexNormals();
  const shell = shape(sg, 0xffffff, { mat: tm(shellTex()), outline: 0.02 }); shell.scale.set(0.95, 0.92, 1.18); shell.position.y = 0.4; body.add(shell);
  const rimTex = rep(canvasTex(512, 64, (g, w, h) => { g.fillStyle = '#b0844a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3a2614'; g.lineWidth = 5; for (let x = 0; x < w; x += 22) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } g.strokeRect(0, 0, w, h); }), 2, 1);
  const rim = shape(new THREE.CylinderGeometry(1, 0.93, 0.14, 48, 1, true), 0, { mat: tm(rimTex, { side: THREE.DoubleSide }), outline: 0.02 }); rim.scale.set(0.97, 1, 1.2); rim.position.y = 0.4; body.add(rim);
  const plastron = shape(new THREE.CylinderGeometry(0.9, 0.82, 0.14, 32), 0xd8bb85, { outline: 0.015 }); plastron.scale.set(0.95, 1, 1.12); plastron.position.y = 0.3; body.add(plastron);
  const skin = tm(skinTex());
  const neck = new THREE.Group(); neck.position.set(0, 0.42, 1.05); body.add(neck);
  const nk = shape(new THREE.CylinderGeometry(0.15, 0.19, 0.55, 16), 0, { mat: skin, outline: 0.015 }); nk.rotation.x = 1.2; nk.position.set(0, 0.06, 0.2); neck.add(nk);
  const head = new THREE.Group(); head.position.set(0, 0.17, 0.45); neck.add(head);
  const hg = shape(new THREE.SphereGeometry(0.18, 24, 16), 0, { mat: skin, outline: 0.014 }); hg.scale.set(0.85, 0.78, 1.35); head.add(hg);
  const snout = shape(new THREE.SphereGeometry(0.12, 16, 12), 0xb39568, { outline: 0.012 }); snout.scale.set(0.95, 0.75, 0.9); snout.position.set(0, -0.035, 0.17); head.add(snout);
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.012, 0.012), new THREE.MeshBasicMaterial({ color: 0x1d1d2b })); mouth.position.set(0, -0.07, 0.2); head.add(mouth);
  for (const x of [-0.115, 0.115]) {
    const e = shape(new THREE.SphereGeometry(0.03, 12, 8), 0x15120e, { outline: 0 }); e.position.set(x, 0.045, 0.1); head.add(e);
    const hl = shape(new THREE.SphereGeometry(0.009, 6, 6), 0xffffff, { outline: 0 }); hl.position.set(x * 1.12, 0.058, 0.115); head.add(hl);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.01, 0.01), new THREE.MeshBasicMaterial({ color: 0x5a4630 })); brow.position.set(x * 1.05, 0.085, 0.1); brow.rotation.set(0, x > 0 ? 0.9 : -0.9, x > 0 ? -0.25 : 0.25); head.add(brow);
  }
  const legs = [];
  for (const [x, z, front] of [[-0.68, 0.62, 1], [0.68, 0.62, 1], [-0.68, -0.62, 0], [0.68, -0.62, 0]]) {
    const lg = new THREE.Group(); lg.position.set(x, 0.42, z); body.add(lg); legs.push(lg);
    const prof = [[0.001, -0.44], [0.2, -0.43], [0.23, -0.38], [0.2, -0.25], (front ? [0.16, -0.05] : [0.19, -0.05]), [0.17, 0.08], [0.001, 0.1]];
    const l = shape(new THREE.LatheGeometry(prof.map(([a, b]) => new THREE.Vector2(a, b)), 20), 0, { mat: skin, outline: 0.015 }); l.scale.set(1, 1, front ? 0.8 : 1); l.rotation.z = x > 0 ? -0.28 : 0.28; l.rotation.x = front ? 0.25 : -0.2; lg.add(l);
    for (let k = -1; k <= 1; k++) { const c = shape(new THREE.ConeGeometry(0.03, 0.07, 6), 0x4a3a28, { outline: 0 }); c.rotation.x = Math.PI / 2; c.position.set(k * 0.08 + (x > 0 ? 0.03 : -0.03), -0.4, 0.21); lg.add(c); }
  }
  const tail = shape(new THREE.ConeGeometry(0.06, 0.22, 8), 0, { mat: skin, outline: 0.012 }); tail.rotation.x = -Math.PI / 2 - 0.3; tail.position.set(0, 0.3, -1.22); body.add(tail);
  root.userData = { body, head, neck, legs, shell };
  root.pose = ({ walk = 0, tuck = 0, chew = 0, flip = 0, dig = 0 } = {}) => {
    const w = walk ? Math.sin(walk * Math.PI * 2) : 0;
    legs.forEach((l, i) => { l.rotation.x = (i === 0 || i === 3 ? w : -w) * 0.45 + (dig && i < 2 ? Math.sin(dig * 20 + i * 3) * 0.8 : 0); l.scale.y = 1 - tuck * 0.55; });
    neck.position.z = 1.05 - tuck * 0.6 + (walk ? Math.sin(walk * Math.PI * 4) * 0.03 : 0); neck.scale.setScalar(1 - tuck * 0.3);
    neck.rotation.x = chew ? 0.45 + Math.sin(chew * 14) * 0.15 : 0;
    body.position.y = (walk ? Math.abs(w) * 0.04 : 0) - tuck * 0.12;
    body.rotation.z = flip * Math.PI; body.position.y += flip * 1.2;
  };
  return root;
}

// ---------- person ----------
function foldTex(hex, pants = false) {
  const c = '#' + new THREE.Color(hex).getHexString();
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = c; g.fillRect(0, 0, w, h); const r = R(pants ? 5 : 6);
    g.strokeStyle = 'rgba(29,29,43,0.35)'; g.lineWidth = 2.5; g.lineCap = 'round';
    for (let i = 0; i < 9; i++) { const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 14, y + (pants ? 4 : 12), x + 30, y + (pants ? 2 : 8)); g.stroke(); }
    
  });
}
function lathe(profile, color, opts) { return shape(new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), 24), color, opts); }
/** Slim adult, ~3.9 tall (about 7 heads), faces +z. pose({walk, wave, look, nod}). */
export function person({ shirt = 0x6f8f4e, pants = 0x48689a, skin = 0xe2b38c, hair = 0x2f2219, shoes = 0xf2f2f2 } = {}) {
  const root = new THREE.Group();
  const legs = [];
  for (const x of [-0.13, 0.13]) {
    const lg = new THREE.Group(); lg.position.set(x, 1.9, 0); root.add(lg); legs.push(lg);
    const leg = lathe([[0.001, -1.77], [0.11, -1.75], [0.115, -1.0], [0.14, -0.85], [0.155, -0.3], [0.145, -0.05], [0.1, 0.02], [0.001, 0.03]], 0, { mat: tm(foldTex(pants, true)) }); lg.add(leg);
    const shoe = shape(new THREE.CapsuleGeometry(0.11, 0.24, 4, 12), shoes, { outline: 0.018 }); shoe.rotation.x = Math.PI / 2; shoe.position.set(0, -1.81, 0.08); shoe.scale.set(1, 1, 0.75); lg.add(shoe);
  }
  const upper = new THREE.Group(); root.add(upper);
  const torso = lathe([[0.001, 1.8], [0.28, 1.81], [0.275, 2.1], [0.285, 2.45], [0.33, 2.78], [0.35, 2.9], [0.335, 2.99], [0.26, 3.07], [0.11, 3.13], [0.001, 3.14]], 0, { mat: tm(foldTex(shirt)) }); torso.scale.z = 0.64; upper.add(torso);
  const arms = [];
  for (const s of [-1, 1]) {
    const g = new THREE.Group(); g.position.set(s * 0.37, 2.95, 0); upper.add(g);
    const sleeve = lathe([[0.001, -0.36], [0.1, -0.35], [0.105, -0.1], [0.09, 0.02], [0.001, 0.04]], 0, { mat: tm(foldTex(shirt)) }); g.add(sleeve);
    const up = shape(new THREE.CapsuleGeometry(0.08, 0.38, 4, 10), skin, { outline: 0.016 }); up.position.y = -0.42; g.add(up);
    const el = new THREE.Group(); el.position.y = -0.64; g.add(el);
    const fo = shape(new THREE.CapsuleGeometry(0.072, 0.42, 4, 10), skin, { outline: 0.016 }); fo.position.y = -0.26; el.add(fo);
    const hand = shape(new THREE.SphereGeometry(0.1, 12, 10), skin, { outline: 0.014 }); hand.scale.set(0.75, 1.15, 0.55); hand.position.y = -0.56; el.add(hand);
    const thumb = shape(new THREE.CapsuleGeometry(0.03, 0.06, 4, 6), skin, { outline: 0.01 }); thumb.position.set(-s * 0.0, -0.52, 0.07); thumb.rotation.x = 0.6; el.add(thumb);
    arms.push({ g, el, s });
  }
  const neck = shape(new THREE.CylinderGeometry(0.075, 0.085, 0.22, 12), skin, { outline: 0.014 }); neck.position.y = 3.2; upper.add(neck);
  const head = new THREE.Group(); head.position.set(0, 3.53, 0.02); head.scale.setScalar(1.08); upper.add(head);
  const hd = shape(new THREE.SphereGeometry(0.235, 28, 20), skin, { outline: 0.016 }); hd.scale.set(0.88, 1.15, 0.98); head.add(hd);
  for (const s of [-1, 1]) { const ear = shape(new THREE.SphereGeometry(0.05, 8, 8), skin, { outline: 0.01 }); ear.scale.set(0.45, 1, 0.8); ear.position.set(s * 0.21, 0, 0); head.add(ear); }
  const hr = shape(new THREE.SphereGeometry(0.248, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.5), hair, { outline: 0.014 }); hr.scale.set(0.93, 1.05, 1.03); hr.position.set(0, 0.07, -0.03); hr.rotation.x = -0.42; head.add(hr);
  const back = shape(new THREE.SphereGeometry(0.235, 20, 12), hair, { outline: 0.012 }); back.scale.set(0.9, 0.85, 0.7); back.position.set(0, 0.0, -0.07); head.add(back);
  const dark = new THREE.MeshBasicMaterial({ color: 0x1d1d2b });
  for (const x of [-0.08, 0.08]) {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), dark); e.scale.set(0.8, 1.2, 0.5); e.position.set(x, 0.04, 0.215); head.add(e);
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.016, 0.01), dark); b.position.set(x, 0.11, 0.215); b.rotation.z = x > 0 ? -0.12 : 0.12; head.add(b);
  }
  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.07, 0.01), new THREE.MeshBasicMaterial({ color: 0xb07a5a })); nose.position.set(0.01, -0.03, 0.228); head.add(nose);
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.008, 4, 12, Math.PI), dark); mouth.rotation.z = Math.PI; mouth.position.set(0, -0.09, 0.212); head.add(mouth);
  root.userData = { head, arms, legs, upper };
  root.pose = ({ walk = 0, wave = 0, look = 0, nod = 0 } = {}) => {
    const w = walk ? Math.sin(walk * Math.PI * 2) : 0;
    legs[0].rotation.x = w * 0.4; legs[1].rotation.x = -w * 0.4;
    upper.position.y = walk ? -Math.abs(Math.cos(walk * Math.PI * 2)) * 0.04 : 0;
    arms.forEach(({ g, el, s }, i) => {
      if (wave && s > 0) { g.rotation.set(0, 0, 2.5); el.rotation.set(0, 0, 0.4 + Math.sin(wave * 9) * 0.4); return; }
      g.rotation.set((i ? -w : w) * 0.35 + 0.05, 0, s * 0.16); el.rotation.set(walk ? -0.3 : -0.35, 0, -s * 0.05);
    });
    head.rotation.set(0.1 + nod, look, 0);
  };
  root.pose();
  return root;
}

// ---------- backyard set ----------
/** Grass block (front cut face at z=FACE), house wall, privacy fences, trees, bushes, tufts. */
export function yard(scene, { FACE = 9, tufts = 60 } = {}) {
  const top = new THREE.Mesh(new THREE.BoxGeometry(80, 12, 60), [plastic(0xb97c4c), plastic(0xb97c4c), tm(grassTex()), plastic(0xb97c4c), plastic(0xb97c4c), plastic(0xb97c4c)]);
  top.position.set(0, -6, FACE - 30); top.receiveShadow = true; scene.add(top);
  const wall = part(40, 9, 0.4, 0, { mat: tm(sidingTex()) }); wall.position.set(-6, 4.5, -19); scene.add(wall);
  for (const x of [-12, -4, 4]) {
    const win = canvasTex(256, 200, (g, w, h) => { g.fillStyle = '#e8f3fa'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.moveTo(40, 170); g.lineTo(110, 30); g.lineTo(135, 30); g.lineTo(65, 170); g.fill(); g.strokeStyle = '#f7f7f2'; g.lineWidth = 14; g.strokeRect(7, 7, w - 14, h - 14); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke(); g.strokeStyle = INK; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke(); });
    const wp = new THREE.Mesh(new THREE.PlaneGeometry(3, 2.3), new THREE.MeshBasicMaterial({ map: win })); wp.position.set(x, 5.5, -18.78); scene.add(wp);
  }
  const fenceMat = tm(fenceTex(12, 3), { transparent: true, alphaTest: 0.5, side: THREE.DoubleSide });
  fenceMat.map.wrapS = THREE.RepeatWrapping; fenceMat.map.repeat.set(40 / 6.6, 1);
  const backFence = new THREE.Mesh(new THREE.PlaneGeometry(40, 2.9), fenceMat); backFence.position.set(0, 1.45, -12); scene.add(backFence);
  const sfm = tm(fenceTex(12, 4), { transparent: true, alphaTest: 0.5, side: THREE.DoubleSide }); sfm.map.wrapS = THREE.RepeatWrapping; sfm.map.repeat.set(22 / 6.6, 1);
  const sideFence = new THREE.Mesh(new THREE.PlaneGeometry(22, 2.9), sfm); sideFence.rotation.y = -Math.PI / 2; sideFence.position.set(14, 1.45, -1); scene.add(sideFence);
  const sideFenceL = sideFence.clone(); sideFenceL.rotation.y = Math.PI / 2; sideFenceL.position.x = -16; scene.add(sideFenceL);
  [[-13, -15, 1, 13], [2, -16, 2, 14], [11, -14.5, 3, 12]].forEach(([x, z, s, h]) => { const t = treeSprite(s, h); t.position.set(x, 0, z); scene.add(t); });
  [[-9, -11, 1, 1.5], [-6.6, -11.2, 2, 1.1], [7, -11, 3, 1.6], [12.5, -4, 4, 1.3], [12.6, 3, 5, 1.1], [-14.5, -3, 6, 1.4]].forEach(([x, z, s, sz]) => { const b = bush(s, sz); b.position.set(x, 0, z); scene.add(b); });
  const rr = R(12); for (let i = 0; i < tufts; i++) { const t = tuft(i + 40, 0.3 + rr() * 0.15); t.position.set((rr() - 0.5) * 28, 0, -11 + rr() * 19.5); scene.add(t); }
  return { top };
}
