// Sketch-style building blocks: painted textures, painted billboard plants, toon characters.
// Use with setStyle('sketch').
import { THREE, toonGradient, part, cyl, shape, plastic, canvasTex, mulberry, lerp } from './kit.js';

export const INK = '#2a1d12';
const R = (seed) => mulberry(seed);
// ---------- painting helpers ----------
export function tm(map, extra = {}) { return new THREE.MeshToonMaterial({ map, gradientMap: toonGradient(), ...extra }); }
export function rep(t, x, y) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(x, y); return t; }
export function wobble(g, pts, close = true) {
  g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    g.quadraticCurveTo(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2);
  }
  if (close) g.closePath();
}
export function blob(g, cx, cy, rx, ry, r, n = 14, jit = 0.12) {
  const pts = [];
  for (let i = 0; i <= n + 1; i++) { const a = i / n * Math.PI * 2, k = 1 + (r() - 0.5) * jit * 2; pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); }
  wobble(g, pts);
}
/** Camera-facing painted sprite, anchored at bottom center. */
export function painted(cw, ch, worldH, draw) {
  const tex = canvasTex(cw, ch, draw);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, alphaTest: 0.05 }));
  s.center.set(0.5, 0); s.scale.set(worldH * cw / ch, worldH, 1); s.userData.aspect = cw / ch;
  return s;
}

// ---------- textures ----------
export function grassTex() {
  return rep(canvasTex(1024, 1024, (g, w, h) => {
    g.fillStyle = '#9dbb6c'; g.fillRect(0, 0, w, h);
    const r = R(8);
    for (let i = 0; i < 60; i++) { g.fillStyle = r() < 0.5 ? 'rgba(120,160,80,0.35)' : 'rgba(180,200,120,0.35)'; blob(g, r() * w, r() * h, 30 + r() * 60, 20 + r() * 40, r); g.fill(); }
    for (let i = 0; i < 4200; i++) {
      const x = r() * w, y = r() * h, l = 7 + r() * 11;
      g.strokeStyle = ['rgba(78,112,52,0.55)', 'rgba(190,210,140,0.65)', 'rgba(110,140,70,0.5)'][i % 3]; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 2, y - l / 2, x + (r() - 0.5) * 6, y - l); g.stroke();
    }
    for (let i = 0; i < 30; i++) { // clover / tiny flowers
      const x = r() * w, y = r() * h;
      g.fillStyle = r() < 0.6 ? '#f4efe0' : '#f2d25a';
      for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283; g.beginPath(); g.arc(x + Math.cos(a) * 4, y + Math.sin(a) * 4, 3, 0, 7); g.fill(); }
    }
  }), 10, 10);
}
export function sidingTex() {
  return rep(canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#c4d3d6'; g.fillRect(0, 0, w, h);
    const r = R(3);
    for (let y = 0; y < h; y += 32) {
      g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(0, y, w, 5);
      g.fillStyle = 'rgba(90,110,115,0.18)'; g.fillRect(0, y + 22, w, 9);
      g.strokeStyle = 'rgba(42,29,18,0.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, y + 31); g.lineTo(w, y + 31); g.stroke();
      for (let k = 0; k < 3; k++) { g.strokeStyle = 'rgba(80,95,100,0.25)'; g.lineWidth = 1; const x = r() * w; g.beginPath(); g.moveTo(x, y + 10); g.lineTo(x + 30 + r() * 40, y + 12); g.stroke(); }
    }
  }), 5, 2.4);
}
export function plankTex(color, vertical = true, n = 8) {
  return canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = color; g.fillRect(0, 0, w, h);
    const r = R(2), step = (vertical ? w : h) / n;
    for (let i = 0; i < n; i++) {
      const a = i * step;
      g.fillStyle = `rgba(${r() < 0.5 ? '255,240,220' : '60,30,10'},${0.06 + r() * 0.08})`;
      vertical ? g.fillRect(a, 0, step, h) : g.fillRect(0, a, w, step);
      g.strokeStyle = 'rgba(70,40,18,0.35)'; g.lineWidth = 1.4;
      for (let k = 0; k < 5; k++) {
        const o = a + 6 + r() * (step - 12), s = r() * (vertical ? h : w);
        g.beginPath();
        if (vertical) { g.moveTo(o, s); g.bezierCurveTo(o + 4, s + 40, o - 4, s + 80, o + 1, s + 130); }
        else { g.moveTo(s, o); g.bezierCurveTo(s + 40, o + 4, s + 80, o - 4, s + 130, o + 1); }
        g.stroke();
      }
      if (r() < 0.5) { const kx = vertical ? a + step / 2 : r() * w, ky = vertical ? r() * h : a + step / 2; g.strokeStyle = 'rgba(70,40,18,0.5)'; g.beginPath(); g.ellipse(kx, ky, 4, 7, vertical ? 0 : 1.57, 0, 7); g.stroke(); }
      g.strokeStyle = INK; g.lineWidth = 3; g.beginPath();
      if (vertical) { g.moveTo(a, 0); g.lineTo(a, h); } else { g.moveTo(0, a); g.lineTo(w, a); }
      g.stroke();
    }
  });
}
export function shingleTex() {
  return rep(canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = '#7d4a3a'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 32) for (let x = (y / 32) % 2 ? -24 : 0; x < w; x += 48) {
      g.fillStyle = (x + y) % 96 ? '#86513f' : '#744434'; g.fillRect(x + 1, y + 1, 46, 30);
      g.strokeStyle = 'rgba(42,29,18,0.7)'; g.lineWidth = 2; g.strokeRect(x + 1, y + 1, 46, 30);
    }
  }), 8, 1);
}
export function stoneTex() {
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#6f6f6c'; g.fillRect(0, 0, w, h);
    const r = R(6);
    for (let i = 0; i < 500; i++) { g.fillStyle = r() < 0.5 ? 'rgba(40,40,40,0.3)' : 'rgba(200,200,190,0.3)'; g.fillRect(r() * w, r() * h, 2, 2); }
    g.strokeStyle = 'rgba(30,30,30,0.5)'; g.lineWidth = 1.5;
    for (let i = 0; i < 6; i++) { const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 20 + r() * 20, y + (r() - 0.5) * 20); g.stroke(); }
  });
}
export function plaidTex(base = '#3d7f86', dark = '#23435a', light = '#d9e2d0') {
  return rep(canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    g.fillStyle = dark + 'b0'; for (let x = 0; x < w; x += 64) { g.fillRect(x, 0, 22, h); g.fillRect(0, x, w, 22); }
    g.fillStyle = light + '90'; for (let x = 40; x < w; x += 64) { g.fillRect(x, 0, 4, h); g.fillRect(0, x, w, 4); }
    g.strokeStyle = 'rgba(20,20,30,0.25)'; g.lineWidth = 2;
    const r = R(9); for (let i = 0; i < 10; i++) { const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 15, y + 10, x + 30, y + 4); g.stroke(); } // wrinkles
  }), 2, 2);
}
export function clothTex(base, lines = 'rgba(40,30,20,0.3)') {
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    const r = R(11); g.strokeStyle = lines; g.lineWidth = 2;
    for (let i = 0; i < 14; i++) { const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 10, y + 12, x + 26, y + 6); g.stroke(); }
    g.strokeStyle = 'rgba(40,30,20,0.18)'; g.lineWidth = 1; for (let y = 0; y < h; y += 6) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + 3); g.stroke(); }
  });
}
export function scaleSkinTex() {
  return rep(canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#b9a47c'; g.fillRect(0, 0, w, h);
    const r = R(13);
    for (let y = 0; y < h; y += 22) for (let x = (y / 22) % 2 ? 11 : 0; x < w; x += 22) {
      g.fillStyle = r() < 0.5 ? '#c7b38a' : '#a8916a'; blob(g, x + 11, y + 11, 9, 8, r, 6, 0.15); g.fill();
      g.strokeStyle = 'rgba(42,29,18,0.55)'; g.lineWidth = 1.6; g.stroke();
    }
  }), 2, 2);
}
export function shellTex() {
  // tiled scutes that touch each other (thin dark seams), subtle growth lines, lighter areola
  return canvasTex(1024, 512, (g, w, h) => {
    g.fillStyle = '#3a2814'; g.fillRect(0, 0, w, h);
    const r = R(21);
    const row = (y0, y1, n, off, fills) => {
      for (let i = -1; i <= n; i++) {
        const x0 = (i + off) * w / n, x1 = (i + 1 + off) * w / n, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
        const pts = [[x0 + 4, y0 + 4], [cx, y0 + 2], [x1 - 4, y0 + 4], [x1 - 2, cy], [x1 - 4, y1 - 4], [cx, y1 - 2], [x0 + 4, y1 - 4], [x0 + 2, cy]];
        const poly = (k) => { g.beginPath(); pts.forEach(([x, y], j) => { const X = cx + (x - cx) * k, Y = cy + (y - cy) * k; j ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath(); };
        poly(1); g.fillStyle = fills[(i + 10) % fills.length]; g.fill();
        for (let k = 0.85; k > 0.3; k -= 0.13) { poly(k); g.strokeStyle = 'rgba(60,38,15,0.35)'; g.lineWidth = 2; g.stroke(); }
        poly(0.3); g.fillStyle = 'rgba(214,170,96,0.75)'; g.fill();
        for (let k = 0; k < 18; k++) { g.fillStyle = 'rgba(40,25,10,0.18)'; g.fillRect(x0 + r() * (x1 - x0), y0 + r() * (y1 - y0), 3, 3); }
        poly(1); g.strokeStyle = INK; g.lineWidth = 6; g.stroke();
      }
    };
    row(0, 170, 2, 0.25, ['#8c6a3c', '#94703f']);
    row(170, 350, 4, 0, ['#87643a', '#7f5d34']);
    row(350, 512, 11, 0.5, ['#76552f', '#6d4e2b']);
  });
}

// ---------- painted plants ----------
export function treeSprite(seed, worldH) {
  return painted(512, 640, worldH, (g, w, h) => {
    const r = R(seed);
    g.lineJoin = g.lineCap = 'round';
    // trunk + branches
    g.fillStyle = '#7b5a3c'; g.strokeStyle = INK; g.lineWidth = 5;
    wobble(g, [[w * 0.45, h], [w * 0.47, h * 0.6], [w * 0.42, h * 0.45], [w * 0.5, h * 0.5], [w * 0.56, h * 0.42], [w * 0.53, h * 0.62], [w * 0.55, h]]); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(42,29,18,0.5)'; g.lineWidth = 2;
    for (let i = 0; i < 6; i++) { const y = h * (0.7 + r() * 0.28); g.beginPath(); g.moveTo(w * 0.47, y); g.quadraticCurveTo(w * 0.5, y - 8, w * 0.53, y - 2); g.stroke(); }
    // foliage clumps, back to front
    const greens = ['#6f9450', '#7fa35a', '#92b468', '#5f8446'];
    for (let i = 0; i < 26; i++) {
      const a = r() * Math.PI * 2, d = Math.sqrt(r());
      const cx = w * 0.5 + Math.cos(a) * d * w * 0.36, cy = h * 0.36 + Math.sin(a) * d * h * 0.27, rad = 40 + r() * 30;
      g.fillStyle = greens[i % 4]; blob(g, cx, cy, rad, rad * 0.85, r, 12, 0.14); g.fill();
      g.strokeStyle = INK; g.lineWidth = 4; g.stroke();
      g.save(); blob(g, cx, cy, rad, rad * 0.85, r, 12, 0.14); g.clip();
      g.fillStyle = 'rgba(40,70,30,0.25)'; g.beginPath(); g.ellipse(cx + rad * 0.2, cy + rad * 0.55, rad, rad * 0.5, 0, 0, 7); g.fill();
      for (let k = 0; k < 9; k++) {
        const x = cx + (r() - 0.5) * rad * 1.5, y = cy + (r() - 0.5) * rad * 1.2, a2 = r() * 6.28, L = 9 + r() * 6;
        g.save(); g.translate(x, y); g.rotate(a2); g.beginPath(); g.moveTo(-L, 0); g.quadraticCurveTo(0, -L * 0.45, L, 0); g.quadraticCurveTo(0, L * 0.45, -L, 0);
        g.fillStyle = r() < 0.5 ? 'rgba(170,200,120,0.7)' : 'rgba(70,105,50,0.55)'; g.fill(); g.restore();
      }
      g.restore();
    }
  });
}
export function bushSprite(seed, worldH, flowers = false) {
  return painted(384, 256, worldH, (g, w, h) => {
    const r = R(seed);
    for (let i = 0; i < 12; i++) {
      const cx = w * (0.18 + r() * 0.64), cy = h * (0.45 + r() * 0.3), rad = 36 + r() * 26;
      g.fillStyle = ['#6a8f4a', '#7aa055', '#5c8040'][i % 3]; blob(g, cx, cy, rad, rad * 0.8, r, 10, 0.15); g.fill();
      g.strokeStyle = INK; g.lineWidth = 4; g.stroke();
    }
    g.fillStyle = '#6a8f4a'; g.fillRect(w * 0.15, h * 0.75, w * 0.7, h * 0.25);
    if (flowers) for (let i = 0; i < 14; i++) { const x = w * (0.2 + r() * 0.6), y = h * (0.3 + r() * 0.45); g.fillStyle = ['#e9a0b5', '#f2d25a', '#f4efe0'][i % 3]; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); }
  });
}
export function tuftSprite(seed, worldH) {
  return painted(128, 96, worldH, (g, w, h) => {
    const r = R(seed); g.lineCap = 'round';
    for (let i = 0; i < 11; i++) {
      const x = w * (0.25 + r() * 0.5), lean = (r() - 0.5) * 50, top = h * (0.05 + r() * 0.4);
      g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(x, h); g.quadraticCurveTo(x + lean * 0.3, h * 0.6, x + lean, top); g.stroke();
      g.strokeStyle = ['#7fa35a', '#92b468', '#6a8f4a'][i % 3]; g.lineWidth = 3; g.beginPath(); g.moveTo(x, h); g.quadraticCurveTo(x + lean * 0.3, h * 0.6, x + lean, top); g.stroke();
    }
  });
}
export function strokesSprite(kind, worldH) {
  return painted(256, 256, worldH, (g, w, h) => {
    g.lineCap = 'round';
    if (kind === 'heat') {
      for (let i = 0; i < 3; i++) {
        const x0 = w * (0.25 + i * 0.25);
        for (const [c, lw] of [[INK, 9], ['#f0884f', 5]]) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); for (let y = h * 0.95; y > h * 0.1; y -= 4) g.lineTo(x0 + Math.sin(y / 18) * 10, y); g.stroke(); }
      }
    } else if (kind === 'sun') {
      g.translate(w / 2, h / 2);
      for (let i = 0; i < 14; i++) { g.save(); g.rotate(i / 14 * 6.283); g.fillStyle = '#f6c84c'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(70, -8); g.quadraticCurveTo(100, 0, 118, 0); g.quadraticCurveTo(100, 2, 70, 8); g.closePath(); g.fill(); g.stroke(); g.restore(); }
      g.fillStyle = '#fbd967'; g.beginPath(); g.arc(0, 0, 62, 0, 7); g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
      g.fillStyle = 'rgba(255,250,220,0.6)'; g.beginPath(); g.arc(-18, -18, 22, 0, 7); g.fill();
    } else if (kind === 'zzz') {
      g.font = '900 70px Arial Black, Arial'; g.lineWidth = 8; g.strokeStyle = INK; g.fillStyle = '#f4efe0';
      [['z', 40, 200, 60], ['z', 110, 140, 80], ['Z', 170, 80, 100]].forEach(([t, x, y, s]) => { g.font = `900 ${s}px Arial Black, Arial`; g.strokeText(t, x, y); g.fillText(t, x, y); });
    } else if (kind === 'moon') {
      g.fillStyle = '#f3ecc8'; g.strokeStyle = INK; g.lineWidth = 5;
      g.beginPath(); g.arc(128, 128, 70, 0.6, 5.7); g.arc(160, 110, 60, 5.2, 1.1, true); g.closePath(); g.fill(); g.stroke();
    }
  });
}

// ---------- characters ----------
/** Tortoise, faces +z, ~1 tall, 2.6 long. pose({walk,tuck,chew,flip,dig}). */
export function tortoise() {
  const root = new THREE.Group();
  const body = new THREE.Group(); root.add(body);
  const shell = shape(new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), 0xffffff, { mat: tm(shellTex()), outline: 0.035 });
  shell.scale.set(0.95, 0.9, 1.2); shell.position.y = 0.42; body.add(shell);
  const rim = shape(new THREE.CylinderGeometry(1, 0.94, 0.16, 40), 0x6a4a28); rim.scale.set(0.97, 1, 1.22); rim.position.y = 0.42; body.add(rim);
  const plastron = shape(new THREE.CylinderGeometry(0.9, 0.85, 0.12, 32), 0xc9a86a); plastron.scale.set(0.95, 1, 1.15); plastron.position.y = 0.3; body.add(plastron);
  const skin = tm(scaleSkinTex());
  const neck = new THREE.Group(); neck.position.set(0, 0.42, 1.05); body.add(neck);
  const nk = shape(new THREE.CylinderGeometry(0.15, 0.2, 0.55, 14), 0, { mat: skin }); nk.rotation.x = 1.15; nk.position.set(0, 0.08, 0.2); neck.add(nk);
  const head = new THREE.Group(); head.position.set(0, 0.2, 0.45); neck.add(head);
  const hg = shape(new THREE.SphereGeometry(0.21, 20, 14), 0, { mat: skin }); hg.scale.set(0.88, 0.8, 1.3); head.add(hg);
  const beak = shape(new THREE.ConeGeometry(0.11, 0.14, 10), 0x7d6e4c); beak.rotation.x = Math.PI / 2 + 0.25; beak.position.set(0, -0.06, 0.27); head.add(beak);
  for (const x of [-0.13, 0.13]) {
    const e = shape(new THREE.SphereGeometry(0.036, 10, 8), 0x1a1208, { outline: 0.01 }); e.position.set(x, 0.05, 0.14); head.add(e);
    const hl = shape(new THREE.SphereGeometry(0.011, 6, 6), 0xffffff, { outline: 0 }); hl.position.set(x * 1.05, 0.065, 0.172); head.add(hl);
    const brow = shape(new THREE.SphereGeometry(0.07, 10, 8), 0, { mat: skin, outline: 0.012 }); brow.scale.set(1.1, 0.45, 0.8); brow.position.set(x * 1.0, 0.1, 0.12); brow.rotation.z = x > 0 ? 0.25 : -0.25; head.add(brow);
  }
  const legs = [];
  for (const [x, z] of [[-0.66, 0.6], [0.66, 0.6], [-0.66, -0.6], [0.66, -0.6]]) {
    const lg = new THREE.Group(); lg.position.set(x, 0.42, z); body.add(lg); legs.push(lg);
    const l = shape(new THREE.CylinderGeometry(0.19, 0.22, 0.48, 12), 0, { mat: skin }); l.position.y = -0.2; l.rotation.z = x > 0 ? -0.15 : 0.15; lg.add(l);
    for (let k = -1; k <= 1; k++) { const c = shape(new THREE.ConeGeometry(0.035, 0.08, 6), 0x4a3a28, { outline: 0 }); c.rotation.x = Math.PI / 2; c.position.set(x * 0.02 + k * 0.08 + (x > 0 ? 0.03 : -0.03), -0.39, 0.2); lg.add(c); }
  }
  const tail = shape(new THREE.ConeGeometry(0.07, 0.25, 8), 0, { mat: skin }); tail.rotation.x = -Math.PI / 2 - 0.3; tail.position.set(0, 0.3, -1.25); body.add(tail);
  root.userData = { body, head, neck, legs, shell };
  root.pose = ({ walk = 0, tuck = 0, chew = 0, flip = 0, dig = 0 } = {}) => {
    const w = walk ? Math.sin(walk * Math.PI * 2) : 0;
    legs.forEach((l, i) => { l.rotation.x = (i === 0 || i === 3 ? w : -w) * 0.45 + (dig && i < 2 ? Math.sin(dig * 20 + i * 3) * 0.8 : 0); l.scale.y = 1 - tuck * 0.55; });
    neck.position.z = 1.05 - tuck * 0.6 + (walk ? Math.sin(walk * Math.PI * 4) * 0.03 : 0);
    neck.scale.setScalar(1 - tuck * 0.3);
    neck.rotation.x = chew ? 0.45 + Math.sin(chew * 14) * 0.15 : 0;
    body.position.y = (walk ? Math.abs(w) * 0.04 : 0) - tuck * 0.12;
    body.rotation.z = flip * Math.PI; body.position.y += flip * 1.2;
  };
  return root;
}

/** Slim adult (~3.8 tall), faces +z. pose({walk, wave, hip, look}). */
export function person({ shirt = plaidTex(), pants = '#b5a07a', skin = 0xd9a47e, hair = 0x4a3020, cuff = 0x2f6670, beard = true } = {}) {
  const root = new THREE.Group();
  const shirtM = tm(shirt), pantsM = tm(clothTex(pants));
  const cap = (r, l, mat, c) => shape(new THREE.CapsuleGeometry(r, l, 6, 14), c ?? 0, mat ? { mat } : {});
  const legs = [];
  for (const x of [-0.2, 0.2]) {
    const lg = new THREE.Group(); lg.position.set(x, 1.8, 0); root.add(lg); legs.push(lg);
    const leg = cap(0.16, 1.45, pantsM); leg.position.y = -0.82; lg.add(leg);
    const boot = shape(new THREE.CapsuleGeometry(0.15, 0.32, 4, 10), 0x6a4a30); boot.rotation.x = Math.PI / 2; boot.position.set(x * 0.12, -1.67, 0.1); lg.add(boot);
  }
  const upper = new THREE.Group(); root.add(upper);
  const belt = cyl(0.33, 0.33, 0.12, 0x4a3424); belt.scale.z = 0.7; belt.position.y = 1.86; upper.add(belt);
  const torso = cap(0.34, 0.75, shirtM); torso.scale.set(1, 1, 0.68); torso.position.y = 2.42; upper.add(torso);
  const collar = shape(new THREE.TorusGeometry(0.15, 0.05, 6, 16), cuff); collar.rotation.x = Math.PI / 2; collar.position.y = 3.02; upper.add(collar);
  const arms = [];
  for (const s of [-1, 1]) {
    const g = new THREE.Group(); g.position.set(s * 0.42, 2.85, 0); upper.add(g);
    const up = cap(0.1, 0.62, shirtM); up.position.y = -0.38; g.add(up);
    const el = new THREE.Group(); el.position.y = -0.75; g.add(el);
    const cf = cyl(0.11, 0.11, 0.1, cuff); cf.position.y = -0.05; el.add(cf);
    const fo = cap(0.085, 0.55, null, skin); fo.position.y = -0.35; el.add(fo);
    const hand = shape(new THREE.SphereGeometry(0.1, 12, 10), skin); hand.scale.set(0.8, 1.1, 0.6); hand.position.y = -0.7; el.add(hand);
    arms.push({ g, el, s });
  }
  const neck = cyl(0.1, 0.11, 0.25, skin); neck.position.y = 3.1; upper.add(neck);
  const head = new THREE.Group(); head.position.set(0, 3.46, 0.02); upper.add(head);
  const hd = shape(new THREE.SphereGeometry(0.29, 24, 18), skin); hd.scale.set(0.9, 1.12, 0.98); head.add(hd);
  const jaw = shape(new THREE.SphereGeometry(0.22, 16, 12), skin, { outline: 0 }); jaw.position.set(0, -0.12, 0.05); jaw.scale.set(1, 0.8, 1); head.add(jaw);
  for (const s of [-1, 1]) { const ear = shape(new THREE.SphereGeometry(0.06, 8, 8), skin); ear.scale.set(0.5, 1, 0.8); ear.position.set(s * 0.26, 0, 0); head.add(ear); }
  const hr = shape(new THREE.SphereGeometry(0.31, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.45), hair); hr.scale.set(0.92, 1, 1); hr.position.set(0, 0.07, -0.04); hr.rotation.x = -0.35; head.add(hr);
  if (beard) { const bd = shape(new THREE.SphereGeometry(0.2, 16, 10, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55), hair, { outline: 0.01 }); bd.position.set(0, -0.08, 0.08); head.add(bd); }
  for (const x of [-0.1, 0.1]) {
    const e = shape(new THREE.SphereGeometry(0.03, 8, 8), 0x1a1208, { outline: 0 }); e.position.set(x, 0.05, 0.26); head.add(e);
    const b = part(0.1, 0.022, 0.02, 0x3a2416, { outline: 0, edges: false }); b.position.set(x, 0.13, 0.27); b.rotation.z = x > 0 ? -0.12 : 0.12; head.add(b);
  }
  const nose = shape(new THREE.ConeGeometry(0.04, 0.1, 8), skin, { outline: 0.008 }); nose.rotation.x = Math.PI / 2 + 0.4; nose.position.set(0, -0.02, 0.3); head.add(nose);
  root.userData = { head, arms, legs, upper };
  root.pose = ({ walk = 0, wave = 0, hip = 1, look = 0, nod = 0 } = {}) => {
    const w = walk ? Math.sin(walk * Math.PI * 2) : 0;
    legs[0].rotation.x = w * 0.45; legs[1].rotation.x = -w * 0.45;
    upper.position.y = walk ? -Math.abs(Math.cos(walk * Math.PI * 2)) * 0.05 : 0;
    const [L, Rr] = arms;
    L.g.rotation.set(-w * 0.4, 0, -0.12); L.el.rotation.set(walk ? -0.25 : 0, 0, 0);
    if (wave) { Rr.g.rotation.set(0, 0, 2.6); Rr.el.rotation.set(0, 0, 0.5 + Math.sin(wave * 9) * 0.45); }
    else if (hip && !walk) { Rr.g.rotation.set(0, 0, 0.12 + 0.25); Rr.el.rotation.set(0, 0, -0.9); }
    else { Rr.g.rotation.set(w * 0.4, 0, 0.12); Rr.el.rotation.set(walk ? -0.25 : 0, 0, 0); }
    head.rotation.set(0.15 + nod, look, 0);
  };
  root.pose();
  return root;
}

// ---------- labels ----------
let FONT = 'Arial Black, Arial, sans-serif';
/** Load the caption font so canvas labels can use it. Call once in build(). */
export async function loadFont(url = './fonts/LilitaOne.ttf') {
  try { const f = new FontFace('LilitaSketch', `url(${url})`); await f.load(); document.fonts.add(f); FONT = 'LilitaSketch'; } catch (e) { /* fall back */ }
}
/** Hand-made paper tag: muted color, ink border, a slight tilt. Sprite; userData.aspect set. */
export function tag(text, { bg = '#f4efe0', fg = INK, size = 0.5, tilt = 0 } = {}) {
  const probe = document.createElement('canvas').getContext('2d');
  probe.font = `140px ${FONT}`;
  const cw = Math.max(256, Math.ceil(probe.measureText(text).width + 110)), ch = 230;
  const tex = canvasTex(cw, ch, (g, w, h) => {
    const r = mulberry(text.length * 7 + 3);
    g.translate(w / 2, h / 2); g.rotate(tilt);
    const bw = w - 30, bh = h - 50;
    const rr = (dx, dy) => { const pts = [], k = 34; for (const [x, y] of [[-bw / 2, -bh / 2], [bw / 2, -bh / 2], [bw / 2, bh / 2], [-bw / 2, bh / 2]]) { pts.push([x + (x < 0 ? k : -k) + dx + (r() - 0.5) * 4, y + dy], [x + dx, y + dy + (y < 0 ? k : -k)]); } pts.push(pts[0]); g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 0; i < 8; i++) { const c = [[-bw / 2, -bh / 2], [bw / 2, -bh / 2], [bw / 2, bh / 2], [-bw / 2, bh / 2]][Math.floor(i / 2)]; if (i % 2 === 0) g.lineTo(pts[i][0], pts[i][1]); else g.quadraticCurveTo(c[0] + dx, c[1] + dy, pts[(i + 1) % 8][0], pts[(i + 1) % 8][1]); } g.closePath(); };
    g.fillStyle = 'rgba(42,29,18,0.35)'; rr(6, 9); g.fill();
    g.fillStyle = bg; rr(0, 0); g.fill();
    g.strokeStyle = INK; g.lineWidth = 9; g.stroke();
    g.font = `140px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = 10; g.strokeStyle = fg === INK ? 'rgba(0,0,0,0)' : INK; g.strokeText(text, 0, 8);
    g.fillStyle = fg; g.fillText(text, 0, 8);
  });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  s.renderOrder = 50; s.userData.aspect = cw / ch; s.scale.set(size * cw / ch, size, 1);
  return s;
}

// ---------- the backyard set ----------
/** Grass block with a cut face at z=FACE, house, privacy fence, painted trees, props. */
export function backyard(scene, { FACE = 9 } = {}) {
  const slabMats = [plastic(0x8e6640), plastic(0x8e6640), tm(grassTex()), plastic(0x6a4a2b), plastic(0x8e6640), plastic(0x8e6640)];
  const slab = new THREE.Mesh(new THREE.BoxGeometry(80, 12, 60), slabMats); slab.position.set(0, -6, FACE - 30); slab.receiveShadow = true; scene.add(slab);
  const lip = part(80, 0.08, 0.08, 0x2a1d12, { outline: 0, edges: false }); lip.position.set(0, 0, FACE + 0.03); scene.add(lip);
  const house = new THREE.Group(); house.position.set(-6, 0, -12); scene.add(house);
  const wall = part(18, 7.5, 0.5, 0, { mat: tm(sidingTex()) }); wall.position.y = 3.75; house.add(wall);
  const roof = part(19, 0.4, 2.6, 0, { mat: tm(shingleTex()) }); roof.position.set(0, 7.75, 0.7); roof.rotation.x = 0.42; house.add(roof);
  const gutter = cyl(0.12, 0.12, 19, 0xd8d8d0); gutter.rotation.z = Math.PI / 2; gutter.position.set(0, 7.25, 1.85); house.add(gutter);
  const down = cyl(0.08, 0.08, 7.2, 0xd8d8d0); down.position.set(8.8, 3.6, 1.8); house.add(down);
  const winTex = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#d6ebf0'; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.moveTo(30, 200); g.lineTo(90, 40); g.lineTo(110, 40); g.lineTo(50, 200); g.fill();
    g.fillStyle = '#e8c8a0'; g.fillRect(0, 0, 60, h); g.fillRect(w - 60, 0, 60, h);
    g.strokeStyle = 'rgba(120,80,50,0.5)'; g.lineWidth = 2; for (let x = 10; x < 60; x += 14) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); g.beginPath(); g.moveTo(w - x, 0); g.lineTo(w - x, h); g.stroke(); }
    g.strokeStyle = '#f4f1ea'; g.lineWidth = 14; g.strokeRect(0, 0, w, h); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke();
    g.strokeStyle = INK; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
  });
  const winMat = new THREE.MeshBasicMaterial({ map: winTex });
  for (const x of [-5.5, -1.5]) {
    const wp = part(2.6, 2.4, 0.1, 0, { mat: winMat }); wp.position.set(x, 4.3, 0.3); house.add(wp);
    const sill = part(3.0, 0.18, 0.4, 0xf4f1ea); sill.position.set(x, 3.0, 0.4); house.add(sill);
  }
  const door = part(1.8, 3.4, 0.15, 0, { mat: tm(plankTex('#8d5a3a', true, 4)) }); door.position.set(3.6, 2.45, 0.33); house.add(door);
  const knob = shape(new THREE.SphereGeometry(0.08, 8, 8), 0xd9b24a); knob.position.set(4.2, 2.3, 0.45); house.add(knob);
  for (let i = 0; i < 3; i++) { const st = part(2.6, 0.25, 1.6 - i * 0.45, 0, { mat: tm(plankTex('#b98a5c', false, 2)) }); st.position.set(3.6, 0.125 + i * 0.25, 1.1 - i * 0.22); house.add(st); }
  const pf = part(26, 3.4, 0.2, 0, { mat: tm(rep(plankTex('#b98a5c', true, 8), 4, 1)) }); pf.position.set(16, 1.7, -12); scene.add(pf);
  const pf2 = part(0.2, 3.4, 22, 0, { mat: tm(rep(plankTex('#b98a5c', true, 8), 3, 1)) }); pf2.position.set(13, 1.7, -1); scene.add(pf2);
  for (let i = 0; i < 9; i++) { const rail = part(0.25, 3.6, 0.3, 0x9c7048); rail.position.set(13, 1.8, -12 + i * 2.6); scene.add(rail); }
  const pfL = part(0.2, 3.4, 22, 0, { mat: tm(rep(plankTex('#b98a5c', true, 8), 3, 1)) }); pfL.position.set(-16, 1.7, -1); scene.add(pfL);
  [[-15, -17, 1, 11], [3, -18, 2, 12], [10, -16, 3, 10], [20, -15, 4, 11], [-24, -15, 5, 10], [-20, 0, 6, 10], [18, 2, 7, 9]].forEach(([x, z, sd, hgt]) => { const t = treeSprite(sd, hgt); t.position.set(x, 0, z); scene.add(t); });
  [[-12, -10.8, 6, false], [-1, -11, 7, true], [8, -11, 8, false], [12, -6, 9, true], [12, 2, 10, false], [-15, -4, 11, true], [-15, 4, 12, false]].forEach(([x, z, sd, f]) => { const b = bushSprite(sd, 1.9, f); b.position.set(x, 0, z); scene.add(b); });
  const hose = new THREE.Group(); hose.position.set(-10.2, 0, -10.6); scene.add(hose);
  const reel = part(0.3, 1.6, 1.4, 0x5e7a3a); reel.position.y = 0.8; hose.add(reel);
  for (let i = 0; i < 4; i++) { const tor = shape(new THREE.TorusGeometry(0.55, 0.07, 8, 24), 0x4f9a5a, { outline: 0.012 }); tor.rotation.y = Math.PI / 2; tor.position.set(0.2 + i * 0.06, 1.0, 0); hose.add(tor); }
  const pot = (x, z, sd) => { const p = cyl(0.42, 0.3, 0.6, 0xc06a45); p.position.set(x, 0.3, z); scene.add(p); const pl = bushSprite(sd, 0.9, true); pl.position.set(x, 0.5, z); scene.add(pl); };
  pot(-3.8, -10.3, 21); pot(-2.8, -10.0, 22); pot(7.4, -10.4, 23);
  const can = new THREE.Group(); can.position.set(8.4, 0, -9.6); scene.add(can);
  const cb = cyl(0.35, 0.4, 0.7, 0x5c8aa8); cb.position.y = 0.35; can.add(cb);
  const sp = cyl(0.05, 0.08, 0.9, 0x5c8aa8); sp.rotation.z = -0.9; sp.position.set(0.55, 0.6, 0); can.add(sp);
  const rr = mulberry(12);
  for (let i = 0; i < 90; i++) { const t = tuftSprite(i + 40, 0.35 + rr() * 0.25); t.position.set((rr() - 0.5) * 30, 0, -10 + rr() * 18.7); scene.add(t); }
  return { slab, house };
}
