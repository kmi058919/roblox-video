// Episode 2: the backyard tortoise, blocky style.
import {
  THREE, stage, part, cyl, plastic, canvasTex, label, diorama, avatar,
  cameraAt, drift, popScale, span, sm, lerp, clamp, mulberry,
} from '../kit/kit.js';

/** Blocky tortoise. Faces +z. ~0.9 tall, 1.9 long. */
function tortoise() {
  const root = new THREE.Group();
  const body = new THREE.Group(); root.add(body);
  const SHELL = 0x8d6e3f, SCUTE = 0xc8a165, SKIN = 0x9e9d5c;
  const s1 = part(1.5, 0.35, 1.8, SHELL, { round: 0.12 }); s1.position.y = 0.45; body.add(s1);
  const s2 = part(1.25, 0.3, 1.5, SHELL, { round: 0.12 }); s2.position.y = 0.75; body.add(s2);
  const s3 = part(0.85, 0.2, 1.05, SHELL, { round: 0.08 }); s3.position.y = 0.97; body.add(s3);
  const scutes = [];
  for (const [x, z, y, w] of [[0, 0, 1.08, 0.5], [-0.4, -0.45, 0.91, 0.32], [0.4, -0.45, 0.91, 0.32], [-0.4, 0.45, 0.91, 0.32], [0.4, 0.45, 0.91, 0.32]]) {
    const sc = part(w, 0.04, w, SCUTE, { outline: 0.015, mat: plastic(SCUTE).clone() }); sc.position.set(x, y, z); body.add(sc); scutes.push(sc);
  }
  const rim = part(1.6, 0.1, 1.9, 0x6d5330); rim.position.y = 0.3; body.add(rim);
  const neck = new THREE.Group(); neck.position.set(0, 0.42, 0.85); body.add(neck);
  const head = part(0.42, 0.36, 0.5, SKIN, { round: 0.1 }); head.position.set(0, 0.05, 0.28); neck.add(head);
  for (const x of [-0.18, 0.18]) { const e = part(0.06, 0.08, 0.08, 0x111111, { outline: 0 }); e.position.set(x, 0.12, 0.38); neck.add(e); }
  const mouth = part(0.2, 0.03, 0.03, 0x4e4e2a, { outline: 0 }); mouth.position.set(0, -0.04, 0.54); neck.add(mouth);
  const legs = [];
  for (const [x, z] of [[-0.6, 0.6], [0.6, 0.6], [-0.6, -0.6], [0.6, -0.6]]) {
    const l = new THREE.Group(); l.position.set(x, 0.35, z); const p = part(0.34, 0.38, 0.34, SKIN, { round: 0.08 }); p.position.y = -0.17; l.add(p); body.add(l); legs.push(l);
  }
  const tail = part(0.12, 0.1, 0.25, SKIN); tail.position.set(0, 0.35, -0.95); body.add(tail);
  root.userData = { body, neck, legs, scutes };
  root.pose = ({ walk = 0, tuck = 0, chew = 0, flip = 0, dig = 0 } = {}) => {
    const w = walk ? Math.sin(walk * Math.PI * 2) : 0;
    legs.forEach((l, i) => { l.rotation.x = (i === 0 || i === 3 ? w : -w) * 0.5 + (dig && i < 2 ? Math.sin(dig * 20 + i * 3) * 0.7 : 0); l.scale.y = 1 - tuck * 0.6; });
    neck.position.z = 0.85 - tuck * 0.45 + (walk ? Math.sin(walk * Math.PI * 4) * 0.03 : 0);
    neck.rotation.x = chew ? 0.35 + Math.sin(chew * 14) * 0.15 : 0;
    body.position.y = (walk ? Math.abs(w) * 0.04 : 0) - tuck * 0.12;
    body.rotation.z = flip * Math.PI;
    body.position.y += flip * 1.1;
  };
  return root;
}

export async function build() {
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
  const wClover = Wd('clover', B.dand), wPlantain = Wd('plantain', B.dand);

  const { scene, camera, renderer, sun, hemi } = stage();
  const set = (o, t, t0, t1 = Infinity, d) => { const s = Math.max(popScale(t, t0, t1, d), 0.001); o.visible = s > 0.001; if (o.isSprite) { const z = o.userData.size || (o.userData.size = o.scale.y); o.scale.set(s * z * o.userData.aspect, s * z, 1); } else o.scale.setScalar(s); return s; };
  const add = (o, x = 0, y = 0, z = 0, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; scene.add(o); return o; };
  const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };

  // ---------- world ----------
  const base = add(diorama(16, 18, { layers: [[0.5, 0x8a5a2b], [1.0, 0x6e4422], [1.0, 0x4f3119]] }));
  const FACE = 9.0; // the soil cut face (front)
  const PEN = { x0: -6, x1: 6, z0: -6, z1: 8.8, h: 0.8 };
  const WOOD = 0xd7a86e;
  const fence = new THREE.Group(); scene.add(fence);
  const board = (ax, az, bx, bz) => {
    const len = Math.hypot(bx - ax, bz - az);
    const b = part(len, PEN.h, 0.14, WOOD); b.position.set((ax + bx) / 2, PEN.h / 2, (az + bz) / 2); b.rotation.y = -Math.atan2(bz - az, bx - ax); fence.add(b);
    const n = Math.ceil(len / 2.5);
    for (let i = 0; i <= n; i++) { const p = part(0.24, PEN.h + 0.25, 0.24, 0xa1764a); p.position.set(lerp(ax, bx, i / n), (PEN.h + 0.25) / 2, lerp(az, bz, i / n)); fence.add(p); }
  };
  board(PEN.x0, PEN.z0, PEN.x1, PEN.z0); board(PEN.x0, PEN.z0, PEN.x0, PEN.z1); board(PEN.x1, PEN.z0, PEN.x1, PEN.z1); board(PEN.x0, PEN.z1, PEN.x1, PEN.z1);
  // buried part of the side fences, visible where they meet the cut face
  const buried = [PEN.x0, PEN.x1].map(x => { const g = new THREE.Group(); g.position.set(x, 0, FACE + 0.03); const b = part(0.22, 1.25, 0.1, 0xb0855a); b.position.y = -0.625; g.add(b); scene.add(g); return g; });
  const footLabel = label('1 FOOT DEEP', { bg: '#ffca28', size: 0.42 }); scene.add(footLabel);

  // escape tunnel drawn on the cut face (dark blocks popping as it digs)
  const tunnelPath = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-4.7, 0.05, FACE + 0.05), new THREE.Vector3(-5.2, -0.6, FACE + 0.05), new THREE.Vector3(-6.0, -0.85, FACE + 0.05),
    new THREE.Vector3(-6.8, -0.6, FACE + 0.05), new THREE.Vector3(-7.3, 0.05, FACE + 0.05)]);
  const tunnelBits = [];
  for (let i = 0; i < 40; i++) { const p = tunnelPath.getPoint(i / 39); const b = part(0.8, 0.8, 0.06, 0x2b1a0e, { outline: 0, round: 0.2 }); b.position.copy(p); scene.add(b); tunnelBits.push(b); }
  const digLabel = label('?', { bg: '#fff', size: 0.5 }); scene.add(digLabel);

  // basking stone, sun, heat shimmer
  const STONE = { x: -2.6, z: 2.4 };
  const stone = add(part(2.0, 0.24, 1.6, 0x424242, { round: 0.1 }), STONE.x, 0.12, STONE.z);
  const sunSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(256, 256, (g) => {
    g.fillStyle = '#ffd54f'; g.strokeStyle = '#111'; g.lineWidth = 8;
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.save(); g.translate(128, 128); g.rotate(a); g.fillRect(70, -9, 46, 18); g.strokeRect(70, -9, 46, 18); g.restore(); }
    g.beginPath(); g.arc(128, 128, 62, 0, 7); g.fill(); g.stroke();
  }), transparent: true, depthTest: true }));
  sunSprite.scale.set(4, 4, 1); scene.add(sunSprite);
  const heat = []; for (let i = 0; i < 7; i++) { const h = part(0.18, 0.5, 0.05, 0xff8a65, { outline: 0, mat: plastic(0xff8a65, { transparent: true, opacity: 0.75 }) }); scene.add(h); heat.push(h); }
  const uvLabel = label('UV = STRONG SHELL', { bg: '#7e57c2', fg: '#fff', size: 0.42 }); scene.add(uvLabel);
  const coldLabel = label('TOO COLD TO EAT', { bg: '#42a5f5', fg: '#fff', size: 0.42 }); scene.add(coldLabel);

  // burrow: entrance mound on top, chamber drawn on the cut face
  const BUR = { x: 4.3, z: 7.0 };
  const mound = add(part(1.8, 0.45, 1.4, 0x8a5a2b, { round: 0.2 }), BUR.x, 0.2, BUR.z);
  const hole = add(part(0.9, 0.06, 0.5, 0x1b120a, { outline: 0 }), BUR.x, 0.45, BUR.z + 0.7);
  const chamber = new THREE.Group(); chamber.position.set(BUR.x, -1.15, FACE + 0.04); scene.add(chamber);
  chamber.add(part(2.6, 1.3, 0.06, 0x24170c, { outline: 0, round: 0.25 }));
  const strawRing = []; const rr = mulberry(31);
  for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2; const s = part(0.38, 0.14, 0.08, rr() < 0.5 ? 0xffd54f : 0xffc107, { outline: 0.012 }); s.position.set(Math.cos(a) * 1.25, Math.sin(a) * 0.62, 0.05); s.rotation.z = a + Math.PI / 2; chamber.add(s); strawRing.push(s); }
  const shaft = new THREE.Group(); shaft.position.set(BUR.x - 0.1, -0.25, FACE + 0.04); scene.add(shaft);
  shaft.add(at(part(0.7, 0.7, 0.06, 0x24170c, { outline: 0, round: 0.2 }), 0, 0, 0));
  const warmLabel = label('WARM', { bg: '#ff7043', fg: '#fff', size: 0.45 }); scene.add(warmLabel);
  const coldNight = label('COLD', { bg: '#42a5f5', fg: '#fff', size: 0.45 }); scene.add(coldNight);
  const zzz = label('Zzz', { bg: '#fff', size: 0.4 }); scene.add(zzz);

  // water: deep bowl (bad) then sunken saucer (good)
  const WAT = { x: 2.0, z: 3.6 };
  const deepBowl = add(new THREE.Group(), WAT.x, 0, WAT.z);
  deepBowl.add(at(cyl(0.95, 0.8, 1.1, 0x90a4ae, { mat: plastic(0xb3e5fc, { transparent: true, opacity: 0.45, side: THREE.DoubleSide }), open: true }), 0, 0.55, 0));
  deepBowl.add(at(cyl(0.82, 0.82, 0.05, 0x4fc3f7, { outline: 0, mat: plastic(0x4fc3f7, { transparent: true, opacity: 0.85 }) }), 0, 0.95, 0));
  const dangerLabel = label('DANGER', { bg: '#e53935', fg: '#fff', size: 0.5 }); scene.add(dangerLabel);
  const saucer = add(new THREE.Group(), WAT.x, 0, WAT.z);
  saucer.add(at(cyl(1.15, 1.0, 0.1, 0xb0bec5), 0, 0.03, 0));
  saucer.add(at(cyl(1.0, 1.0, 0.04, 0x4fc3f7, { outline: 0, mat: plastic(0x4fc3f7, { transparent: true, opacity: 0.9 }) }), 0, 0.08, 0));
  const thirstyLabel = label('THIRSTY', { bg: '#29b6f6', fg: '#fff', size: 0.42 }); scene.add(thirstyLabel);

  // store lettuce
  const LET = { x: -1.6, z: 5.8 };
  const lettuce = add(new THREE.Group(), LET.x, 0, LET.z);
  for (const [x, z, s] of [[0, 0, 0.7], [0.6, 0.3, 0.55], [-0.5, 0.35, 0.5]]) lettuce.add(at(part(s, s * 0.8, s, 0xc5e1a5, { round: 0.18 }), x, s * 0.4, z));
  const waterLabel = label('MOSTLY WATER', { bg: '#29b6f6', fg: '#fff', size: 0.42 }); scene.add(waterLabel);
  const dollar = label('$$$', { bg: '#2e7d32', fg: '#fff', size: 0.45 }); scene.add(dollar);

  // weeds: dandelion, clover, plantain patches
  const weeds = []; const rw = mulberry(17);
  const kinds = ['dand', 'clover', 'plant'];
  for (let i = 0; i < 34; i++) {
    let x, z, tries = 0;
    do { x = lerp(PEN.x0 + 0.8, PEN.x1 - 0.8, rw()); z = lerp(PEN.z0 + 0.8, PEN.z1 - 0.8, rw()); tries++; }
    while (tries < 30 && (Math.hypot(x - STONE.x, z - STONE.z) < 1.6 || Math.hypot(x - WAT.x, z - WAT.z) < 1.5 || Math.hypot(x - BUR.x, z - BUR.z) < 1.4 || Math.hypot(x - LET.x, z - LET.z) < 1.0));
    const kind = kinds[i % 3]; const g = new THREE.Group();
    if (kind === 'dand') {
      for (let k = 0; k < 4; k++) { const l = part(0.14, 0.05, 0.55, 0x43a047); l.rotation.y = k * Math.PI / 2 + 0.4; l.position.set(Math.sin(k * Math.PI / 2 + 0.4) * 0.22, 0.04, Math.cos(k * Math.PI / 2 + 0.4) * 0.22); g.add(l); }
      g.add(at(part(0.05, 0.45, 0.05, 0x7cb342, { outline: 0.01 }), 0, 0.25, 0));
      g.add(at(part(0.26, 0.12, 0.26, 0xffeb3b, { round: 0.06 }), 0, 0.5, 0));
    } else if (kind === 'clover') {
      for (let k = 0; k < 3; k++) { const a = k * 2.09; g.add(at(part(0.2, 0.05, 0.2, 0x66bb6a, { round: 0.07 }), Math.cos(a) * 0.14, 0.12, Math.sin(a) * 0.14)); }
      g.add(at(part(0.04, 0.2, 0.04, 0x558b2f, { outline: 0.01 }), 0, 0.06, 0));
      g.add(at(part(0.16, 0.12, 0.16, 0xf3e5f5, { round: 0.06 }), 0.25, 0.28, 0));
    } else {
      for (let k = 0; k < 5; k++) { const a = k * 1.26; const l = part(0.18, 0.05, 0.5, 0x2e7d32); l.rotation.y = a; l.position.set(Math.sin(a) * 0.2, 0.05, Math.cos(a) * 0.2); g.add(l); }
      g.add(at(part(0.08, 0.4, 0.08, 0x8d6e63, { outline: 0.01 }), 0, 0.22, 0));
    }
    g.position.set(x, 0, z); g.rotation.y = rw() * 6; g.userData.k = 1.6; scene.add(g);
    weeds.push({ g, kind, x, z, t0: 0 });
  }
  weeds.forEach((w, i) => { w.t0 = w.kind === 'dand' ? B.dand + 0.05 * i : w.kind === 'clover' ? wClover + 0.03 * i : wPlantain + 0.03 * i; });
  const nameLabels = [['DANDELION', '#fbc02d', () => B.dand, [-3.5, 1.4, 6.0]], ['CLOVER', '#7cb342', () => wClover, [0.0, 1.6, 6.4]], ['PLANTAIN', '#2e7d32', () => wPlantain, [3.2, 1.4, 6.0]]]
    .map(([txt, bg, tf]) => { const l = label(txt, { bg, fg: '#fff', size: 0.5 }); l.position.set(0, 2.0, 5.2); scene.add(l); return { l, tf }; });

  // poop + fertilize sparkle
  const poops = []; for (let i = 0; i < 4; i++) { const p = part(0.18, 0.12, 0.22, 0x5d4037, { round: 0.06 }); scene.add(p); poops.push(p); }
  const plus = []; for (let i = 0; i < 6; i++) { const l = label('+', { bg: null, fg: '#76ff03', border: '#1b5e20', size: 0.45 }); scene.add(l); plus.push(l); }

  // loop arrows: TORTOISE -> POOP -> WEEDS -> TORTOISE
  const N = { tort: new THREE.Vector3(1.0, 1.9, 5.8), poop: new THREE.Vector3(-2.5, 1.2, 1.5), weeds: new THREE.Vector3(3.8, 1.5, -0.5) };
  const mkArrow = (a, b, color) => {
    const mid = a.clone().add(b).multiplyScalar(0.5); mid.y += 2.0;
    const dir = b.clone().sub(a).normalize();
    const curve = new THREE.QuadraticBezierCurve3(a.clone().addScaledVector(dir, 1.3), mid, b.clone().addScaledVector(dir, -1.6));
    const g = new THREE.Group();
    const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.2, 10, false), plastic(color)); g.add(m);
    const o = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.28, 10, false), new THREE.MeshBasicMaterial({ color: 0x141414, side: THREE.BackSide })); g.add(o);
    const head = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.9, 16), plastic(color));
    head.position.copy(curve.getPoint(1)).addScaledVector(curve.getTangent(1), 0.35);
    head.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), curve.getTangent(1)); g.add(head);
    scene.add(g); return { g, m, o, head, n: m.geometry.index.count };
  };
  const arrows = [mkArrow(N.tort, N.poop, 0x8d6e63), mkArrow(N.poop, N.weeds, 0x8bc34a), mkArrow(N.weeds, N.tort, 0xffb300)];
  const nodeLabels = [['TORTOISE', N.tort], ['POOP', N.poop], ['WEEDS', N.weeds]].map(([s, p]) => { const l = label(s, { bg: '#fff', size: 0.6 }); l.position.copy(p).add(new THREE.Vector3(0, 0.9, 0)); scene.add(l); return l; });

  // characters
  const T = tortoise(); scene.add(T);
  const farmer = add(avatar({ skin: 0xffcc80, shirt: 0xe53935, pants: 0x37474f, hat: 0xffd54f }), 2.6, 0, 7.7, 0.2);
  const mower = add(new THREE.Group(), 7.0, 0, 6.8, 0.3);
  mower.add(at(part(1.2, 0.45, 0.9, 0xd32f2f), 0, 0.45, 0));
  for (const [x, z] of [[-0.45, -0.45], [0.45, -0.45], [-0.45, 0.45], [0.45, 0.45]]) mower.add(at(part(0.3, 0.3, 0.15, 0x212121), x, 0.15, z));
  const handle = part(0.08, 1.2, 0.08, 0x616161); handle.position.set(0, 1.0, -0.7); handle.rotation.x = -0.5; mower.add(handle);
  const sign = add(new THREE.Group(), -4.4, 0, 7.6, 0.25);
  sign.add(at(part(0.15, 1.05, 0.15, 0x8d6e63), 0, 0.52, 0));
  const signBoard = part(2.4, 0.9, 0.12, 0xfff8e1); signBoard.position.y = 1.5; sign.add(signBoard);
  const signTxt = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.8), new THREE.MeshBasicMaterial({ transparent: true, map: canvasTex(512, 186, (g) => { g.fillStyle = '#2e7d32'; g.font = '900 76px Arial'; g.textAlign = 'center'; g.fillText('NO MOW', 256, 86); g.font = '900 56px Arial'; g.fillText('ZONE', 256, 160); }) }));
  signTxt.position.set(0, 1.5, 0.07); sign.add(signTxt);
  const wrongLabel = label('WRONG', { bg: '#e53935', fg: '#fff', size: 0.5 }); scene.add(wrongLabel);
  const goneLabel = label('?', { bg: '#fff', size: 0.6 }); scene.add(goneLabel);

  // ---------- camera ----------
  const K = (t, a, d, az, el, fov = 34) => [t, { at: a, d, az, el, fov }];
  const CK = [
    K(0, [0, 0.5, 3.5], 17, 20, 24),
    K(B.easiest, [0, 0.7, 4], 8, 15, 14),
    K(B.day1, [0, 0, 2], 25, 20, 30),
    K(B.gone, [-2.5, 0.5, 5.5], 14, 20, 26),
    K(B.diggers, [-6.0, -0.35, FACE], 9, 6, 8),
    K(B.sits, [0, 0.7, 4.2], 8.5, 20, 16),
    K(B.stone, [STONE.x, 0.7, STONE.z], 9.5, 25, 20),
    K(B.uv, [STONE.x, 2.2, STONE.z - 1], 13, 18, 16),
    K(B.nights, [1, 0, 3], 22, 25, 26),
    K(B.burrow, [BUR.x, -0.6, FACE], 9.5, -12, 12),
    K(B.thirsty, [WAT.x - 0.8, 0.8, WAT.z + 0.2], 9, 18, 24),
    K(B.food, [LET.x + 1.0, 0.7, LET.z], 10.5, 10, 22),
    K(B.weeds, [0, 0, 2], 24, 20, 34),
    K(B.dand, [0, 0.4, 5.2], 12, 10, 26),
    K(B.poop, [-2.6, 0.4, 2.2], 7.5, 205, 30),
    K(B.fert, [0, 0.8, 1.4], 25, 20, 48, 38),
    K(B.you, [2.8, 1.3, 6.8], 13, 12, 13),
  ];

  // ---------- tortoise path ----------
  const DAY = new THREE.Color(0x9fd8ff), NIGHT = new THREE.Color(0x1d2a4d);
  const tmp = new THREE.Color();
  function tortoiseState(t) {
    // returns {x,y,z,ry,walk,tuck,chew,flip,dig,scale,vis}
    const st = { x: 0, y: 0, z: 4, ry: 0.3, walk: 0, tuck: 0, chew: 0, flip: 0, dig: 0, scale: 1, vis: true };
    const walkTo = (ax, az, bx, bz, t0, t1) => { const k = sm(span(t, t0, t1)); st.x = lerp(ax, bx, k); st.z = lerp(az, bz, k); if (k > 0 && k < 1) { st.walk = t * 1.2; st.ry = Math.atan2(bx - ax, bz - az); } return k; };
    if (t < B.day1) { st.x = Math.sin(t * 0.3) * 0.3; st.walk = t * 0.6; st.ry = 0.3 + Math.sin(t * 0.3) * 0.3; return st; }
    if (t < B.gone) { walkTo(0, 4, -4.4, 7.4, B.day1 + 0.3, B.gone - 0.2); return st; }
    if (t < B.diggers) { st.vis = false; return st; }
    if (t < B.bury) { // flashback: dig through the tunnel on the cut face
      const k = span(t, B.diggers + 0.3, B.bury - 0.3);
      const p = tunnelPath.getPoint(k), tan = tunnelPath.getTangent(k);
      st.x = p.x; st.y = p.y - 0.25; st.z = FACE + 0.55; st.ry = -Math.PI / 2; st.scale = 0.62; st.dig = t; st.walk = t * 2;
      st.pitch = Math.atan2(tan.y, -tan.x);
      return st;
    }
    if (t < B.sits) { // tries again, hits the buried fence
      const k = span(t, B.bury + 0.6, B.sits - 0.3);
      const p = tunnelPath.getPoint(Math.min(k, 0.32));
      st.x = p.x; st.y = p.y - 0.25; st.z = FACE + 0.55; st.ry = -Math.PI / 2; st.scale = 0.62; st.dig = k < 0.9 ? t : 0;
      st.pitch = -0.6 * (k > 0 ? 1 : 0);
      return st;
    }
    if (t < B.stone + 0.6) { st.x = 0; st.z = 4.2; st.tuck = 1 - sm(span(t, B.stone + 0.2, B.stone + 0.6)) * 0.3; return st; }
    if (t < B.nights) { walkTo(0, 4.2, STONE.x, STONE.z, B.stone + 0.6, B.soaks + 0.2); st.y = st.x === STONE.x ? 0.24 : 0.24 * sm(span(t, B.soaks - 0.2, B.soaks + 0.2)); st.tuck = Math.max(0, 0.7 - span(t, B.stone + 0.6, B.soaks) * 0.7); if (t > B.soaks + 0.2) st.ry = 0.5; return st; }
    if (t < B.burrow + 1.0) { walkTo(STONE.x, STONE.z, BUR.x, BUR.z + 0.9, B.nights + 0.2, B.burrow + 0.8); return st; }
    if (t < B.thirsty) { // asleep in the chamber on the cut face
      st.x = BUR.x; st.y = -1.55; st.z = FACE + 0.45; st.ry = Math.PI / 2 - 0.2; st.tuck = 1; st.scale = 0.7; return st;
    }
    if (t < B.flips) { st.x = WAT.x - 1.6; st.z = WAT.z + 0.6; st.ry = 1.6; st.walk = t < B.deep ? 0 : t; walkTo(WAT.x - 2.2, WAT.z + 0.4, WAT.x - 1.4, WAT.z + 0.2, B.deep, B.flips - 0.2); return st; }
    if (t < B.saucer) { // tumbles into the deep bowl, flips
      const k = sm(span(t, B.flips, B.flips + 0.8));
      st.x = lerp(WAT.x - 1.4, WAT.x, k); st.z = lerp(WAT.z + 0.2, WAT.z, k); st.y = Math.sin(k * Math.PI) * 1.2 + k * 0.25; st.flip = k; st.ry = 1.6; st.scale = 0.8; return st;
    }
    if (t < B.food) { st.ry = 1.6; walkTo(WAT.x - 2.0, WAT.z + 0.2, WAT.x - 0.3, WAT.z, B.saucer + 0.5, B.food - 0.4); st.y = st.x > WAT.x - 1.0 ? 0.05 : 0; return st; }
    if (t < B.weeds) { walkTo(WAT.x - 0.3, WAT.z, LET.x + 1.7, LET.z - 0.1, B.food + 0.2, B.eats + 0.4); if (t > B.eats + 0.4) { st.ry = -Math.PI / 2; st.chew = t; } return st; }
    const wx = (tt) => { const a = (tt - B.weeds) * 0.35; return [-1 + Math.sin(a) * 2.2, 3.5 + Math.cos(a * 0.8) * 1.4]; };
    if (t < B.dand) { const a = (t - B.weeds) * 0.35; [st.x, st.z] = wx(t); st.ry = Math.atan2(Math.cos(a) * 2.2, -Math.sin(a * 0.8) * 1.1); st.walk = t; st.chew = Math.sin(t) > 0.4 ? t : 0; return st; }
    const [ex, ez] = wx(B.dand);
    if (t < B.poop) { walkTo(ex, ez, -2.5, 2.9, B.dand, B.wild + 0.5); if (t > B.wild + 0.5) { st.ry = 0; st.chew = t; } return st; }
    if (t < B.fert + 0.3) { st.x = -2.5; st.z = 2.9; st.ry = 0; return st; }
    walkTo(-2.5, 2.9, 1.0, 5.8, B.fert + 0.3, B.loop1 + 0.8); if (t > B.loop1 + 0.8) { st.ry = 0.2 + Math.sin(t * 0.3) * 0.2; st.chew = t > B.mow ? 0 : (Math.sin(t * 0.8) > 0 ? t : 0); } return st;
  }

  function update(t) {
    const n = sm(span(t, B.nights - 0.4, B.nights + 0.6)) * (1 - sm(span(t, B.thirsty - 0.5, B.thirsty + 0.5)));
    tmp.copy(DAY).lerp(NIGHT, n); scene.background.copy(tmp);
    sun.intensity = lerp(2.6, 0.35, n); hemi.intensity = lerp(1.6, 0.55, n);
    sun.color.setHex(n > 0.5 ? 0x9fb4ff : 0xfff4e0);

    // tortoise
    const s = tortoiseState(t);
    T.visible = s.vis; T.position.set(s.x, s.y, s.z); T.rotation.set(0, s.ry, 0); T.scale.setScalar(s.scale);
    if (s.pitch) T.rotation.z = s.pitch;
    T.pose({ walk: s.walk, tuck: s.tuck, chew: s.chew, flip: s.flip, dig: s.dig });
    // brighter scutes once it gets UV
    const uvk = sm(span(t, B.uv, B.uv + 1.2));
    T.userData.scutes.forEach(sc => sc.userData.mesh.material.color.setHex(uvk > 0.5 ? 0xe0b86e : 0xc8a165));

    // opening labels
    wrongLabel.position.set(0, 2.2, 4.2); set(wrongLabel, t, B.wrong, B.day1);
    goneLabel.position.set(-2.5, 1.6, 6.0); set(goneLabel, t, B.gone + 0.2, B.diggers);

    // tunnel + buried fence
    tunnelBits.forEach((b, i) => {
      const dugAt = B.diggers + 0.3 + (B.bury - B.diggers - 0.6) * (i / 39);
      const shown = t > dugAt && t < B.bury + 0.3;
      b.visible = shown; b.scale.setScalar(shown ? Math.max(0.001, popScale(t, dugAt, Infinity, 0.2)) : 0.001);
      if (t > B.bury + 0.6 && t < B.sits && i < 13) { b.visible = t > B.bury + 0.6 + i * 0.08; b.scale.setScalar(1); }
    });
    buried.forEach(g => { const k = sm(span(t, B.bury + 0.1, B.bury + 0.8)); g.visible = k > 0.01; g.scale.set(1, Math.max(0.001, k), 1); });
    footLabel.position.set(-6.0, -1.55, FACE + 0.6); set(footLabel, t, B.bury + 0.7, B.sits);
    digLabel.position.set(-5.4, 0.7, FACE + 0.6); set(digLabel, t, B.bury + 2.0, B.sits);
    // cold, stone, sun
    coldLabel.position.set(0, 2.0, 4.2); set(coldLabel, t, B.cold, B.stone);
    set(stone, t, B.stone + 0.1);
    sunSprite.position.set(STONE.x + 0.5, 6.2, STONE.z - 5); sunSprite.visible = t > B.stone && t < B.nights; sunSprite.material.rotation = t * 0.3;
    heat.forEach((h, i) => { const on = t > B.soaks && t < B.nights; h.visible = on; if (!on) return; const ph = (t * 0.7 + i / 7) % 1; h.position.set(STONE.x - 0.8 + i * 0.27, 0.5 + ph * 1.6, STONE.z + 0.6); h.scale.set(1, 1 - ph, 1); h.rotation.z = Math.sin(t * 6 + i) * 0.3; });
    uvLabel.position.set(STONE.x, 2.4, STONE.z); set(uvLabel, t, B.uv + 0.1, B.nights);
    // burrow
    set(mound, t, B.burrow + 0.1); set(hole, t, B.burrow + 0.3);
    chamber.visible = t > B.burrow + 0.4; chamber.scale.setScalar(Math.max(0.001, popScale(t, B.burrow + 0.4)));
    strawRing.forEach((s2, i) => { s2.visible = t > B.burrow + 0.9 + i * 0.04; });
    shaft.visible = t > B.burrow + 0.3;
    warmLabel.position.set(BUR.x - 0.7, -0.75, FACE + 0.8); set(warmLabel, t, B.under + 0.1, B.thirsty);
    coldNight.position.set(BUR.x - 0.6, 1.5, FACE - 0.8); set(coldNight, t, B.nights + 0.3, B.thirsty);
    zzz.position.set(BUR.x + 0.3, -0.75 + Math.sin(t * 2) * 0.08, FACE + 0.7); set(zzz, t, B.burrow + 1.6, B.thirsty);
    // water
    thirstyLabel.position.set(WAT.x - 1.2, 1.8, WAT.z + 0.6); set(thirstyLabel, t, B.thirsty + 0.3, B.deep);
    set(deepBowl, t, B.deep, B.saucer);
    dangerLabel.position.set(WAT.x - 0.8, 2.5, WAT.z); set(dangerLabel, t, B.flips + 0.6, B.saucer);
    set(saucer, t, B.saucer + 0.3);
    // food
    set(lettuce, t, B.eats, B.weeds); if (t > B.eats + 0.6 && t < B.weeds) lettuce.scale.setScalar(Math.max(0.05, 1 - span(t, B.eats + 0.6, B.weeds - 0.2) * 0.9));
    dollar.position.set(LET.x, 1.6, LET.z); set(dollar, t, B.eats + 0.3, Wd('lettuce', B.eats) - 0.1);
    waterLabel.position.set(LET.x, 1.6, LET.z); set(waterLabel, t, Wd('lettuce', B.eats), B.weeds);
    // weeds
    weeds.forEach((w, i) => {
      let sc = popScale(t, w.t0);
      if (t > B.weeds && t < B.dand) sc = Math.max(sc, popScale(t, B.weeds + 0.3 + i * 0.02) * 0.45);
      if (t > B.fert) sc *= 1 + 0.35 * sm(span(t, B.fert + i * 0.03, B.fert + 0.8 + i * 0.03));
      w.g.visible = sc > 0.01; w.g.scale.setScalar(Math.max(0.001, sc * 1.6));
    });
    nameLabels.forEach(({ l, tf }, i) => set(l, t, tf(), i < 2 ? nameLabels[i + 1].tf() - 0.05 : B.wild + 0.6));
    // poop & fertilize
    poops.forEach((p, i) => { const t0 = B.poop + 0.3 + i * 0.25; set(p, t, t0); p.position.set(-2.85 + (i % 2) * 0.4, 0.06, 1.7 - Math.floor(i / 2) * 0.3); });
    plus.forEach((p, i) => { const w = weeds[i * 5]; const t0 = B.fert + 0.2 + i * 0.12; const k = span(t, t0, t0 + 1.2); p.visible = k > 0 && k < 1; p.position.set(w.x, 0.8 + k * 1.2, w.z); const z = 0.45 * (1 - k * 0.5); p.scale.set(z * p.userData.aspect, z, 1); });
    // loop arrows
    const fade = t < B.you + 0.3;
    [B.poop + 0.6, B.fert + 0.3, B.loop2].forEach((b, i) => {
      const a = arrows[i]; const k = sm(span(t, b, b + 0.9));
      a.g.visible = k > 0 && fade && t > B.poop;
      const cnt = Math.max(3, Math.floor(a.n * k / 3) * 3);
      a.m.geometry.setDrawRange(0, cnt); a.o.geometry.setDrawRange(0, cnt); a.head.visible = k > 0.95;
      set(nodeLabels[i], t, B.fert - 0.2 + i * 0.1, B.you + 0.2);
    });
    // farmer + ending
    farmer.visible = mower.visible = t > B.you - 0.6;
    farmer.pose({ wave: t > B.mow ? t : 0, bob: t > B.you ? Math.abs(Math.sin(t * 4)) * 0.1 : 0 });
    set(sign, t, B.mow + 0.2);
    sign.position.set(PEN.x1 - 1.6, 0, PEN.z1 - 1.2);

    cameraAt(camera, CK, t);
    drift(camera, t, 0.1);
  }

  update(0);
  return { scene, camera, renderer, update, duration: END };
}
