// Episode 2 ("story" look): the backyard tortoise. Same narration and timing as tortoise.js.
import {
  THREE, stage, setStyle, part, cyl, shape, plastic, canvasTex,
  cameraAt, drift, popScale, span, sm, lerp, mulberry,
} from '../kit/kit.js';
import {
  INK, FONT, tm, rep, blob, smooth, painted, loadFonts, word, mark, soilPaint, stoneTex, tortoise, person, yard,
} from '../kit/story.js';

const R = (seed) => mulberry(seed);
const FACE = 9.0;

// ---------- cut-face paintings ----------
function facePaint(x0, x1, y0, y1, ppu, draw, { opaque = false, z = 0.01 } = {}) {
  const w = Math.round((x1 - x0) * ppu), h = Math.round((y1 - y0) * ppu);
  const P = (x, y) => [(x - x0) * ppu, (y1 - y) * ppu];
  const tex = canvasTex(w, h, (g) => draw(g, P, w, h));
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: !opaque, depthWrite: opaque });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, y1 - y0), mat);
  m.position.set((x0 + x1) / 2, (y0 + y1) / 2, FACE + z);
  return m;
}
const below = (g, P, w, h) => { const [, y0] = P(0, 0); g.beginPath(); g.rect(0, y0 + 4, w, h); g.clip(); };
// tunnel centre line (world units on the cut face)
const TUN = { xa: -3.6, xb: -8.4, w: 0.72 };
const tunnelAt = (u) => ({ x: lerp(TUN.xa - 0.3, TUN.xb + 0.3, u), y: -0.35 - 1.05 * Math.pow(Math.sin(u * Math.PI), 0.6) });
const BUR = { x: 4.3, z: 7.2, cy: -1.85 };

// ---------- painted props ----------
function weedSprite(kind, seed) {
  return painted(192, 192, 1.0, (g, w, h) => {
    const r = R(seed); g.lineJoin = g.lineCap = 'round';
    const leaf = (ang, L, W, col, teeth = 0) => {
      g.save(); g.translate(w / 2, h - 18); g.rotate(ang);
      g.beginPath(); g.moveTo(0, 0);
      for (let k = 0; k <= 8; k++) { const y = -L * k / 8, ww = W * Math.sin(Math.PI * k / 8) * (teeth && k % 2 ? 0.6 : 1); g.lineTo(ww, y); }
      for (let k = 8; k >= 0; k--) { const y = -L * k / 8, ww = W * Math.sin(Math.PI * k / 8) * (teeth && k % 2 ? 0.6 : 1); g.lineTo(-ww, y); }
      g.closePath(); g.fillStyle = col; g.fill(); g.strokeStyle = INK; g.lineWidth = 3.5; g.stroke();
      g.strokeStyle = 'rgba(40,80,30,0.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -L * 0.85); g.stroke();
      g.restore();
    };
    if (kind === 'dand') {
      for (let i = 0; i < 6; i++) leaf(-1.3 + i * 0.52, 70 + r() * 15, 16, ['#5fae45', '#6dbb50'][i % 2], 1);
      g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.moveTo(w / 2, h - 20); g.quadraticCurveTo(w / 2 + 8, h * 0.5, w / 2 + 4, 52); g.stroke();
      g.strokeStyle = '#8cc860'; g.lineWidth = 4; g.stroke();
      for (let k = 0; k < 18; k++) { const a = k / 18 * 6.283; g.fillStyle = '#ffd84a'; g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.ellipse(w / 2 + 4 + Math.cos(a) * 16, 44 + Math.sin(a) * 12, 10, 5, a, 0, 7); g.fill(); g.stroke(); }
      g.fillStyle = '#f5b82e'; g.beginPath(); g.arc(w / 2 + 4, 44, 12, 0, 7); g.fill(); g.stroke();
    } else if (kind === 'clover') {
      for (let i = 0; i < 5; i++) {
        const bx = w / 2 + (i - 2) * 26, top = h - 50 - r() * 50;
        g.strokeStyle = '#5c9e42'; g.lineWidth = 4; g.beginPath(); g.moveTo(w / 2, h - 18); g.lineTo(bx, top); g.stroke();
        for (let k = 0; k < 3; k++) { const a = k * 2.09 - 1.57; g.fillStyle = '#6dbb50'; g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.arc(bx + Math.cos(a) * 11, top + Math.sin(a) * 11, 11, 0, 7); g.fill(); g.stroke(); g.strokeStyle = 'rgba(240,255,230,0.8)'; g.lineWidth = 2; g.beginPath(); g.arc(bx + Math.cos(a) * 11, top + Math.sin(a) * 11, 5, 0.5, 2.6); g.stroke(); }
      }
      g.strokeStyle = '#5c9e42'; g.lineWidth = 4; g.beginPath(); g.moveTo(w / 2, h - 18); g.lineTo(w / 2 + 30, 40); g.stroke();
      g.fillStyle = '#f6dbe8'; g.strokeStyle = INK; g.lineWidth = 2.5; blob(g, w / 2 + 30, 36, 18, 16, r, 12, 0.15); g.fill(); g.stroke();
    } else {
      for (let i = 0; i < 6; i++) leaf(-1.25 + i * 0.5, 62 + r() * 10, 26, ['#4f9a3f', '#5fae45'][i % 2]);
      g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(w / 2, h - 20); g.lineTo(w / 2 - 6, 28); g.stroke();
      g.strokeStyle = '#9a8a5a'; g.lineWidth = 3; g.stroke();
      g.fillStyle = '#7a6a48'; g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.ellipse(w / 2 - 7, 38, 7, 22, 0, 0, 7); g.fill(); g.stroke();
    }
  });
}
function lettuceSprite() {
  return painted(256, 220, 1.3, (g, w, h) => {
    const r = R(44);
    for (let i = 0; i < 9; i++) {
      const a = -2.6 + i * 0.65, cx = w / 2 + Math.cos(a) * 60, cy = h * 0.62 + Math.sin(a) * 40;
      g.fillStyle = i % 2 ? '#c6ea8e' : '#ade077'; blob(g, cx, cy, 62, 48, r, 16, 0.12); g.fill(); g.strokeStyle = INK; g.lineWidth = 4; g.stroke();
      g.strokeStyle = 'rgba(100,150,60,0.6)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(w / 2, h * 0.7); g.quadraticCurveTo(cx, cy, cx + Math.cos(a) * 40, cy + Math.sin(a) * 30); g.stroke();
    }
    g.fillStyle = '#e4f6c6'; blob(g, w / 2, h * 0.55, 50, 42, r, 14, 0.08); g.fill(); g.strokeStyle = INK; g.lineWidth = 4; g.stroke();
    g.fillStyle = 'rgba(170,220,250,0.95)'; for (let k = 0; k < 5; k++) { const x = w * (0.3 + r() * 0.4), y = h * (0.4 + r() * 0.35); g.beginPath(); g.ellipse(x, y, 5, 8, 0, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); }
  });
}
function plusSprite() {
  return painted(96, 96, 0.5, (g) => {
    g.lineCap = 'round';
    for (const [c, lw] of [[INK, 24], ['#8fe06a', 13]]) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(48, 16); g.lineTo(48, 80); g.moveTo(16, 48); g.lineTo(80, 48); g.stroke(); }
  }, { center: [0.5, 0.5] });
}

export async function build() {
  await loadFonts();
  setStyle('story');
  const timing = await (await fetch('./timing_tortoise.json')).json();
  const S = (q) => { const s = timing.sentences.find(x => x.text.includes(q)); if (!s) throw new Error('no sentence: ' + q); return s.s; };
  const Wd = (q, after = 0) => { const w = timing.words.find(x => x.s >= after - 0.01 && x.w.replace(/[^\w']/g, '').toLowerCase() === q); if (!w) throw new Error('no word: ' + q); return w.s; };
  const END = timing.duration;
  const B = {
    easiest: S('Easiest pet'), wrong: S('Wrong.'), day1: S('Day one'), gone: S("it's gone"), diggers: S('diggers'), tunnel: S('tunnel right under'),
    bury: S('bury the fence'), sits: S('just sits there'), cold: S('cold blooded'), digest: S('digest food'), stone: S('flat dark stone'),
    soaks: S('soaks up heat'), uv: S('gives it UV'), nights: S('nights get cold'), burrow: S('dig it a burrow'), under: S('Underground'),
    thirsty: S('gets thirsty'), deep: S('deep bowl'), flips: S('flips over'), saucer: S('shallow saucer'), food: S('Now the food'),
    eats: S('eats every plant'), weeds: S('let the weeds grow'), dand: S('Dandelions'), wild: S('wild tortoises'), poop: S('And its poop?'),
    fert: S('fertilizes'), loop1: S('tortoise eats the weeds'), loop2: S('weeds feed the tortoise'), you: S('And you?'), mow: S('never mow'),
  };
  const wClover = Wd('clover', B.dand), wPlantain = Wd('plantain', B.dand), wLettuce = Wd('lettuce', B.eats);

  const { scene, camera, renderer, sun, hemi } = stage({ bg: 0xa9d4ee });
  renderer.localClippingEnabled = true;
  scene.add(camera);
  sun.position.set(-7, 15, 11); sun.color.set(0xfff6e8); sun.shadow.intensity = 0.4;
  Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22 }); sun.shadow.camera.updateProjectionMatrix();
  hemi.groundColor.set(0x9a8a70);
  const SKY = canvasTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8fc3ea'); gr.addColorStop(1, '#cfe8f6'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const set = (o, t, t0, t1 = Infinity, d) => { const s = Math.max(popScale(t, t0, t1, d), 0.001); o.visible = s > 0.001; if (o.isSprite) { const z = o.userData.size || (o.userData.size = o.scale.y); o.scale.set(s * z * o.userData.aspect, s * z, 1); } else o.scale.setScalar(s); return s; };
  const add = (o, x = 0, y = 0, z = 0, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; scene.add(o); return o; };
  const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };

  // ---------- world ----------
  yard(scene, { FACE });
  const PPU = 120;
  const face = facePaint(-16, 16, -12, 8 / PPU, PPU, (g, P, w, h) => { soilPaint(g, w, h, PPU, 8); g.fillStyle = INK; g.fillRect(0, 0, w, 10); }, { opaque: true });
  scene.add(face);
  const tintables = [face.material];

  const PEN = { x0: -6, x1: 6, z0: -6, z1: 8.8, h: 0.7 };
  const plank = tm(rep(canvasTex(512, 64, (g, w, h) => { g.fillStyle = '#c98f5a'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(110,60,30,0.3)'; g.lineWidth = 2; const r = R(2); for (let k = 0; k < 6; k++) { const y = 8 + r() * 48, x = r() * w; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 60, y + 3, x + 120, y - 3, x + 200, y); g.stroke(); } }), 3, 1));
  const board = (ax, az, bx, bz) => {
    const len = Math.hypot(bx - ax, bz - az);
    const b = part(len, PEN.h, 0.08, 0, { mat: plank }); b.position.set((ax + bx) / 2, PEN.h / 2, (az + bz) / 2); b.rotation.y = -Math.atan2(bz - az, bx - ax); scene.add(b);
  };
  board(PEN.x0, PEN.z0, PEN.x1, PEN.z0); board(PEN.x0, PEN.z0, PEN.x0, PEN.z1); board(PEN.x1, PEN.z0, PEN.x1, PEN.z1); board(PEN.x0, PEN.z1, PEN.x1, PEN.z1);
  for (const [x, z] of [[PEN.x0, PEN.z0], [PEN.x1, PEN.z0], [PEN.x0, PEN.z1], [PEN.x1, PEN.z1]]) { const s = part(0.12, PEN.h + 0.1, 0.12, 0xa8703f); s.position.set(x, (PEN.h + 0.1) / 2, z); scene.add(s); }

  // tunnel painting, revealed from the right as the tortoise digs (clipping plane)
  const tunClip = new THREE.Plane(new THREE.Vector3(1, 0, 0), 99);
  const tunnel = facePaint(-9.6, -2.4, -2.6, 0.8, PPU, (g, P, w, h) => {
    g.save(); below(g, P, w, h); g.lineCap = 'round'; g.lineJoin = 'round';
    const path = () => { g.beginPath(); g.moveTo(...P(TUN.xa, 0.6)); for (let i = 0; i <= 48; i++) { const c = tunnelAt(i / 48); g.lineTo(...P(c.x, c.y)); } g.lineTo(...P(TUN.xb, 0.6)); };
    path(); g.strokeStyle = INK; g.lineWidth = PPU * TUN.w + 12; g.stroke();
    path(); g.strokeStyle = '#4a3324'; g.lineWidth = PPU * TUN.w; g.stroke();
    g.restore();
  }, { z: 0.02 });
  tunnel.material.clippingPlanes = [tunClip]; scene.add(tunnel); tintables.push(tunnel.material);
  const heapGeo = new THREE.SphereGeometry(0.6, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2);
  const heaps = [TUN.xa + 0.6, TUN.xb - 0.6].map((x) => { const h = shape(heapGeo, 0xa86f45); h.scale.set(1, 0.4, 0.7); h.position.set(x, 0, FACE - 0.6); scene.add(h); return h; });
  // buried part of each side fence: cut, hatched, grows downward
  const BOARD_D = 1.9;
  const buried = [PEN.x0, PEN.x1].map(x => {
    const m = facePaint(x - 0.08, x + 0.08, -BOARD_D, 0, 240, (g, P, w, h) => {
      g.fillStyle = '#d9a46e'; g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(29,29,43,0.6)'; g.lineWidth = 2.5; for (let k = -300; k < 300; k += 10) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k - 40, h); g.stroke(); }
      g.strokeStyle = INK; g.lineWidth = 6; g.strokeRect(0, 0, w, h);
    }, { opaque: true, z: 0.035 });
    m.geometry.translate(0, -BOARD_D / 2, 0); m.position.y = 0; scene.add(m); return m;
  });
  const footW = word('1 foot deep', { color: '#ffd84a', size: 0.42 }); scene.add(footW);
  const blockX = mark('x', 0.6); scene.add(blockX);

  // basking stone, sun, heat
  const STONE = { x: -2.6, z: 2.4 };
  const sg = new THREE.DodecahedronGeometry(1.2, 2); sg.scale(1.05, 0.2, 0.85);
  const stone = add(shape(sg, 0, { mat: tm(stoneTex()) }), STONE.x, 0.1, STONE.z);
  const sunM = mark('sun', 2.6); scene.add(sunM);
  const heat = mark('heat', 1.3); scene.add(heat);
  const moon = mark('moon', 2.2); scene.add(moon);
  const coldW = word('too cold to eat', { color: '#8fd0ff', size: 0.4 }); scene.add(coldW);
  const coldWave = mark('cold', 0.9); scene.add(coldWave);
  const uvW = word('UV = strong shell', { color: '#c9a2ff', size: 0.42 }); scene.add(uvW);

  // burrow: entrance mound on top, shaft + chamber painted on the cut face
  const moundGeo = new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2); moundGeo.scale(1.15, 0.35, 0.85);
  const mound = add(shape(moundGeo, 0xa86f45), BUR.x - 0.3, 0, BUR.z);
  const mHole = new THREE.Mesh(new THREE.CircleGeometry(0.4, 24), new THREE.MeshBasicMaterial({ color: 0x2a1c12 })); mHole.position.set(0, 0.2, 0.72); mHole.rotation.x = -0.5; mHole.scale.set(1.2, 0.8, 1); mound.add(mHole);
  const burrowHole = facePaint(BUR.x - 2.3, BUR.x + 2.3, -3.0, 0.8, PPU, (g, P, w, h) => {
    g.save(); below(g, P, w, h); g.lineCap = 'round';
    const sh = () => { g.beginPath(); g.moveTo(...P(BUR.x - 0.6, 0.6)); g.quadraticCurveTo(...P(BUR.x - 0.7, -0.6), ...P(BUR.x - 0.3, -1.3)); };
    sh(); g.strokeStyle = INK; g.lineWidth = PPU * 0.8 + 12; g.stroke(); sh(); g.strokeStyle = '#3d2a1e'; g.lineWidth = PPU * 0.8; g.stroke();
    const ch = []; for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; ch.push(P(BUR.x + Math.cos(a) * 1.5, BUR.cy + Math.sin(a) * 0.8)); }
    smooth(g, ch); g.fillStyle = '#2f2017'; g.fill(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke();
    g.restore();
  }, { z: 0.02 });
  scene.add(burrowHole); tintables.push(burrowHole.material);
  const straw = facePaint(BUR.x - 2.3, BUR.x + 2.3, -3.0, 0.3, PPU, (g, P) => {
    const r = R(10); g.lineCap = 'round';
    for (let i = 0; i < 220; i++) {
      const a = r() * 6.283, rr = 0.82 + r() * 0.25, [x, y] = P(BUR.x + Math.cos(a) * 1.5 * rr, BUR.cy + Math.sin(a) * 0.8 * rr);
      const ang = a + Math.PI / 2 + (r() - 0.5) * 0.8, L = 14 + r() * 18;
      g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(x - Math.cos(ang) * L, y - Math.sin(ang) * L); g.lineTo(x + Math.cos(ang) * L, y + Math.sin(ang) * L); g.stroke();
      g.strokeStyle = ['#f0cf6a', '#e2b84f', '#f6dc86'][i % 3]; g.lineWidth = 3.5; g.stroke();
    }
    for (let i = 0; i < 80; i++) { const [x, y] = P(BUR.x + (r() - 0.5) * 2.3, BUR.cy - 0.7 + r() * 0.16); g.strokeStyle = ['#f0cf6a', '#e2b84f'][i % 2]; g.lineWidth = 5; g.beginPath(); g.moveTo(x - 20, y); g.lineTo(x + 20, y + (r() - 0.5) * 6); g.stroke(); }
  }, { z: 0.025 });
  scene.add(straw); tintables.push(straw.material);
  const warmW = word('warm', { color: '#ff9a4a', size: 0.5 }); scene.add(warmW);
  const coldN = word('cold', { color: '#8fd0ff', size: 0.55, tilt: 0.05 }); scene.add(coldN);
  const zzz = mark('zzz', 0.8); scene.add(zzz);

  // water: deep bowl (bad) then sunken saucer (good)
  const WAT = { x: 2.0, z: 3.6 };
  const deepBowl = add(new THREE.Group(), WAT.x, 0, WAT.z);
  deepBowl.add(at(cyl(0.95, 0.8, 1.1, 0, { mat: plastic(0xd6eef6, { transparent: true, opacity: 0.55, side: THREE.DoubleSide }), open: true }), 0, 0.55, 0));
  deepBowl.add(at(cyl(0.82, 0.82, 0.05, 0, { outline: 0, mat: plastic(0x6fc0e6, { transparent: true, opacity: 0.85 }) }), 0, 0.95, 0));
  const dangerW = word('danger', { color: '#ff5a4a', size: 0.55 }); scene.add(dangerW);
  const saucer = add(new THREE.Group(), WAT.x, 0, WAT.z);
  saucer.add(at(cyl(1.15, 1.0, 0.1, 0xc07a55), 0, 0.03, 0));
  const rip = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#7cc8ea'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = 5; for (let k = 1; k < 4; k++) { g.beginPath(); g.arc(w * 0.45, h * 0.5, k * 26, 0.3, 2.4); g.stroke(); } });
  saucer.add(at(cyl(1.0, 1.0, 0.04, 0, { outline: 0, mat: new THREE.MeshBasicMaterial({ map: rip }) }), 0, 0.085, 0));
  const thirstyW = word('thirsty', { color: '#7fd0ff', size: 0.5 }); scene.add(thirstyW);
  const okSaucer = mark('check', 0.8); scene.add(okSaucer);

  // store lettuce
  const LET = { x: -1.6, z: 5.8 };
  const lettuce = add(lettuceSprite(), LET.x, 0, LET.z);
  const waterW = word('mostly water', { color: '#7fd0ff', size: 0.45 }); scene.add(waterW);
  const dollarW = word('$$$', { color: '#8fe06a', size: 0.55, tilt: 0.06 }); scene.add(dollarW);

  // weeds
  const weeds = []; const rw = mulberry(17); const kinds = ['dand', 'clover', 'plant'];
  for (let i = 0; i < 34; i++) {
    let x, z, tries = 0;
    do { x = lerp(PEN.x0 + 0.8, PEN.x1 - 0.8, rw()); z = lerp(PEN.z0 + 0.8, PEN.z1 - 0.8, rw()); tries++; }
    while (tries < 30 && (Math.hypot(x - STONE.x, z - STONE.z) < 1.6 || Math.hypot(x - WAT.x, z - WAT.z) < 1.5 || Math.hypot(x - BUR.x, z - BUR.z) < 1.5 || Math.hypot(x - LET.x, z - LET.z) < 1.0));
    const kind = kinds[i % 3]; const g = weedSprite(kind, i + 100); g.position.set(x, 0, z); scene.add(g);
    weeds.push({ g, kind, x, z, t0: 0 });
  }
  weeds.forEach((w, i) => { w.t0 = w.kind === 'dand' ? B.dand + 0.05 * i : w.kind === 'clover' ? wClover + 0.03 * i : wPlantain + 0.03 * i; });
  const nameWs = [['dandelion', '#ffd84a', () => B.dand], ['clover', '#8fe06a', () => wClover], ['plantain', '#c4ec8e', () => wPlantain]]
    .map(([txt, color, tf]) => { const l = word(txt, { color, size: 0.6 }); l.position.set(0, 2.3, 5.2); scene.add(l); return { l, tf }; });

  // poop + fertilize
  const poops = []; for (let i = 0; i < 4; i++) { const p = shape(new THREE.SphereGeometry(0.13, 12, 8), 0x6a4a35); p.children.forEach(c => c.scale.multiply(new THREE.Vector3(1, 0.6, 1.3))); scene.add(p); poops.push(p); }
  const plus = []; for (let i = 0; i < 6; i++) { const l = plusSprite(); scene.add(l); plus.push(l); }

  // loop arrows: tortoise -> poop -> weeds -> tortoise (flat ribbons with a thin ink rim)
  const N = { tort: new THREE.Vector3(0.6, 1.7, 6.2), poop: new THREE.Vector3(-4.3, 1.6, 0.3), weeds: new THREE.Vector3(3.6, 1.6, 0.6) };
  const OUT = new THREE.MeshBasicMaterial({ color: 0x1d1d2b, side: THREE.BackSide });
  const mkArrow = (a, b, color) => {
    const mid = a.clone().add(b).multiplyScalar(0.5); mid.y += 1.1;
    const dir = b.clone().sub(a).normalize();
    const curve = new THREE.QuadraticBezierCurve3(a.clone().addScaledVector(dir, 1.3), mid, b.clone().addScaledVector(dir, -1.6));
    const g = new THREE.Group();
    const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.15, 10, false), new THREE.MeshBasicMaterial({ color })); g.add(m);
    const o = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.19, 10, false), OUT); g.add(o);
    const head = new THREE.Group();
    head.add(new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.75, 16), new THREE.MeshBasicMaterial({ color })));
    const ho = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.85, 16), OUT); head.add(ho);
    head.position.copy(curve.getPoint(1)).addScaledVector(curve.getTangent(1), 0.3);
    head.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), curve.getTangent(1)); g.add(head);
    scene.add(g); return { g, m, o, head, n: m.geometry.index.count };
  };
  const arrows = [mkArrow(N.tort, N.poop, 0xb07040), mkArrow(N.poop, N.weeds, 0x8fe06a), mkArrow(N.weeds, N.tort, 0xffd84a)];
  const nodeWs = [['tortoise', '#ffffff', N.tort], ['poop', '#e0a070', N.poop], ['weeds', '#8fe06a', N.weeds]].map(([s, c, p]) => { const l = word(s, { color: c, size: 0.9 }); l.position.copy(p).add(new THREE.Vector3(0, 0.9, 0)); scene.add(l); return l; });

  // characters & ending props
  const T = tortoise(); T.rotation.order = 'YXZ'; scene.add(T);
  const shellMat = T.userData.shell.userData.mesh?.material;
  const owner = add(person(), 2.6, 0, 7.6, 0.25);
  const mower = add(new THREE.Group(), 7.4, 0, 6.6, -0.5);
  mower.add(at(part(1.2, 0.4, 0.9, 0xd9584a), 0, 0.42, 0));
  mower.add(at(part(0.6, 0.22, 0.45, 0x3a3a44), 0, 0.73, 0));
  for (const [x, z] of [[-0.5, -0.45], [0.5, -0.45], [-0.5, 0.45], [0.5, 0.45]]) { const wh = cyl(0.17, 0.17, 0.12, 0x2a2a33); wh.rotation.z = Math.PI / 2; wh.position.set(x * 1.15, 0.17, z); mower.add(wh); }
  const handle = cyl(0.035, 0.035, 1.4, 0x7a7a88); handle.position.set(0, 1.0, -0.75); handle.rotation.x = -0.6; mower.add(handle);
  const sign = add(new THREE.Group(), PEN.x1 - 1.6, 0, PEN.z1 - 1.2, -0.15);
  sign.add(at(part(0.12, 1.1, 0.12, 0xa8703f), 0, 0.55, 0));
  sign.add(at(part(2.4, 0.95, 0.08, 0xf2e6cc), 0, 1.5, 0));
  const signTxt = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.82), new THREE.MeshBasicMaterial({ transparent: true, map: canvasTex(512, 190, (g) => {
    g.fillStyle = '#3f8a3a'; g.textAlign = 'center'; g.font = `700 80px ${FONT}`; g.fillText('no mow', 256, 92); g.font = `600 60px ${FONT}`; g.fillText('zone', 256, 164);
  }) }));
  signTxt.position.set(0, 1.5, 0.05); sign.add(signTxt);
  const wrongW = word('wrong', { color: '#ff5a4a', size: 0.6, tilt: -0.06 }); scene.add(wrongW);
  const goneW = word('?', { color: '#ffffff', size: 0.8 }); scene.add(goneW);

  // ---------- camera ----------
  const K = (t, a, d, az, el, fov = 34) => [t, { at: a, d, az, el, fov }];
  const CK = [
    K(0, [0.6, 1.0, 5.2], 10, 14, 14),
    K(B.easiest, [0, 0.6, 4.2], 7.5, 18, 12),
    K(B.day1, [0, 0.5, 2], 22, 18, 22),
    K(B.gone, [-3.0, 0.6, 6.0], 12, 22, 18),
    K(B.diggers, [-6.0, -0.9, FACE], 14, 4, 6),
    K(B.sits, [0, 0.7, 4.2], 8.5, 20, 14),
    K(B.stone, [STONE.x, 0.7, STONE.z], 9, 22, 14),
    K(B.uv, [STONE.x, 1.8, STONE.z - 1], 12, 16, 12),
    K(B.nights, [1, 1.0, 3], 21, 22, 18),
    K(B.burrow, [BUR.x - 0.3, -1.1, FACE], 12.5, -8, 8),
    K(B.thirsty, [WAT.x - 0.8, 0.7, WAT.z + 0.2], 8.5, 18, 20),
    K(B.food, [LET.x + 1.0, 0.7, LET.z], 9.5, 10, 16),
    K(B.weeds, [0, 0.4, 2], 22, 18, 30),
    K(B.dand, [0, 0.6, 5.2], 11, 10, 20),
    K(B.poop, [-3.7, 0.5, 0.4], 7.5, -35, 22),
    K(B.fert, [0, 1.0, 1.4], 24, 18, 40, 38),
    K(B.you, [3.2, 1.8, 6.6], 12, 14, 10),
  ];

  // ---------- tortoise path ----------
  const DAY = new THREE.Color(0xb4dbf2), NIGHT = new THREE.Color(0x2b3557), tmp = new THREE.Color();
  const TS = 0.5; // tortoise scale inside the cut-face tunnel
  const tunnelY = (u) => tunnelAt(u).y - TUN.w / 2 + 0.05;
  function tortoiseState(t) {
    const st = { x: 0, y: 0, z: 4, ry: 0.3, pitch: 0, walk: 0, tuck: 0, chew: 0, flip: 0, dig: 0, scale: 1, vis: true };
    const walkTo = (ax, az, bx, bz, t0, t1) => { const k = sm(span(t, t0, t1)); st.x = lerp(ax, bx, k); st.z = lerp(az, bz, k); if (k > 0 && k < 1) { st.walk = t * 1.2; st.ry = Math.atan2(bx - ax, bz - az); } return k; };
    const inTunnel = (u) => { const c = tunnelAt(u), c2 = tunnelAt(Math.min(1, u + 0.01)), dx = c2.x - c.x, dy = tunnelY(u + 0.01) - tunnelY(u); st.x = c.x; st.y = tunnelY(u); st.z = FACE + 0.12; st.ry = -Math.PI / 2; st.scale = TS; st.pitch = Math.atan2(-dy, -dx); };
    if (t < B.day1) { st.x = Math.sin(t * 0.3) * 0.3; st.walk = t * 0.6; st.ry = 0.3 + Math.sin(t * 0.3) * 0.3; return st; }
    if (t < B.gone) { walkTo(0, 4, -4.4, 7.4, B.day1 + 0.3, B.gone - 0.2); return st; }
    if (t < B.diggers) { st.vis = false; return st; }
    if (t < B.bury) { const u = span(t, B.diggers + 0.3, B.bury - 0.3); inTunnel(u); st.dig = t; st.walk = t * 2; if (u >= 1) st.vis = false; return st; }
    if (t < B.sits) { const k = span(t, B.bury + 0.6, B.sits - 0.6); inTunnel(Math.min(k, 0.33)); st.dig = k < 0.95 ? t : 0; st.walk = k < 0.95 ? t * 2 : 0; return st; }
    if (t < B.stone + 0.6) { st.x = 0; st.z = 4.2; st.tuck = 1 - sm(span(t, B.stone + 0.2, B.stone + 0.6)) * 0.3; return st; }
    if (t < B.nights) { walkTo(0, 4.2, STONE.x, STONE.z, B.stone + 0.6, B.soaks + 0.2); st.y = 0.24 * sm(span(t, B.soaks - 0.3, B.soaks + 0.2)); st.tuck = Math.max(0, 0.7 - span(t, B.stone + 0.6, B.soaks) * 0.7); if (t > B.soaks + 0.2) st.ry = 0.5; return st; }
    if (t < B.burrow + 1.0) { walkTo(STONE.x, STONE.z, BUR.x - 0.3, BUR.z + 1.0, B.nights + 0.2, B.burrow + 0.8); return st; }
    if (t < B.thirsty) { st.x = BUR.x; st.y = BUR.cy - 0.75; st.z = FACE + 0.15; st.ry = Math.PI / 2 - 0.2; st.tuck = 0.7; st.scale = 0.6; return st; }
    if (t < B.flips) { st.x = WAT.x - 1.6; st.z = WAT.z + 0.6; st.ry = 1.6; walkTo(WAT.x - 2.4, WAT.z + 0.4, WAT.x - 1.6, WAT.z + 0.2, B.deep, B.flips - 0.2); return st; }
    if (t < B.saucer) { const k = sm(span(t, B.flips, B.flips + 0.8)); st.x = lerp(WAT.x - 1.6, WAT.x, k); st.z = lerp(WAT.z + 0.2, WAT.z, k); st.y = Math.sin(k * Math.PI) * 1.2 + k * 0.1; st.flip = k; st.ry = 1.6; st.scale = 0.7; if (k >= 1) st.walk = t * 3; return st; }
    if (t < B.food) { st.ry = 1.6; walkTo(WAT.x - 2.4, WAT.z + 0.2, WAT.x - 0.4, WAT.z, B.saucer + 0.5, B.food - 0.4); st.y = st.x > WAT.x - 1.1 ? 0.06 : 0; if (t > B.food - 0.8) st.chew = t; return st; }
    if (t < B.weeds) { walkTo(WAT.x - 0.4, WAT.z, LET.x + 1.9, LET.z - 0.1, B.food + 0.2, B.eats + 0.4); if (t > B.eats + 0.4) { st.ry = -Math.PI / 2; st.chew = t; } return st; }
    const wx = (tt) => { const a = (tt - B.weeds) * 0.35; return [-1 + Math.sin(a) * 2.2, 3.5 + Math.cos(a * 0.8) * 1.4]; };
    if (t < B.dand) { const a = (t - B.weeds) * 0.35; [st.x, st.z] = wx(t); st.ry = Math.atan2(Math.cos(a) * 2.2, -Math.sin(a * 0.8) * 1.1); st.walk = t; st.chew = Math.sin(t) > 0.4 ? t : 0; return st; }
    const [ex, ez] = wx(B.dand);
    if (t < B.poop) { walkTo(ex, ez, -3.0, 0.2, B.dand, B.wild + 0.5); if (t > B.wild + 0.5) { st.ry = Math.PI / 2; st.chew = t; } return st; }
    if (t < B.fert + 0.3) { st.x = -3.0; st.z = 0.2; st.ry = Math.PI / 2; return st; }
    walkTo(-3.0, 0.2, 1.0, 5.8, B.fert + 0.3, B.loop1 + 0.8); if (t > B.loop1 + 0.8) { st.ry = 0.2 + Math.sin(t * 0.3) * 0.2; st.chew = t > B.mow ? 0 : (Math.sin(t * 0.8) > 0 ? t : 0); } return st;
  }

  function update(t) {
    const n = sm(span(t, B.nights - 0.4, B.nights + 0.6)) * (1 - sm(span(t, B.thirsty - 0.5, B.thirsty + 0.5)));
    if (n < 0.01) scene.background = SKY; else { tmp.copy(DAY).lerp(NIGHT, n); scene.background = tmp; }
    sun.intensity = lerp(1.7, 0.45, n); hemi.intensity = lerp(2.0, 0.85, n);
    hemi.color.set(0xffffff).lerp(new THREE.Color(0x8a98d0), n);
    const faceTint = new THREE.Color(0xffffff).lerp(new THREE.Color(0x8e95b8), n);
    tintables.forEach(m => m.color.copy(faceTint));
    moon.visible = n > 0.05; moon.position.set(-1, 10.5, -16); moon.material.opacity = n;

    const s = tortoiseState(t);
    T.visible = s.vis; T.position.set(s.x, s.y, s.z); T.rotation.set(s.pitch, s.ry, 0); T.scale.setScalar(s.scale);
    T.pose({ walk: s.walk, tuck: s.tuck, chew: s.chew, flip: s.flip, dig: s.dig });
    if (shellMat) shellMat.color.setScalar(lerp(0.9, 1.0, sm(span(t, B.uv, B.uv + 1.2))));
    const section = s.z > FACE; T.traverse(o => { if (o.isMesh) o.castShadow = !section; });

    wrongW.position.set(0, 2.2, 4.2); set(wrongW, t, B.wrong, B.day1);
    goneW.position.set(-3.0, 1.8, 6.2); set(goneW, t, B.gone + 0.2, B.diggers);

    // tunnel: first escape, then blocked by the buried fence
    let reveal = null;
    if (t > B.diggers + 0.2 && t < B.bury + 0.1) reveal = tunnelAt(span(t, B.diggers + 0.3, B.bury - 0.3)).x - 0.5;
    if (t > B.bury + 0.5 && t < B.sits) reveal = Math.max(tunnelAt(Math.min(span(t, B.bury + 0.6, B.sits - 0.6), 0.33)).x - 0.5, PEN.x0 + 0.08);
    tunnel.visible = reveal !== null; if (reveal !== null) tunClip.constant = -reveal;
    heaps[0].visible = tunnel.visible; heaps[1].visible = t > B.tunnel && t < B.bury;
    buried.forEach(m => { const k = sm(span(t, B.bury + 0.1, B.bury + 0.8)); m.visible = k > 0.01; m.scale.set(1, Math.max(0.001, k), 1); });
    footW.position.set(-7.3, -1.2, FACE + 0.6); set(footW, t, B.bury + 0.7, B.sits);
    blockX.position.set(-5.6, -0.75, FACE + 0.6); set(blockX, t, B.bury + 2.2, B.sits);
    // cold, stone, sun
    coldW.position.set(0, 1.85, 4.2); set(coldW, t, B.cold, B.stone);
    coldWave.position.set(-0.9, 1.0, 4.6); set(coldWave, t, B.cold + 0.3, B.stone);
    set(stone, t, B.stone + 0.1);
    sunM.position.set(STONE.x + 1.2, 5.0, STONE.z - 4); sunM.visible = t > B.stone && t < B.nights; sunM.material.rotation = t * 0.2;
    heat.visible = t > B.soaks && t < B.nights; heat.position.set(STONE.x - 0.1, 1.75 + (t * 0.4 % 0.2), STONE.z - 0.3); heat.material.opacity = 0.65 + 0.35 * Math.sin(t * 5);
    uvW.position.set(STONE.x - 0.4, 3.0, STONE.z); set(uvW, t, B.uv + 0.1, B.nights);
    // burrow
    set(mound, t, B.burrow + 0.1);
    const bk = sm(span(t, B.burrow + 0.3, B.burrow + 0.9)); burrowHole.visible = bk > 0.01; burrowHole.material.opacity = bk;
    const sk = sm(span(t, B.burrow + 0.9, B.burrow + 1.6)); straw.visible = sk > 0.01; straw.material.opacity = sk;
    warmW.position.set(BUR.x - 1.55, -1.25, FACE + 0.7); set(warmW, t, B.under + 0.1, B.thirsty);
    coldN.position.set(BUR.x - 1.2, 2.3, FACE - 0.5); set(coldN, t, B.nights + 0.3, B.thirsty);
    zzz.position.set(BUR.x + 0.9, BUR.cy + 0.35 + Math.sin(t * 2) * 0.06, FACE + 0.5); zzz.visible = t > B.burrow + 1.6 && t < B.thirsty;
    // water
    thirstyW.position.set(WAT.x - 1.8, 1.8, WAT.z + 0.6); set(thirstyW, t, B.thirsty + 0.3, B.deep);
    set(deepBowl, t, B.deep, B.saucer);
    dangerW.position.set(WAT.x - 0.4, 1.9, WAT.z + 0.8); set(dangerW, t, B.flips + 0.6, B.saucer);
    set(saucer, t, B.saucer + 0.3);
    okSaucer.position.set(WAT.x + 0.2, 1.3, WAT.z + 0.4); set(okSaucer, t, B.saucer + 1.4, B.food);
    // food
    set(lettuce, t, B.eats, B.weeds); if (t > B.eats + 0.6 && t < B.weeds) { const k = Math.max(0.05, 1 - span(t, B.eats + 0.6, B.weeds - 0.2) * 0.9); lettuce.scale.set(1.3 * lettuce.userData.aspect * k, 1.3 * k, 1); }
    dollarW.position.set(LET.x + 0.9, 2.0, LET.z); set(dollarW, t, B.eats + 0.3, wLettuce - 0.1);
    waterW.position.set(LET.x + 0.9, 2.0, LET.z); set(waterW, t, wLettuce, B.weeds);
    // weeds
    weeds.forEach((w, i) => {
      let sc = popScale(t, w.t0);
      if (t > B.weeds && t < B.dand) sc = Math.max(sc, popScale(t, B.weeds + 0.3 + i * 0.02) * 0.45);
      if (t > B.fert) sc *= 1 + 0.35 * sm(span(t, B.fert + i * 0.03, B.fert + 0.8 + i * 0.03));
      w.g.visible = sc > 0.01; const z = Math.max(0.001, sc); w.g.scale.set(z * w.g.userData.aspect, z, 1);
    });
    nameWs.forEach(({ l, tf }, i) => set(l, t, tf(), i < 2 ? nameWs[i + 1].tf() - 0.05 : B.wild + 0.6));
    // poop & fertilize
    poops.forEach((p, i) => { set(p, t, B.poop + 0.3 + i * 0.25); p.position.set(-4.75 + (i % 2) * 0.35, 0.06, 0.05 + Math.floor(i / 2) * 0.35); });
    plus.forEach((p, i) => { const w = weeds[i * 5]; const t0 = B.fert + 0.2 + i * 0.12; const k = span(t, t0, t0 + 1.2); p.visible = k > 0 && k < 1; p.position.set(w.x, 1.1 + k * 1.2, w.z); const z = 0.5 * (1 - k * 0.5); p.scale.set(z, z, 1); });
    // loop arrows
    const fade = t < B.you + 0.3;
    [B.poop + 0.6, B.fert + 0.3, B.loop2].forEach((b, i) => {
      const a = arrows[i]; const k = sm(span(t, b, b + 0.9));
      a.g.visible = k > 0 && fade && t > B.poop;
      const cnt = Math.max(3, Math.floor(a.n * k / 3) * 3);
      a.m.geometry.setDrawRange(0, cnt); a.o.geometry.setDrawRange(0, cnt); a.head.visible = k > 0.95;
      set(nodeWs[i], t, B.fert - 0.2 + i * 0.1, B.you + 0.2);
    });
    // owner + ending
    owner.visible = mower.visible = t > B.you - 0.6;
    owner.pose({ wave: t > B.mow ? t : 0, look: -0.2, nod: t > B.you && t < B.mow ? Math.sin(t * 5) * 0.05 : 0 });
    set(sign, t, B.mow + 0.2);

    cameraAt(camera, CK, t);
    drift(camera, t, 0.08);
  }

  update(0);
  return { scene, camera, renderer, update, duration: END };
}
