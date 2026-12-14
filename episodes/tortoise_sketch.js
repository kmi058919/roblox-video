// Episode 2 (sketch look): the backyard tortoise. Same narration and beats as tortoise.js.
import {
  THREE, stage, setStyle, part, cyl, shape, plastic, canvasTex, paperOverlay,
  cameraAt, drift, popScale, span, sm, lerp, mulberry,
} from '../kit/kit.js';
import {
  INK, tm, blob, wobble, painted, strokesSprite, tortoise, person, backyard, tag, loadFont, plankTex,
} from '../kit/sketch.js';

const R = (seed) => mulberry(seed);
const FACE = 9.0;

// ---------- cut-face paintings ----------
/** Canvas mapped to a world rectangle on the cut face. draw(g, P, w, h) with P(x,y) world->px. */
function facePaint(x0, x1, y0, y1, ppu, draw, { opaque = false } = {}) {
  const w = Math.round((x1 - x0) * ppu), h = Math.round((y1 - y0) * ppu);
  const P = (x, y) => [(x - x0) * ppu, (y1 - y) * ppu];
  const tex = canvasTex(w, h, (g) => draw(g, P, w, h));
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: !opaque, depthWrite: opaque });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, y1 - y0), mat);
  m.position.set((x0 + x1) / 2, (y0 + y1) / 2, FACE + 0.01);
  return m;
}
function soil(g, P, w, h) {
  const r = R(31), [, yTop] = P(0, 0);
  const grd = g.createLinearGradient(0, 0, 0, h);
  grd.addColorStop(0, '#7a5534'); grd.addColorStop(0.05, '#8e6640'); grd.addColorStop(0.3, '#a47a4c'); grd.addColorStop(1, '#86613e');
  g.fillStyle = grd; g.fillRect(0, 0, w, h);
  const u = w / 30; // ~ px per world unit
  g.strokeStyle = 'rgba(60,40,20,0.5)'; g.lineWidth = 4; g.beginPath();
  for (let x = 0; x <= w; x += 24) g.lineTo(x, yTop + u * 0.5 + Math.sin(x / 80) * 12 + r() * 10); g.stroke();
  g.strokeStyle = 'rgba(230,210,170,0.5)'; g.lineWidth = 2.5;
  for (let i = 0; i < 420; i++) { const x = r() * w; g.beginPath(); g.moveTo(x, yTop); let y = yTop, xx = x; for (let k = 0; k < 5; k++) { xx += (r() - 0.5) * 18; y += 10 + r() * 16; g.lineTo(xx, y); } g.stroke(); }
  for (let i = 0; i < 60000; i++) { g.fillStyle = r() < 0.5 ? 'rgba(60,38,18,0.33)' : 'rgba(225,190,140,0.33)'; g.fillRect(r() * w, yTop + r() * h, 2 + r() * 3, 2 + r() * 3); }
  g.strokeStyle = 'rgba(90,60,30,0.25)'; g.lineWidth = 3;
  for (let i = 0; i < 160; i++) { const x = r() * w, y = yTop + u + r() * (h - u); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 60, y + 8, x + 140 + r() * 80, y); g.stroke(); }
  for (let i = 0; i < 260; i++) {
    const x = r() * w, y = yTop + u * 0.8 + r() * (h - u), rx = 10 + r() * 24;
    g.fillStyle = ['#c9b79a', '#a89780', '#d6c8ae', '#8f826f'][i % 4]; blob(g, x, y, rx, rx * (0.55 + r() * 0.3), r, 9, 0.1); g.fill();
    g.strokeStyle = INK; g.lineWidth = 4; g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.35)'; blob(g, x - rx * 0.3, y - rx * 0.2, rx * 0.3, rx * 0.15, r, 6); g.fill();
  }
  for (const [wx, wy] of [[-10, -3.2], [9.5, -2.6], [0.5, -4.2]]) {
    const [x, y] = P(wx, wy); g.lineCap = 'round';
    for (const [c, lw] of [[INK, 18], ['#d98f86', 11]]) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); for (let k = 0; k < 30; k++) g.lineTo(x + k * 5, y + Math.sin(k / 4) * 12); g.stroke(); }
  }
}
function hollow(g, pts, r, lw = 7) {
  wobble(g, pts);
  const ys = pts.map(p => p[1]);
  const gg = g.createLinearGradient(0, Math.min(...ys), 0, Math.max(...ys));
  gg.addColorStop(0, '#2e1d10'); gg.addColorStop(1, '#4a3019'); g.fillStyle = gg; g.fill();
  g.strokeStyle = INK; g.lineWidth = lw; g.stroke();
  g.fillStyle = '#6b4a2b';
  for (let i = 0; i < pts.length; i += 2) { const [x, y] = pts[i]; g.beginPath(); g.arc(x + (r() - 0.5) * 12, y + (r() - 0.5) * 12, 4 + r() * 5, 0, 7); g.fill(); }
}
const TUN = { xa: -3.7, xb: -8.3, depth: 1.25, rad: 0.5 };
const tunnelAt = (u) => ({ x: lerp(TUN.xa, TUN.xb, u), y: -0.3 - TUN.depth * Math.sin(u * Math.PI) });
const BUR = { x: 4.3, z: 7.2, cy: -1.85 };

// ---------- painted props ----------
function weedSprite(kind, seed) {
  return painted(192, 192, 1.0, (g, w, h) => {
    const r = R(seed); g.lineJoin = g.lineCap = 'round';
    const leaf = (ang, L, W, col, teeth = 0) => {
      g.save(); g.translate(w / 2, h - 18); g.rotate(ang);
      g.beginPath(); g.moveTo(0, 0);
      for (let k = 0; k <= 8; k++) { const y = -L * k / 8, ww = W * Math.sin(Math.PI * k / 8) * (teeth && k % 2 ? 0.55 : 1); g.lineTo(ww, y); }
      for (let k = 8; k >= 0; k--) { const y = -L * k / 8, ww = W * Math.sin(Math.PI * k / 8) * (teeth && k % 2 ? 0.55 : 1); g.lineTo(-ww, y); }
      g.closePath(); g.fillStyle = col; g.fill(); g.strokeStyle = INK; g.lineWidth = 4; g.stroke();
      g.strokeStyle = 'rgba(30,50,20,0.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -L * 0.9); g.stroke();
      g.restore();
    };
    if (kind === 'dand') {
      for (let i = 0; i < 6; i++) leaf(-1.3 + i * 0.52, 70 + r() * 15, 16, ['#6f9450', '#7fa35a'][i % 2], 1);
      g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.moveTo(w / 2, h - 20); g.quadraticCurveTo(w / 2 + 8, h * 0.5, w / 2 + 4, 52); g.stroke();
      g.strokeStyle = '#8fb060'; g.lineWidth = 4; g.stroke();
      for (let k = 0; k < 18; k++) { const a = k / 18 * 6.283; g.fillStyle = '#f2c94c'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.ellipse(w / 2 + 4 + Math.cos(a) * 16, 44 + Math.sin(a) * 12, 10, 5, a, 0, 7); g.fill(); g.stroke(); }
      g.fillStyle = '#e8b33a'; g.beginPath(); g.arc(w / 2 + 4, 44, 12, 0, 7); g.fill(); g.stroke();
    } else if (kind === 'clover') {
      for (let i = 0; i < 5; i++) {
        const bx = w / 2 + (i - 2) * 26, top = h - 50 - r() * 50;
        g.strokeStyle = '#6a8f4a'; g.lineWidth = 4; g.beginPath(); g.moveTo(w / 2, h - 18); g.lineTo(bx, top); g.stroke();
        for (let k = 0; k < 3; k++) { const a = k * 2.09 - 1.57; g.fillStyle = '#7fa35a'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.arc(bx + Math.cos(a) * 11, top + Math.sin(a) * 11, 11, 0, 7); g.fill(); g.stroke(); g.strokeStyle = 'rgba(240,250,230,0.8)'; g.lineWidth = 2; g.beginPath(); g.arc(bx + Math.cos(a) * 11, top + Math.sin(a) * 11, 5, 0.5, 2.6); g.stroke(); }
      }
      g.strokeStyle = '#6a8f4a'; g.lineWidth = 4; g.beginPath(); g.moveTo(w / 2, h - 18); g.lineTo(w / 2 + 30, 40); g.stroke();
      g.fillStyle = '#f1e4ea'; g.strokeStyle = INK; g.lineWidth = 3; blob(g, w / 2 + 30, 36, 18, 16, r, 12, 0.2); g.fill(); g.stroke();
      g.strokeStyle = 'rgba(200,140,170,0.7)'; g.lineWidth = 2; for (let k = 0; k < 8; k++) { g.beginPath(); g.moveTo(w / 2 + 22 + r() * 16, 26 + r() * 20); g.lineTo(w / 2 + 26 + r() * 10, 30 + r() * 16); g.stroke(); }
    } else {
      for (let i = 0; i < 6; i++) leaf(-1.25 + i * 0.5, 62 + r() * 10, 26, ['#5f8446', '#6f9450'][i % 2]);
      g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(w / 2, h - 20); g.lineTo(w / 2 - 6, 28); g.stroke();
      g.strokeStyle = '#8a7350'; g.lineWidth = 3; g.stroke();
      g.fillStyle = '#6b5638'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.ellipse(w / 2 - 7, 38, 7, 22, 0, 0, 7); g.fill(); g.stroke();
    }
  });
}
function lettuceSprite() {
  return painted(256, 220, 1.3, (g, w, h) => {
    const r = R(44);
    for (let i = 0; i < 9; i++) {
      const a = -2.6 + i * 0.65, cx = w / 2 + Math.cos(a) * 60, cy = h * 0.62 + Math.sin(a) * 40;
      g.fillStyle = i % 2 ? '#c8e09a' : '#b4d283'; blob(g, cx, cy, 62, 48, r, 16, 0.18); g.fill(); g.strokeStyle = INK; g.lineWidth = 5; g.stroke();
      g.strokeStyle = 'rgba(120,150,70,0.7)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(w / 2, h * 0.7); g.quadraticCurveTo(cx, cy, cx + Math.cos(a) * 40, cy + Math.sin(a) * 30); g.stroke();
    }
    g.fillStyle = '#e3f0c4'; blob(g, w / 2, h * 0.55, 50, 42, r, 14, 0.12); g.fill(); g.strokeStyle = INK; g.lineWidth = 5; g.stroke();
    g.fillStyle = 'rgba(160,210,240,0.9)'; for (let k = 0; k < 5; k++) { const x = w * (0.3 + r() * 0.4), y = h * (0.4 + r() * 0.35); g.beginPath(); g.ellipse(x, y, 5, 8, 0, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); }
  });
}
function plusSprite() {
  return painted(96, 96, 0.5, (g) => {
    g.lineCap = 'round';
    for (const [c, lw] of [[INK, 26], ['#a6d36a', 14]]) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(48, 16); g.lineTo(48, 80); g.moveTo(16, 48); g.lineTo(80, 48); g.stroke(); }
  });
}

export async function build() {
  await loadFont();
  setStyle('sketch');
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

  const { scene, camera, renderer, sun, hemi } = stage({ bg: 0xbfdbe6 });
  renderer.localClippingEnabled = true;
  scene.add(camera); paperOverlay(camera, 0.11);
  sun.position.set(-8, 16, 12); sun.color.set(0xfff0d8);
  Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20 }); sun.shadow.camera.updateProjectionMatrix();
  const set = (o, t, t0, t1 = Infinity, d) => { const s = Math.max(popScale(t, t0, t1, d), 0.001); o.visible = s > 0.001; if (o.isSprite) { const z = o.userData.size || (o.userData.size = o.scale.y); o.scale.set(s * z * o.userData.aspect, s * z, 1); } else o.scale.setScalar(s); return s; };
  const add = (o, x = 0, y = 0, z = 0, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; scene.add(o); return o; };
  const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };

  // ---------- world ----------
  backyard(scene, { FACE });
  const face = facePaint(-15, 15, -12, 0.0, 136, soil, { opaque: true }); scene.add(face);
  const tintables = [face.material];

  const PEN = { x0: -6, x1: 6, z0: -6, z1: 8.8, h: 0.8 };
  const penMat = tm(plankTex('#c99a66', false, 2));
  const board = (ax, az, bx, bz) => {
    const len = Math.hypot(bx - ax, bz - az);
    const b = part(len, PEN.h, 0.14, 0, { mat: penMat }); b.position.set((ax + bx) / 2, PEN.h / 2, (az + bz) / 2); b.rotation.y = -Math.atan2(bz - az, bx - ax); scene.add(b);
    const n = Math.ceil(len / 2.5);
    for (let i = 0; i <= n; i++) { const p = part(0.2, PEN.h + 0.22, 0.2, 0x9c7048); p.position.set(lerp(ax, bx, i / n), (PEN.h + 0.22) / 2, lerp(az, bz, i / n)); scene.add(p); }
  };
  board(PEN.x0, PEN.z0, PEN.x1, PEN.z0); board(PEN.x0, PEN.z0, PEN.x0, PEN.z1); board(PEN.x1, PEN.z0, PEN.x1, PEN.z1); board(PEN.x0, PEN.z1, PEN.x1, PEN.z1);
  // the visible ends of the side boards on the cut face (above ground)
  // tunnel painting, revealed from the right as the tortoise digs (clipping plane)
  const tunClip = new THREE.Plane(new THREE.Vector3(1, 0, 0), 99);
  const tunnel = facePaint(-9.6, -2.4, -2.6, 0.3, 170, (g, P, w, h) => {
    const r = R(5); const [, y0] = P(0, 0);
    g.save(); g.beginPath(); g.rect(0, y0, w, h); g.clip();
    const up = [], dn = [];
    for (let i = 0; i <= 44; i++) { const u = i / 44, c = tunnelAt(u), rad = TUN.rad + Math.sin(u * Math.PI) * 0.05; up.push(P(c.x, c.y + rad)); dn.push(P(c.x, c.y - rad)); }
    // extend the ends up to the surface
    hollow(g, [P(TUN.xa + 0.45, 0.4), ...up.slice(0, 1), ...up, P(TUN.xb - 0.45, 0.4), P(TUN.xb + 0.45, 0.4), ...dn.reverse(), P(TUN.xa - 0.45, 0.4)].filter(Boolean), r);
    g.strokeStyle = 'rgba(30,20,10,0.6)'; g.lineWidth = 3;
    for (let i = 0; i < 9; i++) { const c = tunnelAt(0.1 + i * 0.09); const [x, y] = P(c.x, c.y - TUN.rad + 0.12); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 10, y - 18); g.moveTo(x + 10, y); g.lineTo(x + 20, y - 18); g.stroke(); }
    g.restore();
  });
  tunnel.position.z = FACE + 0.02; tunnel.material.clippingPlanes = [tunClip]; scene.add(tunnel); tintables.push(tunnel.material);
  const heaps = [TUN.xa + 0.2, TUN.xb - 0.2].map((x, i) => { const h = shape(new THREE.SphereGeometry(0.6, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), 0x8e6640); h.scale.set(1, 0.4, 0.7); h.position.set(x + (i ? -0.5 : 0.5), 0, FACE - 0.6); scene.add(h); return h; });
  // the buried part of each side fence, cut and hatched, grows downward
  const buried = [PEN.x0, PEN.x1].map(x => {
    const m = facePaint(x - 0.12, x + 0.12, -1.3, 0, 200, (g, P, w, h) => {
      g.fillStyle = '#d7a874'; g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(42,29,18,0.75)'; g.lineWidth = 3; for (let k = -200; k < 300; k += 11) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k - 60, h); g.stroke(); }
      g.strokeStyle = INK; g.lineWidth = 8; g.strokeRect(0, 0, w, h);
    }, { opaque: true });
    m.geometry.translate(0, -0.65, 0); m.position.y = 0; m.position.z = FACE + 0.035; scene.add(m); return m;
  });
  const footTag = tag('1 FOOT DEEP', { bg: '#f2c94c', size: 0.5, tilt: -0.04 }); scene.add(footTag);
  const digTag = tag('?', { size: 0.6 }); scene.add(digTag);

  // basking stone, sun, heat
  const STONE = { x: -2.6, z: 2.4 };
  const stoneGeo = new THREE.DodecahedronGeometry(1.2, 1); stoneGeo.scale(1.05, 0.22, 0.85);
  const stone = add(shape(stoneGeo, 0, { mat: tm(canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#5f5f5c'; g.fillRect(0, 0, w, h); const r = R(6); for (let i = 0; i < 600; i++) { g.fillStyle = r() < 0.5 ? 'rgba(30,30,30,0.3)' : 'rgba(200,200,190,0.25)'; g.fillRect(r() * w, r() * h, 2, 2); } })) }), STONE.x, 0.12, STONE.z);
  const sunS = strokesSprite('sun', 3.2); sunS.center.set(0.5, 0.5); scene.add(sunS);
  const heat = strokesSprite('heat', 1.5); scene.add(heat);
  const moon = strokesSprite('moon', 2.6); moon.center.set(0.5, 0.5); scene.add(moon);
  const uvTag = tag('UV = STRONG SHELL', { bg: '#9b86c4', fg: '#fff', size: 0.5 }); scene.add(uvTag);
  const coldTag = tag('TOO COLD TO EAT', { bg: '#7fa9cf', fg: '#fff', size: 0.4, tilt: 0.03 }); scene.add(coldTag);

  // burrow: entrance mound on top, chamber painted on the cut face
  const moundGeo = new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2); moundGeo.scale(1.2, 0.4, 0.9);
  const mound = add(shape(moundGeo, 0x8e6640), BUR.x - 0.3, 0, BUR.z);
  const mHole = shape(new THREE.CircleGeometry(0.42, 20), 0x24170c, { outline: 0, mat: new THREE.MeshBasicMaterial({ color: 0x24170c }) }); mHole.position.set(0, 0.2, 0.75); mHole.rotation.x = -0.5; mHole.scale.set(1.2, 0.8, 1); mound.add(mHole);
  const burrowHole = facePaint(BUR.x - 2.3, BUR.x + 2.3, -3.0, 0.3, 170, (g, P, w, h) => {
    const r = R(9); const [, y0] = P(0, 0);
    g.save(); g.beginPath(); g.rect(0, y0, w, h); g.clip();
    hollow(g, [P(BUR.x - 0.95, 0.4), P(BUR.x + 0.05, 0.4), P(BUR.x - 0.1, -0.9), P(BUR.x - 0.6, -1.3), P(BUR.x - 1.2, -0.9)], r);
    const ch = []; for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283; ch.push(P(BUR.x + Math.cos(a) * 1.55, BUR.cy + Math.sin(a) * 0.82)); }
    hollow(g, ch, r); g.restore();
  });
  burrowHole.position.z = FACE + 0.02; scene.add(burrowHole); tintables.push(burrowHole.material);
  const straw = facePaint(BUR.x - 2.3, BUR.x + 2.3, -3.0, 0.3, 170, (g, P) => {
    const r = R(10); g.lineCap = 'round';
    for (let i = 0; i < 300; i++) {
      const a = r() * 6.283, rr = 0.8 + r() * 0.3;
      const [x, y] = P(BUR.x + Math.cos(a) * 1.5 * rr, BUR.cy + Math.sin(a) * 0.8 * rr);
      const ang = a + Math.PI / 2 + (r() - 0.5) * 0.9, L = 18 + r() * 24;
      g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.moveTo(x - Math.cos(ang) * L, y - Math.sin(ang) * L); g.lineTo(x + Math.cos(ang) * L, y + Math.sin(ang) * L); g.stroke();
      g.strokeStyle = ['#e8c35a', '#d9ad45', '#f0d77a'][i % 3]; g.lineWidth = 4; g.stroke();
    }
    for (let i = 0; i < 110; i++) { const [x, y] = P(BUR.x + (r() - 0.5) * 2.4, BUR.cy - 0.7 + r() * 0.18); g.strokeStyle = ['#e8c35a', '#d9ad45', '#c99a3c'][i % 3]; g.lineWidth = 5; g.beginPath(); g.moveTo(x - 22, y + (r() - 0.5) * 8); g.lineTo(x + 22, y + (r() - 0.5) * 8); g.stroke(); }
  });
  straw.position.z = FACE + 0.025; scene.add(straw); tintables.push(straw.material);
  const warmTag = tag('WARM', { bg: '#e8875a', fg: '#fff', size: 0.55, tilt: -0.05 }); scene.add(warmTag);
  const coldNight = tag('COLD', { bg: '#7fa9cf', fg: '#fff', size: 0.55, tilt: 0.05 }); scene.add(coldNight);
  const zzz = strokesSprite('zzz', 0.9); scene.add(zzz);

  // water: deep bowl (bad) then sunken saucer (good)
  const WAT = { x: 2.0, z: 3.6 };
  const deepBowl = add(new THREE.Group(), WAT.x, 0, WAT.z);
  deepBowl.add(at(cyl(0.95, 0.8, 1.1, 0, { mat: plastic(0xcfe6ee, { transparent: true, opacity: 0.5, side: THREE.DoubleSide }), open: true }), 0, 0.55, 0));
  deepBowl.add(at(cyl(0.82, 0.82, 0.05, 0, { outline: 0, mat: plastic(0x7fb8d6, { transparent: true, opacity: 0.85 }) }), 0, 0.95, 0));
  const dangerTag = tag('DANGER', { bg: '#d9634f', fg: '#fff', size: 0.6, tilt: -0.05 }); scene.add(dangerTag);
  const saucer = add(new THREE.Group(), WAT.x, 0, WAT.z);
  saucer.add(at(cyl(1.15, 1.0, 0.1, 0xb87355), 0, 0.03, 0));
  const rip = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#86bfd9'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 5; for (let k = 1; k < 4; k++) { g.beginPath(); g.arc(w * 0.45, h * 0.5, k * 26, 0.3, 2.4); g.stroke(); } });
  saucer.add(at(cyl(1.0, 1.0, 0.04, 0, { outline: 0, mat: new THREE.MeshBasicMaterial({ map: rip }) }), 0, 0.085, 0));
  const thirstyTag = tag('THIRSTY', { bg: '#7fb8d6', fg: '#fff', size: 0.5 }); scene.add(thirstyTag);

  // store lettuce
  const LET = { x: -1.6, z: 5.8 };
  const lettuce = add(lettuceSprite(), LET.x, 0, LET.z);
  const waterTag = tag('MOSTLY WATER', { bg: '#7fb8d6', fg: '#fff', size: 0.5 }); scene.add(waterTag);
  const dollar = tag('$$$', { bg: '#7fa35a', fg: '#fff', size: 0.55, tilt: 0.06 }); scene.add(dollar);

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
  const nameTags = [['DANDELION', '#e0b13a', () => B.dand], ['CLOVER', '#7fa35a', () => wClover], ['PLANTAIN', '#5f8446', () => wPlantain]]
    .map(([txt, bg, tf]) => { const l = tag(txt, { bg, fg: '#fff', size: 0.6 }); l.position.set(0, 2.3, 5.2); scene.add(l); return { l, tf }; });

  // poop + fertilize
  const poops = []; for (let i = 0; i < 4; i++) { const p = shape(new THREE.SphereGeometry(0.13, 10, 8), 0x5a4030); p.children.forEach(c => c.scale.multiply(new THREE.Vector3(1, 0.6, 1.3))); scene.add(p); poops.push(p); }
  const plus = []; for (let i = 0; i < 6; i++) { const l = plusSprite(); scene.add(l); plus.push(l); }

  // loop arrows: TORTOISE -> POOP -> WEEDS -> TORTOISE
  const N = { tort: new THREE.Vector3(1.0, 1.9, 5.8), poop: new THREE.Vector3(-2.5, 1.2, 1.5), weeds: new THREE.Vector3(3.0, 1.5, -0.8) };
  const OUT = new THREE.MeshBasicMaterial({ color: 0x2a1d12, side: THREE.BackSide });
  const mkArrow = (a, b, color) => {
    const mid = a.clone().add(b).multiplyScalar(0.5); mid.y += 2.0;
    const dir = b.clone().sub(a).normalize();
    const curve = new THREE.QuadraticBezierCurve3(a.clone().addScaledVector(dir, 1.3), mid, b.clone().addScaledVector(dir, -1.6));
    const g = new THREE.Group();
    const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.2, 10, false), plastic(color)); g.add(m);
    const o = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.27, 10, false), OUT); g.add(o);
    const head = shape(new THREE.ConeGeometry(0.5, 0.9, 16), color);
    head.position.copy(curve.getPoint(1)).addScaledVector(curve.getTangent(1), 0.35);
    head.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), curve.getTangent(1)); g.add(head);
    scene.add(g); return { g, m, o, head, n: m.geometry.index.count };
  };
  const arrows = [mkArrow(N.tort, N.poop, 0x8a6a4a), mkArrow(N.poop, N.weeds, 0x8fae5a), mkArrow(N.weeds, N.tort, 0xe0a840)];
  const nodeTags = [['TORTOISE', N.tort], ['POOP', N.poop], ['WEEDS', N.weeds]].map(([s, p]) => { const l = tag(s, { size: 1.0 }); l.position.copy(p).add(new THREE.Vector3(0, 0.9, 0)); scene.add(l); return l; });

  // characters & ending props
  const T = tortoise(); T.rotation.order = 'YXZ'; scene.add(T);
  const shellMat = T.userData.shell.userData.mesh.material;
  const farmer = add(person(), 2.6, 0, 7.6, 0.25);
  const mower = add(new THREE.Group(), 7.4, 0, 6.6, -0.5);
  mower.add(at(part(1.2, 0.45, 0.9, 0xc0503f), 0, 0.45, 0));
  mower.add(at(part(0.7, 0.25, 0.5, 0x3a3a3a), 0, 0.8, 0));
  for (const [x, z] of [[-0.5, -0.45], [0.5, -0.45], [-0.5, 0.45], [0.5, 0.45]]) { const wh = cyl(0.17, 0.17, 0.12, 0x2a2a2a); wh.rotation.z = Math.PI / 2; wh.position.set(x * 1.15, 0.17, z); mower.add(wh); }
  const handle = cyl(0.04, 0.04, 1.4, 0x6a6a6a); handle.position.set(0, 1.0, -0.75); handle.rotation.x = -0.6; mower.add(handle);
  const sign = add(new THREE.Group(), PEN.x1 - 1.6, 0, PEN.z1 - 1.2, -0.15);
  sign.add(at(part(0.15, 1.1, 0.15, 0x8a6342), 0, 0.55, 0));
  sign.add(at(part(2.4, 0.95, 0.1, 0, { mat: tm(plankTex('#e2c9a0', false, 3)) }), 0, 1.5, 0));
  const signTxt = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.82), new THREE.MeshBasicMaterial({ transparent: true, map: canvasTex(512, 190, (g) => {
    g.fillStyle = '#4f7a35'; g.textAlign = 'center'; g.font = '84px LilitaSketch, Arial Black'; g.fillText('NO MOW', 256, 90); g.font = '64px LilitaSketch, Arial Black'; g.fillText('ZONE', 256, 166);
  }) }));
  signTxt.position.set(0, 1.5, 0.06); sign.add(signTxt);
  const wrongTag = tag('WRONG', { bg: '#d9634f', fg: '#fff', size: 0.6, tilt: -0.06 }); scene.add(wrongTag);
  const goneTag = tag('?', { size: 0.7 }); scene.add(goneTag);

  // ---------- camera ----------
  const K = (t, a, d, az, el, fov = 34) => [t, { at: a, d, az, el, fov }];
  const CK = [
    K(0, [0.6, 1.0, 5.2], 10, 14, 14),
    K(B.easiest, [0, 0.6, 4.2], 7.5, 18, 12),
    K(B.day1, [0, 0.5, 2], 22, 18, 22),
    K(B.gone, [-3.0, 0.6, 6.0], 12, 22, 18),
    K(B.diggers, [-6.0, -0.7, FACE], 15, 4, 6),
    K(B.sits, [0, 0.7, 4.2], 8.5, 20, 14),
    K(B.stone, [STONE.x, 0.7, STONE.z], 9, 22, 14),
    K(B.uv, [STONE.x, 1.8, STONE.z - 1], 12, 16, 12),
    K(B.nights, [1, 1.0, 3], 21, 22, 18),
    K(B.burrow, [BUR.x - 0.3, -1.1, FACE], 12.5, -8, 8),
    K(B.thirsty, [WAT.x - 0.8, 0.7, WAT.z + 0.2], 8.5, 18, 20),
    K(B.food, [LET.x + 1.0, 0.7, LET.z], 9.5, 10, 16),
    K(B.weeds, [0, 0.4, 2], 22, 18, 30),
    K(B.dand, [0, 0.6, 5.2], 11, 10, 20),
    K(B.poop, [-2.6, 0.5, 2.2], 7.5, 205, 24),
    K(B.fert, [0, 1.0, 1.4], 24, 18, 40, 38),
    K(B.you, [3.2, 1.8, 6.6], 12, 14, 10),
  ];

  // ---------- tortoise path ----------
  const DAY = new THREE.Color(0xbfdbe6), NIGHT = new THREE.Color(0x2d3658), tmp = new THREE.Color();
  const tunnelY = (u) => tunnelAt(u).y - TUN.rad + 0.12;
  function tortoiseState(t) {
    const st = { x: 0, y: 0, z: 4, ry: 0.3, pitch: 0, walk: 0, tuck: 0, chew: 0, flip: 0, dig: 0, scale: 1, vis: true };
    const walkTo = (ax, az, bx, bz, t0, t1) => { const k = sm(span(t, t0, t1)); st.x = lerp(ax, bx, k); st.z = lerp(az, bz, k); if (k > 0 && k < 1) { st.walk = t * 1.2; st.ry = Math.atan2(bx - ax, bz - az); } return k; };
    const inTunnel = (u) => { const c = tunnelAt(u), c2 = tunnelAt(Math.min(1, u + 0.01)), dx = c2.x - c.x, dy = tunnelY(u + 0.01) - tunnelY(u); st.x = c.x; st.y = tunnelY(u); st.z = FACE + 0.12; st.ry = -Math.PI / 2; st.scale = 0.6; st.pitch = Math.atan2(-dy, -dx); };
    if (t < B.day1) { st.x = Math.sin(t * 0.3) * 0.3; st.walk = t * 0.6; st.ry = 0.3 + Math.sin(t * 0.3) * 0.3; return st; }
    if (t < B.gone) { walkTo(0, 4, -4.4, 7.4, B.day1 + 0.3, B.gone - 0.2); return st; }
    if (t < B.diggers) { st.vis = false; return st; }
    if (t < B.bury) { const u = span(t, B.diggers + 0.3, B.bury - 0.3); inTunnel(u); st.dig = t; st.walk = t * 2; if (u >= 1) { st.vis = false; } return st; }
    if (t < B.sits) { const k = span(t, B.bury + 0.6, B.sits - 0.6); inTunnel(Math.min(k, 0.38) * 1); st.dig = k < 0.95 ? t : 0; st.walk = k < 0.95 ? t * 2 : 0; return st; }
    if (t < B.stone + 0.6) { st.x = 0; st.z = 4.2; st.tuck = 1 - sm(span(t, B.stone + 0.2, B.stone + 0.6)) * 0.3; return st; }
    if (t < B.nights) { walkTo(0, 4.2, STONE.x, STONE.z, B.stone + 0.6, B.soaks + 0.2); st.y = 0.26 * sm(span(t, B.soaks - 0.3, B.soaks + 0.2)); st.tuck = Math.max(0, 0.7 - span(t, B.stone + 0.6, B.soaks) * 0.7); if (t > B.soaks + 0.2) st.ry = 0.5; return st; }
    if (t < B.burrow + 1.0) { walkTo(STONE.x, STONE.z, BUR.x - 0.3, BUR.z + 1.0, B.nights + 0.2, B.burrow + 0.8); return st; }
    if (t < B.thirsty) { st.x = BUR.x; st.y = BUR.cy - 0.7; st.z = FACE + 0.15; st.ry = Math.PI / 2 - 0.2; st.tuck = 0.8; st.scale = 0.62; return st; }
    if (t < B.flips) { st.x = WAT.x - 1.6; st.z = WAT.z + 0.6; st.ry = 1.6; walkTo(WAT.x - 2.4, WAT.z + 0.4, WAT.x - 1.6, WAT.z + 0.2, B.deep, B.flips - 0.2); return st; }
    if (t < B.saucer) { const k = sm(span(t, B.flips, B.flips + 0.8)); st.x = lerp(WAT.x - 1.6, WAT.x, k); st.z = lerp(WAT.z + 0.2, WAT.z, k); st.y = Math.sin(k * Math.PI) * 1.2 + k * 0.1; st.flip = k; st.ry = 1.6; st.scale = 0.7; if (k >= 1) st.walk = t * 3; return st; }
    if (t < B.food) { st.ry = 1.6; walkTo(WAT.x - 2.4, WAT.z + 0.2, WAT.x - 0.4, WAT.z, B.saucer + 0.5, B.food - 0.4); st.y = st.x > WAT.x - 1.1 ? 0.06 : 0; if (t > B.food - 0.8) st.chew = t; return st; }
    if (t < B.weeds) { walkTo(WAT.x - 0.4, WAT.z, LET.x + 1.9, LET.z - 0.1, B.food + 0.2, B.eats + 0.4); if (t > B.eats + 0.4) { st.ry = -Math.PI / 2; st.chew = t; } return st; }
    const wx = (tt) => { const a = (tt - B.weeds) * 0.35; return [-1 + Math.sin(a) * 2.2, 3.5 + Math.cos(a * 0.8) * 1.4]; };
    if (t < B.dand) { const a = (t - B.weeds) * 0.35; [st.x, st.z] = wx(t); st.ry = Math.atan2(Math.cos(a) * 2.2, -Math.sin(a * 0.8) * 1.1); st.walk = t; st.chew = Math.sin(t) > 0.4 ? t : 0; return st; }
    const [ex, ez] = wx(B.dand);
    if (t < B.poop) { walkTo(ex, ez, -2.5, 3.1, B.dand, B.wild + 0.5); if (t > B.wild + 0.5) { st.ry = 0; st.chew = t; } return st; }
    if (t < B.fert + 0.3) { st.x = -2.5; st.z = 3.1; st.ry = 0; return st; }
    walkTo(-2.5, 3.1, 1.0, 5.8, B.fert + 0.3, B.loop1 + 0.8); if (t > B.loop1 + 0.8) { st.ry = 0.2 + Math.sin(t * 0.3) * 0.2; st.chew = t > B.mow ? 0 : (Math.sin(t * 0.8) > 0 ? t : 0); } return st;
  }

  function update(t) {
    const n = sm(span(t, B.nights - 0.4, B.nights + 0.6)) * (1 - sm(span(t, B.thirsty - 0.5, B.thirsty + 0.5)));
    tmp.copy(DAY).lerp(NIGHT, n); scene.background.copy(tmp);
    sun.intensity = lerp(1.9, 0.4, n); hemi.intensity = lerp(2.1, 0.8, n);
    hemi.color.set(0xf2f4ff).lerp(new THREE.Color(0x8090c0), n);
    const faceTint = new THREE.Color(0xffffff).lerp(new THREE.Color(0x8a90b0), n);
    tintables.forEach(m => m.color.copy(faceTint));
    moon.visible = n > 0.05; moon.position.set(-1, 11, -16); moon.material.opacity = n;

    const s = tortoiseState(t);
    T.visible = s.vis; T.position.set(s.x, s.y, s.z); T.rotation.set(s.pitch, s.ry, 0); T.scale.setScalar(s.scale);
    T.pose({ walk: s.walk, tuck: s.tuck, chew: s.chew, flip: s.flip, dig: s.dig });
    const uvk = sm(span(t, B.uv, B.uv + 1.2)); shellMat.color.setScalar(lerp(0.86, 1.0, uvk));
    const section = s.z > FACE; T.traverse(o => { if (o.isMesh) o.castShadow = !section; });

    wrongTag.position.set(0, 2.2, 4.2); set(wrongTag, t, B.wrong, B.day1);
    goneTag.position.set(-3.0, 1.8, 6.2); set(goneTag, t, B.gone + 0.2, B.diggers);

    // tunnel: first escape, then blocked by the buried fence
    let reveal = null; // world x the tunnel is dug up to
    if (t > B.diggers + 0.2 && t < B.bury + 0.1) reveal = tunnelAt(span(t, B.diggers + 0.3, B.bury - 0.3)).x - 0.75;
    if (t > B.bury + 0.5 && t < B.sits) reveal = Math.max(tunnelAt(Math.min(span(t, B.bury + 0.6, B.sits - 0.6), 0.38)).x - 0.75, PEN.x0 + 0.14);
    tunnel.visible = reveal !== null; if (reveal !== null) tunClip.constant = -reveal;
    heaps[0].visible = tunnel.visible; heaps[1].visible = t > B.tunnel && t < B.bury;
    buried.forEach(m => { const k = sm(span(t, B.bury + 0.1, B.bury + 0.8)); m.visible = k > 0.01; m.scale.set(1, Math.max(0.001, k), 1); });
    footTag.position.set(-6.0, -2.2, FACE + 0.6); set(footTag, t, B.bury + 0.7, B.sits);
    digTag.position.set(-5.2, 0.9, FACE + 0.6); set(digTag, t, B.bury + 2.0, B.sits);
    // cold, stone, sun
    coldTag.position.set(0, 1.75, 4.2); set(coldTag, t, B.cold, B.stone);
    set(stone, t, B.stone + 0.1);
    sunS.position.set(STONE.x + 1.4, 5.4, STONE.z - 4); sunS.visible = t > B.stone && t < B.nights; sunS.material.rotation = t * 0.25;
    heat.visible = t > B.soaks && t < B.nights; heat.position.set(STONE.x + 0.1, 1.2 + (t * 0.4 % 0.3), STONE.z - 0.3); heat.material.opacity = 0.6 + 0.4 * Math.sin(t * 5);
    uvTag.position.set(STONE.x, 3.3, STONE.z); set(uvTag, t, B.uv + 0.1, B.nights);
    // burrow
    set(mound, t, B.burrow + 0.1);
    const bk = sm(span(t, B.burrow + 0.3, B.burrow + 0.9)); burrowHole.visible = bk > 0.01; burrowHole.material.opacity = bk;
    const sk = sm(span(t, B.burrow + 0.9, B.burrow + 1.6)); straw.visible = sk > 0.01; straw.material.opacity = sk;
    warmTag.position.set(BUR.x - 1.3, -0.75, FACE + 0.7); set(warmTag, t, B.under + 0.1, B.thirsty);
    coldNight.position.set(BUR.x - 1.2, 2.6, FACE - 0.5); set(coldNight, t, B.nights + 0.3, B.thirsty);
    zzz.position.set(BUR.x + 0.6, BUR.cy + 0.05 + Math.sin(t * 2) * 0.06, FACE + 0.5); zzz.visible = t > B.burrow + 1.6 && t < B.thirsty;
    // water
    thirstyTag.position.set(WAT.x - 1.8, 1.8, WAT.z + 0.6); set(thirstyTag, t, B.thirsty + 0.3, B.deep);
    set(deepBowl, t, B.deep, B.saucer);
    dangerTag.position.set(WAT.x - 0.4, 1.75, WAT.z + 0.8); set(dangerTag, t, B.flips + 0.6, B.saucer);
    set(saucer, t, B.saucer + 0.3);
    // food
    set(lettuce, t, B.eats, B.weeds); if (t > B.eats + 0.6 && t < B.weeds) { const k = Math.max(0.05, 1 - span(t, B.eats + 0.6, B.weeds - 0.2) * 0.9); lettuce.scale.set(1.3 * lettuce.userData.aspect * k, 1.3 * k, 1); }
    dollar.position.set(LET.x + 0.9, 2.0, LET.z); set(dollar, t, B.eats + 0.3, wLettuce - 0.1);
    waterTag.position.set(LET.x + 0.9, 2.0, LET.z); set(waterTag, t, wLettuce, B.weeds);
    // weeds
    weeds.forEach((w, i) => {
      let sc = popScale(t, w.t0);
      if (t > B.weeds && t < B.dand) sc = Math.max(sc, popScale(t, B.weeds + 0.3 + i * 0.02) * 0.45);
      if (t > B.fert) sc *= 1 + 0.35 * sm(span(t, B.fert + i * 0.03, B.fert + 0.8 + i * 0.03));
      w.g.visible = sc > 0.01; const z = Math.max(0.001, sc) * 1.0; w.g.scale.set(z * w.g.userData.aspect, z, 1);
    });
    nameTags.forEach(({ l, tf }, i) => set(l, t, tf(), i < 2 ? nameTags[i + 1].tf() - 0.05 : B.wild + 0.6));
    // poop & fertilize
    poops.forEach((p, i) => { set(p, t, B.poop + 0.3 + i * 0.25); p.position.set(-2.85 + (i % 2) * 0.4, 0.06, 1.75 - Math.floor(i / 2) * 0.3); });
    plus.forEach((p, i) => { const w = weeds[i * 5]; const t0 = B.fert + 0.2 + i * 0.12; const k = span(t, t0, t0 + 1.2); p.visible = k > 0 && k < 1; p.position.set(w.x, 0.9 + k * 1.2, w.z); const z = 0.5 * (1 - k * 0.5); p.scale.set(z, z, 1); });
    // loop arrows
    const fade = t < B.you + 0.3;
    [B.poop + 0.6, B.fert + 0.3, B.loop2].forEach((b, i) => {
      const a = arrows[i]; const k = sm(span(t, b, b + 0.9));
      a.g.visible = k > 0 && fade && t > B.poop;
      const cnt = Math.max(3, Math.floor(a.n * k / 3) * 3);
      a.m.geometry.setDrawRange(0, cnt); a.o.geometry.setDrawRange(0, cnt); a.head.visible = k > 0.95;
      set(nodeTags[i], t, B.fert - 0.2 + i * 0.1, B.you + 0.2);
    });
    // farmer + ending
    farmer.visible = mower.visible = t > B.you - 0.6;
    farmer.pose({ wave: t > B.mow ? t : 0, hip: 1, look: -0.2, nod: t > B.you && t < B.mow ? Math.sin(t * 5) * 0.05 : 0 });
    set(sign, t, B.mow + 0.2);

    cameraAt(camera, CK, t);
    drift(camera, t, 0.08);
  }

  update(0);
  return { scene, camera, renderer, update, duration: END };
}
