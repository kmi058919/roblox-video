// Episode 1 (v4): the self-sufficient chicken farm, blocky style.
import {
  THREE, stage, part, cyl, prism, plastic, decal, canvasTex, label, diorama, avatar, hen,
  cameraAt, drift, popScale, span, sm, lerp, clamp, mulberry,
} from '../kit/kit.js';

export async function build() {
  const timing = await (await fetch('./timing_chicken.json')).json();
  const S = (q) => { const s = timing.sentences.find(x => x.text.includes(q)); if (!s) throw new Error('no sentence: ' + q); return s.s; };
  const SE = (q) => timing.sentences.find(x => x.text.includes(q)).e;
  const Wd = (q, after = 0) => { const w = timing.words.find(x => x.s >= after - 0.01 && x.w.replace(/[^\w']/g, '').toLowerCase() === q); if (!w) throw new Error('no word: ' + q); return w.s; };
  const END = timing.duration;

  const B = {
    got: 0, free: S('Free eggs'), wrong: S('Wrong.'), problems: S('Your problems'),
    night: S('First night'), coop: S('build a coop'), hands: S('have hands'), latches: S('simple latches'),
    carab: S('carabiner'), morning: S('Next morning'), hawk: S('A hawk.'), hunts: S('It hunts'), net: S('netting'),
    stinks: S('coop stinks'), straw: S('Instead of cleaning'), scratch: S('scratch it'),
    winter: S('winter comes'), broken: S("aren't broken"), hours: S('14 hours'), light: S('light on a timer'),
    thin: S('shells come out thin'), calcium: S('drains calcium'), dry: S('dry the shells'), recycle: S('recycle'),
    feed: S('feed is getting'), scraps: S('food scraps'), larvae: S('Their larvae'), protein: S('Free protein'),
    compost: S('compost from the coop'), spread: S('spread it'), grows: S('garden grows'), leftovers: S('leftovers'),
    loop1: S('Chickens feed the garden'), loop2: S('garden feeds the flies'), loop3: S('flies feed the chickens'),
    you: S('And you?'), eggs: S('just get the eggs'),
  };
  const crawlW = Wd('crawl', B.larvae);
  const crushW = Wd('crush', B.dry);
  const feedBackW = Wd('feed', crushW);

  const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };
  const rot = (o, x, y, z) => { o.rotation.set(x, y, z); return o; };
  const st = stage();
  const { scene, camera, renderer, sun, hemi } = st;
  const set = (o, t, t0, t1 = Infinity, d) => { const s = Math.max(popScale(t, t0, t1, d), 0.001); o.visible = s > 0.001; if (o.isSprite) { const z = o.userData.size || (o.userData.size = o.scale.y); o.scale.set(s * z * o.userData.aspect, s * z, 1); } else o.scale.setScalar(s); return s; };
  const add = (o, x = 0, y = 0, z = 0, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; scene.add(o); return o; };

  // ---------- world ----------
  const base = add(diorama(18, 20));
  const grassMat = base.userData.top.material;

  // ---------- coop ----------
  const COOP = { x: -3.6, z: -3.4, w: 4.4, d: 3.6, h: 2.6 };
  const coopParts = [];
  const coop = add(new THREE.Group(), COOP.x, 0, COOP.z);
  const cp = (o, x, y, z) => { o.position.set(x, y, z); coop.add(o); coopParts.push(o); return o; };
  const WOOD = 0xc0392b, TRIM = 0xf5f5f5, FLOOR = 0x9b7b55;
  cp(part(COOP.w, 0.3, COOP.d, FLOOR), 0, 0.15, 0);
  cp(part(COOP.w, COOP.h, 0.2, WOOD), 0, 0.3 + COOP.h / 2, -COOP.d / 2 + 0.1); // back
  cp(part(0.2, COOP.h, COOP.d, WOOD), -COOP.w / 2 + 0.1, 0.3 + COOP.h / 2, 0); // left
  // front wall in 3 pieces around the door
  const doorW = 1.1, doorH = 1.7, doorX = 1.2;
  const fz = COOP.d / 2 - 0.1;
  const leftW = COOP.w / 2 + doorX - doorW / 2, rightW = COOP.w / 2 - doorX - doorW / 2;
  cp(part(leftW, COOP.h, 0.2, WOOD), -COOP.w / 2 + leftW / 2, 0.3 + COOP.h / 2, fz);
  cp(part(rightW, COOP.h, 0.2, WOOD), COOP.w / 2 - rightW / 2, 0.3 + COOP.h / 2, fz);
  cp(part(doorW, COOP.h - doorH, 0.2, WOOD), doorX, 0.3 + doorH + (COOP.h - doorH) / 2, fz);
  // the +x side is a cutaway: show the cut edge as a light trim frame
  cp(part(0.22, COOP.h, 0.22, TRIM), COOP.w / 2 - 0.1, 0.3 + COOP.h / 2, -COOP.d / 2 + 0.1);
  cp(part(0.22, COOP.h, 0.22, TRIM), COOP.w / 2 - 0.1, 0.3 + COOP.h / 2, COOP.d / 2 - 0.1);
  cp(part(0.22, 0.22, COOP.d, TRIM), COOP.w / 2 - 0.1, 0.3 + COOP.h, 0);
  // roof: solid prism (no gaps), with gable trim
  const roof = cp(prism(COOP.w + 0.7, 1.7, COOP.d + 0.6, 0x5d4037), 0, 0.3 + COOP.h, 0);
  const roofMat = roof.children[0].material = plastic(0x5d4037).clone();
  // door (hinged at left edge)
  const doorPivot = new THREE.Group(); doorPivot.position.set(doorX - doorW / 2, 0.3, fz + 0.12); coop.add(doorPivot); coopParts.push(doorPivot);
  const door = part(doorW, doorH, 0.12, 0xffb74d); door.position.set(doorW / 2, doorH / 2, 0); doorPivot.add(door);
  const latchPivot = new THREE.Group(); latchPivot.position.set(doorW - 0.12, doorH * 0.55, 0.1); doorPivot.add(latchPivot);
  const latchBar = part(0.5, 0.09, 0.09, 0x9e9e9e); latchBar.position.x = 0.2; latchPivot.add(latchBar);
  const keeper = part(0.12, 0.28, 0.14, 0x757575); keeper.position.set(doorX + doorW / 2 + 0.12, 0.3 + doorH * 0.55, fz + 0.2); coop.add(keeper); coopParts.push(keeper);
  // carabiner: orange C-ring on the latch
  const carab = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.05, 10, 24, Math.PI * 1.75), plastic(0xff6d00));
  ring.rotation.z = 0.4; carab.add(ring);
  const gate = part(0.05, 0.22, 0.05, 0x9e9e9e, { outline: 0.015 }); gate.position.set(0.17, 0.05, 0); gate.rotation.z = 0.5; carab.add(gate);
  carab.position.set(doorX + doorW / 2 + 0.12, 0.3 + doorH * 0.55 - 0.05, fz + 0.34); coop.add(carab);
  // nest box with eggs (inside, back-left)
  const nest = part(1.4, 0.6, 0.8, 0xa1887f); nest.position.set(-1.2, 0.6, -COOP.d / 2 + 0.6); coop.add(nest); coopParts.push(nest);
  const nestStraw = part(1.25, 0.1, 0.65, 0xffd54f, { outline: 0 }); nestStraw.position.set(-1.2, 0.92, -COOP.d / 2 + 0.6); coop.add(nestStraw); coopParts.push(nestStraw);
  const egg = (c = 0xfff3e0) => part(0.24, 0.32, 0.24, c, { round: 0.11, outline: 0.02 });
  const nestEggs = [-1.6, -1.2, -0.8].map(x => { const e = egg(); e.position.set(x, 1.12, -COOP.d / 2 + 0.6); coop.add(e); return e; });
  // deep litter: stacked layers that age into compost from the bottom up
  const litter = [];
  for (let i = 0; i < 5; i++) { const l = part(COOP.w - 0.45, 0.2, COOP.d - 0.45, 0xffd54f, { outline: 0.02, mat: plastic(0xffd54f).clone() }); l.position.set(0.05, 0.4 + i * 0.2, 0.05); coop.add(l); litter.push(l); }
  // light bulb + timer
  const bulb = cyl(0.16, 0.12, 0.3, 0xfff59d, { mat: new THREE.MeshStandardMaterial({ color: 0xfff59d, emissive: 0xffd54f, emissiveIntensity: 0 }) });
  bulb.position.set(0.4, 0.3 + COOP.h - 0.35, -0.2); coop.add(bulb);
  const cord = part(0.04, 0.4, 0.04, 0x212121, { outline: 0 }); cord.position.set(0.4, 0.3 + COOP.h - 0.05, -0.2); coop.add(cord); coopParts.push(cord);
  const bulbLight = new THREE.PointLight(0xffc46b, 0, 7, 1.5); bulbLight.position.set(0.4, 0.3 + COOP.h - 0.6, -0.2); coop.add(bulbLight);
  const timerBox = new THREE.Group();
  timerBox.add(part(0.55, 0.55, 0.2, 0xeceff1));
  const clockFace = decal(canvasTex(128, 128, (g) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(64, 64, 56, 0, 7); g.fill(); g.lineWidth = 8; g.strokeStyle = '#111'; g.stroke(); g.fillStyle = '#ffca28'; g.beginPath(); g.moveTo(64, 64); g.arc(64, 64, 50, -Math.PI / 2, Math.PI * 0.85); g.fill(); g.strokeStyle = '#111'; g.lineWidth = 7; g.beginPath(); g.moveTo(64, 64); g.lineTo(64, 22); g.stroke(); }), 0.45, 0.45);
  clockFace.position.z = 0.11; timerBox.add(clockFace);
  timerBox.position.set(-1.0, 1.9, fz + 0.2); coop.add(timerBox);
  // stink clouds
  const stink = [];
  for (let i = 0; i < 6; i++) { const s = part(0.35, 0.35, 0.35, 0x9ccc65, { mat: plastic(0x9ccc65, { transparent: true, opacity: 0.8 }), outline: 0 }); scene.add(s); stink.push(s); }

  // ---------- run (fence + net roof) ----------
  const RUN = { x0: -8.3, x1: -3.3, z0: -1.4, z1: 5.8, h: 2.4 };
  const fence = new THREE.Group(); scene.add(fence);
  const wireTex = canvasTex(64, 64, (g) => { g.clearRect(0, 0, 64, 64); g.strokeStyle = '#cfd8dc'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 0); g.lineTo(64, 64); g.moveTo(64, 0); g.lineTo(0, 64); g.stroke(); });
  wireTex.wrapS = wireTex.wrapT = THREE.RepeatWrapping;
  const wireMat = (sx, sy, tint = 0xffffff) => { const t = wireTex.clone(); t.needsUpdate = true; t.repeat.set(sx * 2.5, sy * 2.5); return new THREE.MeshStandardMaterial({ map: t, color: tint, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide }); };
  const posts = [];
  const sides = [[COOP.x - COOP.w / 2, RUN.z0, RUN.x0, RUN.z0], [RUN.x0, RUN.z0, RUN.x0, RUN.z1], [RUN.x0, RUN.z1, RUN.x1, RUN.z1], [RUN.x1, RUN.z1, RUN.x1, RUN.z0 + 0.2]];
  for (const [ax, az, bx, bz] of sides) {
    const len = Math.hypot(bx - ax, bz - az), n = Math.ceil(len / 1.8);
    for (let i = 0; i <= n; i++) { const p = part(0.22, RUN.h + 0.2, 0.22, 0x8d6e63); p.position.set(lerp(ax, bx, i / n), (RUN.h + 0.2) / 2, lerp(az, bz, i / n)); fence.add(p); posts.push(p); }
    const m = new THREE.Mesh(new THREE.PlaneGeometry(len, RUN.h), wireMat(len, RUN.h));
    m.position.set((ax + bx) / 2, RUN.h / 2, (az + bz) / 2); m.rotation.y = -Math.atan2(bz - az, bx - ax); fence.add(m); posts.push(m);
  }
  const netW = RUN.x1 - RUN.x0, netD = RUN.z1 - RUN.z0;
  const net = new THREE.Mesh(new THREE.PlaneGeometry(netW + 0.2, netD + 0.2), wireMat(netW, netD, 0x66bb6a));
  net.rotation.x = -Math.PI / 2; const netG = new THREE.Group(); netG.add(net); netG.position.set((RUN.x0 + RUN.x1) / 2, RUN.h + 0.12, (RUN.z0 + RUN.z1) / 2); scene.add(netG);
  const netFrame = []; for (const [x, z, w, d] of [[0, -netD / 2, netW, 0.12], [0, netD / 2, netW, 0.12], [-netW / 2, 0, 0.12, netD], [netW / 2, 0, 0.12, netD]]) { const f = part(w + 0.1, 0.12, d + 0.1, 0x43a047); f.position.set(x, 0, z); netG.add(f); netFrame.push(f); }

  // feeder + feed bag
  const feeder = add(new THREE.Group(), -4.4, 0, 4.4);
  feeder.add(at(cyl(0.45, 0.45, 1.0, 0xe53935), 0, 0.75, 0));
  feeder.add(at(cyl(0.75, 0.75, 0.18, 0xb71c1c), 0, 0.12, 0));
  const bag = add(part(0.9, 1.2, 0.5, 0xd7ccc8), -2.4, 0.6, 5.6, -0.3);
  bag.add(at(decal(canvasTex(128, 128, (g) => { g.fillStyle = '#6d4c41'; g.font = '900 64px Arial'; g.textAlign = 'center'; g.fillText('FEED', 64, 80); }), 0.8, 0.8), 0, 0, 0.26));
  const dollar = label('$', { bg: '#2e7d32', fg: '#fff', size: 0.9 }); scene.add(dollar);

  // shell bowl + pestle + hero egg
  const bowl = add(new THREE.Group(), -6.8, 0, 4.2);
  bowl.add(at(cyl(0.6, 0.42, 0.35, 0x42a5f5), 0, 0.18, 0));
  const chips = []; const rc = mulberry(11);
  for (let i = 0; i < 18; i++) { const c = part(0.12, 0.04, 0.12, 0xfff3e0, { outline: 0.012 }); c.position.set((rc() - 0.5) * 0.7, 0.36 + rc() * 0.12, (rc() - 0.5) * 0.7); c.rotation.set(rc() * 2, rc() * 3, rc()); bowl.add(c); chips.push(c); }
  const pestle = part(0.18, 0.9, 0.18, 0x8d6e63); scene.add(pestle);
  const heroEgg = add(new THREE.Group(), -1.2, 0, 1.0);
  const heroShell = part(0.6, 0.8, 0.6, 0xfff3e0, { round: 0.27 }); heroShell.position.y = 0.6; heroEgg.add(heroShell);
  const cracks = new THREE.Group(); heroEgg.add(cracks);
  for (const [x, y, rz, l] of [[0, 0.75, 0.6, 0.3], [0.1, 0.55, -0.5, 0.28], [-0.08, 0.45, 0.4, 0.22]]) { const c = part(l, 0.035, 0.02, 0x3e2723, { outline: 0 }); c.position.set(x, y, 0.31); c.rotation.z = rz; cracks.add(c); }
  const caLabel = label('CALCIUM ↓', { bg: '#e53935', fg: '#fff', size: 0.45 }); scene.add(caLabel);
  const recycleLabel = label('RECYCLE', { bg: '#43a047', fg: '#fff', size: 0.6 }); scene.add(recycleLabel);

  // ---------- black soldier fly bin ----------
  const BIN = { x: 4.4, z: -5.4 };
  const bin = add(new THREE.Group(), BIN.x, 0, BIN.z);
  bin.add(at(part(1.8, 1.3, 1.6, 0x2e7d32), 0, 0.65, 0));
  const binFill = part(1.55, 0.12, 1.35, 0x6d4c41, { outline: 0 }); binFill.position.y = 1.31; bin.add(binFill);
  const scrapBits = []; const rs = mulberry(5);
  const scrapColors = [0xff7043, 0x9ccc65, 0xffee58, 0xef5350, 0xffa726];
  for (let i = 0; i < 14; i++) { const s = part(0.2, 0.12, 0.2, scrapColors[i % 5], { outline: 0.015 }); s.position.set((rs() - 0.5) * 1.2, 1.42, (rs() - 0.5) * 1.0); s.rotation.y = rs() * 3; bin.add(s); scrapBits.push(s); }
  // ramp from bin lip down to the bucket (+x)
  const rampLen = 2.0, rampAng = Math.atan2(1.3, 1.6);
  const ramp = part(rampLen, 0.08, 0.5, 0x8d6e63); ramp.position.set(0.9 + 0.8, 0.65 + 0.12, 0); ramp.rotation.z = -rampAng; bin.add(ramp);
  const bucket = add(cyl(0.5, 0.4, 0.8, 0xffb300, { open: false }), BIN.x + 2.9, 0.4, BIN.z);
  const larvae = []; const rl = mulberry(9);
  for (let i = 0; i < 16; i++) { const l = part(0.22, 0.08, 0.09, 0xfff8e1, { outline: 0.012 }); scene.add(l); larvae.push({ m: l, ph: rl(), off: (rl() - 0.5) * 0.3 }); }
  const bucketPile = part(0.8, 0.1, 0.8, 0xfff8e1, { outline: 0, round: 0.04 }); scene.add(bucketPile);
  const flies = []; const rf = mulberry(3);
  for (let i = 0; i < 6; i++) {
    const f = new THREE.Group(); f.scale.setScalar(1.7); f.add(part(0.16, 0.12, 0.26, 0x212121, { outline: 0 }));
    for (const x of [-0.14, 0.14]) { const w = part(0.18, 0.02, 0.14, 0xb3e5fc, { outline: 0, mat: plastic(0xb3e5fc, { transparent: true, opacity: 0.7 }) }); w.position.set(x, 0.08, 0); f.add(w); }
    scene.add(f); flies.push({ g: f, a: rf() * 6.28, r: 0.8 + rf() * 0.8, h: 1.8 + rf() * 1.2, s: 2 + rf() * 2 });
  }
  const priceArrow = label('$$$', { bg: '#2e7d32', fg: '#fff', size: 0.9 }); scene.add(priceArrow);

  // ---------- garden ----------
  const beds = [];
  const soilMats = [];
  const plants = [];
  for (const [bx, bz] of [[4.6, 0.6], [4.6, 4.4]]) {
    const bed = add(new THREE.Group(), bx, 0, bz);
    bed.add(at(part(4.4, 0.5, 2.4, 0x8d6e63), 0, 0.25, 0));
    const soilMat = plastic(0xa1887f).clone(); soilMats.push(soilMat);
    bed.add(at(part(4.1, 0.1, 2.1, 0, { outline: 0, mat: soilMat }), 0, 0.5, 0));
    beds.push(bed);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) {
      const p = new THREE.Group(); const kind = (i + j * 2 + (bz > 2 ? 1 : 0)) % 3;
      if (kind === 0) { p.add(at(part(0.6, 0.45, 0.6, 0x7cb342, { round: 0.15 }), 0, 0.22, 0)); }
      else if (kind === 1) { p.add(at(part(0.15, 0.9, 0.15, 0x388e3c), 0, 0.45, 0)); for (const [x, y] of [[-0.2, 0.55], [0.2, 0.75], [0, 0.35]]) p.add(at(part(0.22, 0.22, 0.22, 0xe53935, { round: 0.08 }), x, y, 0.1)); }
      else { for (const x of [-0.12, 0, 0.12]) p.add(at(part(0.08, 0.4, 0.08, 0x66bb6a), x, 0.2, 0)); p.add(at(part(0.22, 0.12, 0.22, 0xff8f00), 0, 0.02, 0)); }
      p.position.set(bx - 1.5 + i, 0.55, bz - 0.5 + j); scene.add(p); plants.push(p);
    }
  }
  const barrow = new THREE.Group(); scene.add(barrow);
  barrow.add(at(part(1.2, 0.5, 0.8, 0x1e88e5), 0, 0.6, 0));
  const barrowLoad = part(1.05, 0.2, 0.65, 0x4e342e, { round: 0.1 }); barrowLoad.position.y = 0.9; barrow.add(barrowLoad);
  barrow.add(rot(at(cyl(0.25, 0.25, 0.15, 0x212121), 0.7, 0.25, 0), Math.PI / 2, 0, 0));
  barrow.add(at(part(1.2, 0.08, 0.08, 0x8d6e63), -0.8, 0.6, 0.3));
  barrow.add(at(part(1.2, 0.08, 0.08, 0x8d6e63), -0.8, 0.6, -0.3));
  const flying = []; // leftovers arcing to chickens & bin
  for (let i = 0; i < 8; i++) { const s = part(0.36, 0.22, 0.36, scrapColors[i % 5], { outline: 0.015 }); scene.add(s); flying.push(s); }

  // ---------- characters ----------
  const farmer = add(avatar({ skin: 0xffcc80, shirt: 0x1e88e5, pants: 0x37474f, hat: 0xffd54f }), 1.3, 0, 7.4, -0.5);
  const basket = new THREE.Group(); basket.add(part(1.6, 0.7, 1.0, 0xa1887f)); basket.position.set(0, 2.9, 1.5); farmer.userData.body.add(basket);
  const basketEggs = []; for (let i = 0; i < 6; i++) { const e = egg(); e.scale.setScalar(2); e.position.set(-0.5 + (i % 3) * 0.5, 0.55, -0.2 + Math.floor(i / 3) * 0.4); basket.add(e); basketEggs.push(e); }
  const bigEgg = add(new THREE.Group(), 0, 0, 0);
  bigEgg.add(part(0.7, 0.9, 0.7, 0xfff3e0, { round: 0.32 }));
  const wrongLabel = label('WRONG', { bg: '#e53935', fg: '#fff', size: 0.75 }); scene.add(wrongLabel);
  const henColors = [0xffffff, 0xd84315, 0xffffff, 0x6d4c41];
  const hens = henColors.map((c, i) => { const h = hen({ color: c, seed: i }); h.scale.setScalar(1.25); scene.add(h); return h; });
  const compostLabel = label('COMPOST', { bg: '#5d4037', fg: '#fff', size: 0.45 }); scene.add(compostLabel);
  const henQ = label('?', { bg: '#fff', size: 0.5 }); scene.add(henQ);
  const hoursLabel = label('14 HRS LIGHT', { bg: '#ffca28', fg: '#111', size: 0.5 }); scene.add(hoursLabel);

  // raccoon
  const rac = new THREE.Group(); scene.add(rac);
  const racBody = new THREE.Group(); rac.add(racBody);
  const GREY = 0x8d8d8d, DARK = 0x37373f;
  const rTorso = part(0.9, 0.75, 1.3, GREY, { round: 0.15 }); rTorso.position.set(0, 0.85, 0); racBody.add(rTorso);
  const rHead = new THREE.Group(); rHead.position.set(0, 1.15, 0.8); racBody.add(rHead);
  rHead.add(part(0.75, 0.6, 0.6, GREY, { round: 0.12 }));
  const mask = part(0.78, 0.18, 0.1, 0x212121, { outline: 0 }); mask.position.set(0, 0.06, 0.29); rHead.add(mask);
  for (const x of [-0.17, 0.17]) { const e = part(0.1, 0.1, 0.04, 0xffffff, { outline: 0 }); e.position.set(x, 0.06, 0.35); rHead.add(e); const p = part(0.05, 0.05, 0.03, 0x111111, { outline: 0 }); p.position.set(x, 0.06, 0.38); rHead.add(p); }
  const snout = part(0.28, 0.2, 0.25, 0xeeeeee); snout.position.set(0, -0.12, 0.38); rHead.add(snout);
  const nose = part(0.1, 0.08, 0.06, 0x111111, { outline: 0 }); nose.position.set(0, -0.06, 0.52); rHead.add(nose);
  for (const x of [-0.25, 0.25]) { const ear = part(0.18, 0.2, 0.08, DARK); ear.position.set(x, 0.38, 0); rHead.add(ear); }
  const tailG = new THREE.Group(); tailG.position.set(0, 0.95, -0.65); racBody.add(tailG);
  for (let i = 0; i < 5; i++) { const s = part(0.3, 0.3, 0.22, i % 2 ? GREY : 0x212121, { outline: 0.02 }); s.position.set(0, 0, -0.12 - i * 0.22); tailG.add(s); }
  const racLegs = [];
  for (const [x, z] of [[-0.3, -0.45], [0.3, -0.45]]) { const l = new THREE.Group(); l.position.set(x, 0.55, z); const p = part(0.22, 0.55, 0.22, DARK); p.position.y = -0.27; l.add(p); racBody.add(l); racLegs.push(l); }
  const racArms = [];
  for (const x of [-0.32, 0.32]) {
    const a = new THREE.Group(); a.position.set(x, 0.85, 0.5); racBody.add(a);
    const p = part(0.2, 0.6, 0.2, DARK); p.position.y = -0.3; a.add(p);
    const hand = new THREE.Group(); hand.position.y = -0.64; a.add(hand);
    hand.add(part(0.3, 0.14, 0.3, 0x212121));
    for (const fx of [-0.1, 0, 0.1]) { const f = part(0.06, 0.06, 0.16, 0x212121, { outline: 0.015 }); f.position.set(fx, -0.02, 0.2); hand.add(f); }
    a.userData.hand = hand; racArms.push(a);
  }
  const racQ = label('?', { bg: '#fff', size: 0.55 }); scene.add(racQ);

  // hawk
  const hawk = new THREE.Group(); scene.add(hawk);
  const hBody = part(0.7, 0.6, 1.4, 0x6d4c41, { round: 0.15 }); hawk.add(hBody);
  const hBelly = part(0.6, 0.2, 1.1, 0xf5e6cf, { outline: 0 }); hBelly.position.y = -0.25; hawk.add(hBelly);
  const hHead = part(0.55, 0.5, 0.5, 0x8d6e63); hHead.position.set(0, 0.25, 0.85); hawk.add(hHead);
  const hBeak = part(0.18, 0.18, 0.25, 0xffc107); hBeak.position.set(0, 0.15, 1.15); hawk.add(hBeak);
  for (const x of [-0.2, 0.2]) { const e = part(0.06, 0.1, 0.08, 0x111111, { outline: 0 }); e.position.set(x, 0.33, 1.08); hawk.add(e); }
  const hTail = part(0.8, 0.1, 0.6, 0xbf5b2a); hTail.position.set(0, 0, -0.95); hawk.add(hTail);
  const hWings = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(s * 0.35, 0.1, 0.1); const w = part(1.8, 0.1, 0.9, 0x5d4037); w.position.x = s * 0.9; p.add(w); hawk.add(p); return p; });
  hawk.scale.setScalar(0.95);
  const hawkShadow = new THREE.Mesh(new THREE.CircleGeometry(1, 24), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.35, depthWrite: false }));
  hawkShadow.rotation.x = -Math.PI / 2; hawkShadow.scale.set(2.6, 1.3, 1); scene.add(hawkShadow);

  // snow
  const snowN = 700, rsn = mulberry(21);
  const snowBase = new Float32Array(snowN * 3);
  for (let i = 0; i < snowN; i++) { snowBase[i * 3] = (rsn() - 0.5) * 22; snowBase[i * 3 + 1] = rsn() * 14; snowBase[i * 3 + 2] = (rsn() - 0.5) * 24; }
  const snowGeo = new THREE.BufferGeometry(); snowGeo.setAttribute('position', new THREE.BufferAttribute(snowBase.slice(), 3));
  const snowMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.13, transparent: true, opacity: 0.95 });
  const snow = new THREE.Points(snowGeo, snowMat); scene.add(snow);

  // loop arrows
  const NODES = { chick: new THREE.Vector3(-5.8, 3.6, 2.2), garden: new THREE.Vector3(4.6, 3.0, 2.5), flies: new THREE.Vector3(4.6, 3.6, -5.4) };
  const arrows = [];
  const mkArrow = (a, b, color) => {
    const mid = a.clone().add(b).multiplyScalar(0.5); mid.y += 2.2;
    const dirIn = b.clone().sub(a).normalize();
    const a2 = a.clone().addScaledVector(dirIn, 1.2), b2 = b.clone().addScaledVector(dirIn, -1.6);
    const curve = new THREE.QuadraticBezierCurve3(a2, mid, b2);
    const geo = new THREE.TubeGeometry(curve, 48, 0.22, 10, false);
    const g = new THREE.Group();
    const m = new THREE.Mesh(geo, plastic(color)); g.add(m);
    const o = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.3, 10, false), new THREE.MeshBasicMaterial({ color: 0x141414, side: THREE.BackSide })); g.add(o);
    const head = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.0, 16), plastic(color));
    const tip = curve.getPoint(1), tan = curve.getTangent(1);
    head.position.copy(tip).addScaledVector(tan, 0.4);
    head.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tan);
    g.add(head);
    scene.add(g);
    return { g, m, o, head, n: geo.index.count };
  };
  arrows.push(mkArrow(NODES.chick, NODES.garden, 0x8bc34a));
  arrows.push(mkArrow(NODES.garden, NODES.flies, 0xffb300));
  arrows.push(mkArrow(NODES.flies, NODES.chick, 0xef5350));
  const nodeLabels = [
    [label('CHICKENS', { bg: '#fff', size: 1.0 }), NODES.chick],
    [label('GARDEN', { bg: '#fff', size: 1.0 }), NODES.garden],
    [label('FLIES', { bg: '#fff', size: 1.0 }), NODES.flies],
  ].map(([l, p]) => { l.position.copy(p).add(new THREE.Vector3(0, 0.9, 0)); scene.add(l); return l; });

  // ---------- camera script ----------
  const K = (t, at, d, az, el, fov = 34) => [t, { at, d, az, el, fov }];
  const CK = [
    K(0, [-2, 1.2, 2], 21, 22, 20),
    K(B.free, [1.1, 2.8, 7.2], 10, 22, 10),
    K(B.problems, [-0.5, 0, 0.5], 34, 20, 28),
    K(B.night, [-0.5, 0.5, 0.5], 30, 25, 24),
    K(B.coop, [-3.2, 1.2, -2.2], 17, 30, 24),
    K(B.hands, [-2.1, 1.35, -1.1], 7.5, 40, 14),
    K(B.carab + 2.4, [-2.4, 1.0, -1], 13, 35, 24),
    K(B.morning, [-1, 0.5, 1], 30, 22, 25),
    K(B.hawk, [-4, 3.6, 1.2], 17, 28, 12),
    K(B.hunts, [-5.8, 0, 2.0], 21, 15, 62),
    K(B.net, [-5.6, 1.0, 1.8], 18, 25, 32),
    K(B.stinks, [-3.6, 2.4, -3.4], 15, 62, 16),
    K(B.straw, [-3.7, 1.1, -3.4], 14, 80, 12),
    K(B.winter, [-2, 1.2, -1], 21, 25, 22),
    K(B.broken, [-4.0, 1.3, -3.6], 13.5, 76, 14),
    K(B.thin, [-1.2, 1.1, 1.0], 7, -10, 14),
    K(B.dry, [-6.6, 0.4, 4.0], 14, 0, 55),
    K(B.feed, [-3.0, 1.6, 5.0], 15, 22, 22),
    K(B.scraps, [5.6, 1.2, -5.4], 12, 35, 22),
    K(crawlW - 0.4, [6.0, 1.0, -5.4], 9, 30, 16),
    K(B.protein, [-5.0, 0.8, 2.6], 12, 18, 40),
    K(B.compost, [1.5, 0.6, -0.5], 15, 32, 30),
    K(B.spread, [4.4, 0.6, 2.5], 11, 45, 30),
    K(B.leftovers, [0, 1, 0.5], 22, 30, 32),
    K(B.loop1, [-0.6, 1.0, -1.4], 26, 90, 72, 52),
    K(B.you, [1.2, 2.2, 7.4], 9.5, 25, 12),
  ];



  // ---------- helpers for per-frame state ----------
  const night = (t) => sm(span(t, B.night - 0.6, B.night + 0.6)) * (1 - sm(span(t, B.morning - 0.4, B.morning + 0.8)));
  const winter = (t) => sm(span(t, B.winter - 0.3, B.winter + 1.2)) * (1 - sm(span(t, B.feed - 0.3, B.feed + 1.4)));
  const DAY = new THREE.Color(0x9fd8ff), NIGHT = new THREE.Color(0x1d2a4d), WINTER = new THREE.Color(0xc7d3df);
  const GRASS = new THREE.Color(0x5cbf4a), SNOWG = new THREE.Color(0xeef4f8), ROOF = new THREE.Color(0x5d4037);
  const tmp = new THREE.Color();
  const STRAW = new THREE.Color(0xffd54f), COMPOST = new THREE.Color(0x4e342e);
  const SOIL0 = new THREE.Color(0xa1887f), SOIL1 = new THREE.Color(0x4e342e);

  const henHome = (i) => [[-7.0, 1.0], [-4.6, 1.6], [-6.6, 3.6], [-4.6, 4.0]][i];
  function henFree(i, t) {
    const [hx, hz] = henHome(i);
    const a = t * (0.35 + i * 0.07) + i * 1.7;
    const x = hx + Math.sin(a) * 1.0, z = hz + Math.sin(a * 1.3 + i) * 0.8;
    const dx = Math.cos(a) * 1.0, dz = Math.cos(a * 1.3 + i) * 1.04;
    return { x, z, ry: Math.atan2(dx, dz), walk: t * 1.6 + i * 0.3, peck: Math.max(0, Math.sin(t * 2.2 + i * 2)) ** 6 };
  }

  function update(t) {
    // --- sky & lighting
    const n = night(t), w = winter(t);
    tmp.copy(DAY).lerp(WINTER, w).lerp(NIGHT, n); scene.background.copy(tmp);
    sun.intensity = lerp(2.6, 0.35, n) * lerp(1, 0.75, w);
    sun.color.setHex(n > 0.5 ? 0x9fb4ff : 0xfff4e0);
    hemi.intensity = lerp(1.6, 0.55, n);
    grassMat.color.copy(GRASS).lerp(SNOWG, w * 0.85);
    roofMat.color.copy(ROOF).lerp(SNOWG, w * 0.8);
    snow.visible = w > 0.01; snowMat.opacity = w;
    const sp = snowGeo.attributes.position.array;
    for (let i = 0; i < snowN; i++) { sp[i * 3 + 1] = ((snowBase[i * 3 + 1] - t * 1.4) % 14 + 14) % 14; sp[i * 3] = snowBase[i * 3] + Math.sin(t + i) * 0.3; if (Math.abs(sp[i * 3] - COOP.x) < 3 && Math.abs(snowBase[i * 3 + 2] - COOP.z) < 2.6 && sp[i * 3 + 1] < 4.8) sp[i * 3 + 1] = -60; }
    snowGeo.attributes.position.needsUpdate = true;

    // --- farmer
    farmer.position.set(1.3, 0, 7.4); farmer.rotation.y = -0.5;
    const wave = t < B.free ? t : 0;
    const building = [B.coop, B.carab, B.net, B.straw, B.light, B.dry, B.scraps].some(b => t > b && t < b + 1.6);
    const holding = t > B.eggs ? sm(span(t, B.eggs, B.eggs + 0.4)) : 0;
    farmer.pose({ wave, build: building ? t : 0, hold: holding, bob: t > B.you ? Math.abs(Math.sin(t * 5)) * 0.15 : 0 });
    if (t > B.you) farmer.rotation.y = -0.3;
    set(basket, t, B.eggs);
    basketEggs.forEach((e, i) => { const s = popScale(t, B.eggs + 0.25 + i * 0.12); e.visible = s > 0.01; e.scale.setScalar(Math.max(0.001, s * 2)); });

    // big "free eggs" egg + WRONG
    bigEgg.position.set(1.3, 3.9 + Math.sin(t * 3) * 0.1, 7.4); bigEgg.rotation.y = t * 1.5;
    set(bigEgg, t, B.free, B.wrong + 0.2);
    wrongLabel.position.set(1.3, 4.0, 7.6); set(wrongLabel, t, B.wrong, B.problems + 0.6);

    // --- coop build (pieces pop in sequence)
    coopParts.forEach((p, i) => set(p, t, B.coop + 0.05 + i * 0.06));
    fence.children.forEach((p, i) => { const s = popScale(t, B.coop + 0.4 + i * 0.025); p.visible = s > 0.001; p.scale.setScalar(Math.max(0.001, s)); });
    // door + latch
    let doorOpen = 0, latchUp = 0;
    if (t > B.latches) { latchUp = sm(span(t, B.latches + 0.3, B.latches + 0.7)); doorOpen = sm(span(t, B.latches + 0.8, B.latches + 1.4)) * 0.7; }
    if (t > B.carab) { const r = sm(span(t, B.carab, B.carab + 0.35)); doorOpen *= 1 - r; latchUp *= 1 - r; }
    doorPivot.rotation.y = -doorOpen; latchPivot.rotation.z = latchUp * 1.1;
    set(carab, t, B.carab + 0.45);
    // nest eggs: gone in winter until the light comes on, final batch stays
    nestEggs.forEach((e, i) => {
      const gone = t > B.winter + 0.8 + i * 0.15 && t < B.light + 0.9 + i * 0.2;
      const sIn = popScale(t, B.coop + 1.2 + i * 0.1);
      const sOut = gone ? 0 : 1;
      e.visible = t > B.coop + 1.2 && sOut > 0; e.scale.setScalar(Math.max(0.001, sIn * sOut * (t > B.light + 0.9 + i * 0.2 ? popScale(t, B.light + 0.9 + i * 0.2) : 1)));
    });
    // light + timer
    const lightOn = t > B.light + 0.4 ? 1 : 0;
    set(bulb, t, B.light + 0.1); set(timerBox, t, B.light + 0.25);
    bulb.children[0].material.emissiveIntensity = lightOn * 1.6;
    bulbLight.intensity = lightOn * 6;
    // litter layers
    litter.forEach((l, i) => {
      const tIn = B.straw + 0.6 + i * 0.75;
      set(l, t, tIn);
      const age = sm(span(t, B.scratch + 0.6 + i * 0.8, B.scratch + 2.0 + i * 0.8));
      const top = i === 4;
      l.userData.mesh.material.color.copy(STRAW).lerp(COMPOST, top ? 0 : age * (1 - i * 0.15));
    });
    compostLabel.position.set(COOP.x + 0.6, 1.9, COOP.z + 0.3); set(compostLabel, t, B.scratch + 3.2, B.winter - 0.1);
    // stink
    stink.forEach((s, i) => {
      const life = span(t, B.stinks - 0.2, B.straw + 2.5);
      const on = life > 0 && life < 1;
      s.visible = on;
      if (!on) return;
      const ph = ((t * 0.6 + i / stink.length) % 1);
      s.position.set(COOP.x + 1.0 + Math.sin(i * 2 + t * 2) * 0.6, 3.0 + ph * 3.2, COOP.z + 1.6 + Math.cos(i * 3) * 0.6);
      s.scale.setScalar((0.6 + ph) * (1 - sm(span(t, B.straw + 1.5, B.straw + 2.5))));
      s.rotation.set(t + i, t * 0.7, 0);
    });

    // --- hens
    hens.forEach((h, i) => {
      let st2 = henFree(i, t), vis = true, flap = 0, scratch = 0;
      if (t > B.coop + 0.8 && t < B.morning + 0.6) {
        // walk into coop and hide for the night
        const k = sm(span(t, B.coop + 0.8 + i * 0.15, B.coop + 2.0 + i * 0.15));
        const door = [COOP.x - 1.0, COOP.z + 2.2];
        st2.x = lerp(st2.x, door[0], k); st2.z = lerp(st2.z, door[1], k);
        st2.ry = Math.atan2(door[0] - henFree(i, t).x, door[1] - henFree(i, t).z);
        vis = k < 0.98;
      }
      if (t > B.hawk && t < B.net + 1.2) {
        // panic: run toward the coop wall and flap
        flap = t; const k = sm(span(t, B.hawk + 0.2, B.hawk + 1.2));
        st2.x = lerp(st2.x, COOP.x - 3.9 + i * 0.75, k); st2.z = lerp(st2.z, COOP.z + 2.5, k);
        st2.walk = t * 5;
      }
      if (t > B.stinks && t < B.winter && i < 2) {
        // two hens inside on the litter (visible through the cutaway)
        st2 = { x: COOP.x - 0.9 + i * 1.6 + Math.sin(t * 0.8 + i) * 0.25, z: COOP.z - 0.6 + i * 1.1, ry: 1.3 + i * 0.6, walk: 0, peck: 0 };
        const lh = t > B.straw ? clamp((t - B.straw - 0.6) / 0.75, 0, 5) * 0.2 : 0;
        h.position.y = 0.3 + lh;
        scratch = t > B.scratch ? t + i : 0;
      } else h.position.y = 0;
      if (t > B.broken && t < B.light + 0.5 && i === 0) { st2 = { x: COOP.x - 0.2, z: COOP.z - 0.4, ry: 0.9, walk: 0, peck: 0 }; h.position.y = 0.3 + 0.65; }
      // gather at the bowl / larvae pile
      if (t > feedBackW + 0.6 && t < B.feed) { const k = sm(span(t, feedBackW + 0.6, feedBackW + 1.6)); const tx = -6.8 + Math.cos(i * 1.6) * 1.35, tz = 4.2 + Math.sin(i * 1.6) * 1.35; st2.x = lerp(st2.x, tx, k); st2.z = lerp(st2.z, tz, k); st2.ry = Math.atan2(-6.8 - tx, 4.2 - tz); st2.peck = Math.max(0, Math.sin(t * 6 + i)) ** 2; }
      if (t > B.protein + 0.7 && t < B.compost + 1) { const k = sm(span(t, B.protein + 0.7, B.protein + 1.6)); const tx = -5.6 + Math.cos(i * 1.6 + 0.4) * 1.0, tz = 2.4 + Math.sin(i * 1.6 + 0.4) * 1.0; st2.x = lerp(st2.x, tx, k); st2.z = lerp(st2.z, tz, k); st2.ry = Math.atan2(-5.6 - tx, 2.4 - tz); st2.peck = Math.max(0, Math.sin(t * 7 + i)) ** 2; }
      h.visible = vis;
      h.position.x = st2.x; h.position.z = st2.z; h.rotation.y = st2.ry;
      h.pose({ walk: st2.walk, peck: st2.peck, flap: flap ? flap : 0, scratch });
    });
    henQ.position.set(COOP.x - 0.2, 2.4, COOP.z - 0.4); set(henQ, t, B.broken + 0.2, B.hours - 0.1);
    hoursLabel.position.set(COOP.x + 0.4, 2.3, COOP.z + 0.2); set(hoursLabel, t, B.hours + 0.2, B.light + 1.2);

    // --- raccoon
    let rx = 9.5, rz = 2.5, rry = -Math.PI / 2, rwalk = 0, stand = 0, armUp = 0, fiddle = 0;
    rac.visible = t > B.night && t < B.morning;
    if (rac.visible) {
      // walk in toward the hens
      const k1 = sm(span(t, B.night + 0.2, B.coop - 0.2));
      rx = lerp(9.5, 2.5, k1); rz = 2.5; rwalk = t * 2.2 * (k1 < 1 ? 1 : 0);
      // then to the coop door
      const doorX = COOP.x + 1.2 + 0.3, doorZ = COOP.z + COOP.d / 2 + 0.9;
      const k2 = sm(span(t, B.coop + 1.2, B.hands - 0.1));
      rx = lerp(rx, doorX, k2); rz = lerp(rz, doorZ, k2);
      if (k2 > 0 && k2 < 1) { rry = Math.atan2(doorX - rx, doorZ - rz); rwalk = t * 2.2; }
      if (k2 >= 1) rry = Math.PI;
      stand = sm(span(t, B.hands, B.hands + 0.5));
      armUp = stand;
      fiddle = (t > B.latches && t < B.latches + 0.8) || (t > B.carab + 0.7 && t < B.carab + 2.3) ? 1 : 0;
      // give up and leave
      const k3 = sm(span(t, B.carab + 2.5, B.morning - 0.1));
      if (k3 > 0) { stand *= 1 - sm(k3 * 4); armUp = stand; rry = Math.PI / 2; rx = lerp(doorX, 10, k3); rwalk = t * 2.4; }
    }
    rac.position.set(rx, 0, rz); rac.rotation.y = rry;
    racBody.rotation.x = -stand * 1.15; racBody.position.y = stand * 0.35; racBody.position.z = -stand * 0.3;
    racLegs.forEach((l, i) => l.rotation.x = Math.sin(rwalk * 6.28 + i * 3.14) * 0.6 * (rwalk ? 1 : 0) + stand * 1.15);
    racArms.forEach((a, i) => {
      a.rotation.x = rwalk && !stand ? -Math.sin(rwalk * 6.28 + i * 3.14) * 0.6 : -armUp * 0.4 + (fiddle ? Math.sin(t * 18 + i * 2) * 0.25 : 0);
      a.userData.hand.scale.setScalar(1 + armUp * 0.6);
    });
    tailG.rotation.y = Math.sin(t * 3) * 0.3;
    racQ.position.set(rx + 0.4, 2.35, rz + 0.3); set(racQ, t, B.carab + 1.3, B.carab + 2.6);

    // --- hawk
    hawk.visible = false; hawkShadow.visible = false;
    if (t > B.morning + 0.4 && t < B.morning + 3.0) { // shadow sweep
      const k = span(t, B.morning + 0.4, B.morning + 2.8);
      hawkShadow.visible = true; hawkShadow.position.set(lerp(9, -9, k), 0.03, lerp(5, 0, k));
    }
    let hp = null, hry = 0, hpitch = 0;
    if (t > B.hawk - 0.2 && t < B.net + 2.8) {
      if (t < B.hunts) { const k = sm(span(t, B.hawk - 0.2, B.hunts)); hp = [lerp(8, -5, k), lerp(11, 5, k), lerp(-2, 2.2, k)]; hry = -2.2; hpitch = 0.5 * k; }
      else if (t < B.net + 0.4) { const a = (t - B.hunts) * 1.1; hp = [-5.8 + Math.cos(a) * 3.2, 6.2 + Math.sin(a * 2) * 0.4, 2.2 + Math.sin(a) * 3.2]; hry = -a; }
      else { // dive, bounce off the net, fly away
        const k = span(t, B.net + 0.4, B.net + 1.1), k2 = span(t, B.net + 1.1, B.net + 2.8);
        const a = (B.net + 0.4 - B.hunts) * 1.1; const sx = -5.8 + Math.cos(a) * 3.2, sz = 2.2 + Math.sin(a) * 3.2;
        hp = [lerp(sx, -5.8, k), lerp(6.2, RUN.h + 0.9, sm(k)), lerp(sz, 2.2, k)]; hpitch = 0.6;
        if (k2 > 0) { hp = [lerp(-5.8, -14, k2), RUN.h + 0.9 + k2 * 9 + Math.sin(k2 * 3.14) * 1.5, lerp(2.2, -6, k2)]; hpitch = -0.5; hry = -2.4; }
      }
      hawk.visible = true; hawk.position.set(...hp); hawk.rotation.set(hpitch, hry, 0);
      hWings[0].rotation.z = Math.sin(t * 10) * 0.5; hWings[1].rotation.z = -hWings[0].rotation.z;
      hawkShadow.visible = true; hawkShadow.position.set(hp[0], 0.03, hp[2]); hawkShadow.material.opacity = 0.35 * clamp(1 - hp[1] / 14);
    }
    const netS = popScale(t, B.net + 0.15, Infinity, 0.45); netG.visible = netS > 0.001; netG.scale.set(Math.max(0.001, netS), 1, Math.max(0.001, netS));
    netG.position.y = RUN.h + 0.12 - (t > B.net + 1.05 && t < B.net + 1.5 ? Math.sin(span(t, B.net + 1.05, B.net + 1.5) * Math.PI) * 0.35 : 0);

    // --- eggshell recycling
    set(heroEgg, t, B.thin, crushW - 0.2);
    cracks.visible = t > B.thin + 0.9; cracks.scale.setScalar(Math.max(0.001, popScale(t, B.thin + 0.9)));
    heroEgg.rotation.y = Math.sin(t * 1.2) * 0.4;
    caLabel.position.set(-1.2, 2.2, 1.0); set(caLabel, t, B.calcium + 0.1, B.dry);
    set(bowl, t, B.dry + 0.3);
    chips.forEach((c, i) => { const s = popScale(t, crushW + 0.1 + i * 0.03); c.visible = s > 0.01; c.scale.setScalar(Math.max(0.001, s)); });
    pestle.visible = t > crushW - 0.3 && t < feedBackW + 0.2;
    pestle.position.set(-6.7, 0.95 + Math.abs(Math.sin((t - crushW) * 9)) * 0.5, 4.6); pestle.rotation.z = 0.25;
    recycleLabel.position.set(-6.8, 2.2, 4.2); set(recycleLabel, t, B.recycle + 0.1, B.feed - 0.1);

    // --- feed cost
    dollar.position.set(-2.4, 2.0 + span(t, B.feed, B.feed + 1.5) * 0.8, 5.3); set(dollar, t, B.feed + 0.2, B.feed + 0.85);
    priceArrow.position.set(-2.4, 3.4, 5.6); set(priceArrow, t, B.feed + 0.9, B.scraps - 0.2);

    // --- BSF bin
    set(bin, t, B.scraps + 0.2);
    scrapBits.forEach((s, i) => set(s, t, B.scraps + 0.7 + i * 0.07));
    set(bucket, t, B.larvae + 0.6);
    flies.forEach((f, i) => {
      const on = t > B.scraps + 2.4 && t < B.compost;
      f.g.visible = on; if (!on) return;
      const a = f.a + t * f.s;
      const k = sm(span(t, B.scraps + 2.4, B.scraps + 3.6));
      f.g.position.set(BIN.x + Math.cos(a) * f.r, lerp(6, f.h, k) + Math.sin(t * 7 + i) * 0.1, BIN.z + Math.sin(a) * f.r);
      f.g.rotation.y = -a;
      f.g.children[1].rotation.z = Math.sin(t * 60 + i) * 0.5; f.g.children[2].rotation.z = -f.g.children[1].rotation.z;
    });
    // larvae: wriggle on the scraps, then crawl up the ramp and drop into the bucket
    const rampStart = new THREE.Vector3(BIN.x + 0.85, 1.42, BIN.z), rampEnd = new THREE.Vector3(BIN.x + 2.55, 0.95, BIN.z);
    let inBucket = 0;
    larvae.forEach((L, i) => {
      const m = L.m;
      if (t < B.larvae + 0.2 || t > B.protein + 0.6) { m.visible = false; return; }
      m.visible = true;
      const local = (t - crawlW) * 0.35 - L.ph * 1.0;
      if (t < crawlW || local < 0) {
        m.position.set(BIN.x - 0.6 + (i % 4) * 0.35, 1.46, BIN.z - 0.45 + Math.floor(i / 4) * 0.3);
        m.rotation.y = Math.sin(t * 5 + i) * 0.8; m.scale.setScalar(popScale(t, B.larvae + 0.2 + i * 0.05));
        return;
      }
      if (local < 1) { m.position.lerpVectors(rampStart, rampEnd, local); m.position.y += 0.08; m.position.z += L.off; m.rotation.set(0, 0, -rampAng); m.scale.set(1 + Math.sin(t * 12 + i) * 0.2, 1, 1); return; }
      const drop = clamp((local - 1) * 3);
      m.position.set(BIN.x + 2.75 + L.off * 0.5, lerp(0.95, 0.85, drop), BIN.z + L.off);
      if (drop >= 1) { m.visible = false; inBucket++; }
    });
    bucketPile.position.set(BIN.x + 2.9, 0.62 + clamp(inBucket / 16) * 0.18, BIN.z);
    bucketPile.visible = inBucket > 0 && t < B.protein; bucketPile.scale.set(1, 1, 1);
    // bucket hops into the run at "free protein"
    if (t > B.protein) {
      const k = sm(span(t, B.protein, B.protein + 0.8));
      bucket.position.set(lerp(BIN.x + 2.9, -5.6, k), 0.4 + Math.sin(k * Math.PI) * 5, lerp(BIN.z, 2.4, k));
      bucket.rotation.z = k > 0.85 ? 1.6 * sm((k - 0.85) / 0.15) : 0;
      bucket.visible = t < B.compost;
    } else { bucket.position.set(BIN.x + 2.9, 0.4, BIN.z); bucket.rotation.z = 0; }
    // spilled larvae pile in the run
    bucketPile.visible ||= t > B.protein + 0.7 && t < B.compost + 1;
    if (t > B.protein + 0.7) { bucketPile.position.set(-5.6, 0.05, 2.4); bucketPile.scale.set(1.2, 0.6, 1.2); }

    // --- compost to garden
    barrow.visible = t > B.compost + 0.2 && t < B.grows + 1;
    if (barrow.visible) {
      const k = sm(span(t, B.compost + 0.6, B.spread + 0.2));
      barrow.position.set(lerp(-0.4, 2.0, k), 0, lerp(-3.0, 2.5, k)); barrow.rotation.y = -Math.PI / 2 + 0.6;
      barrow.scale.setScalar(Math.max(0.001, popScale(t, B.compost + 0.2)));
      barrow.rotation.z = t > B.spread + 0.2 ? -0.5 * sm(span(t, B.spread + 0.2, B.spread + 0.7)) : 0;
      barrowLoad.visible = t < B.spread + 0.9;
    }
    soilMats.forEach(m => m.color.copy(SOIL0).lerp(SOIL1, sm(span(t, B.spread + 0.4, B.spread + 1.4))));
    plants.forEach((p, i) => { const s = t < B.grows ? (t > 0 ? 0.35 : 0) : lerp(0.35, 1, easeOut(span(t, B.grows + i * 0.08, B.grows + 0.8 + i * 0.08))); p.scale.setScalar(s); });
    // leftovers arc: half to the hens, half to the bin
    flying.forEach((f, i) => {
      const t0 = B.leftovers + 0.4 + (i % 4) * 0.12 + (i >= 4 ? 1.2 : 0);
      const k = span(t, t0, t0 + 0.9);
      f.visible = k > 0 && k < 1;
      const from = [4.6 - 1 + (i % 4) * 0.6, 1.0, 2.5];
      const to = i < 4 ? [-5.4 + (i % 2) * 0.6, 0.2, 2.6 + (i % 3) * 0.3] : [BIN.x - 0.3 + (i % 2) * 0.5, 1.5, BIN.z];
      f.position.set(lerp(from[0], to[0], k), lerp(from[1], to[1], k) + Math.sin(k * Math.PI) * 3, lerp(from[2], to[2], k));
      f.rotation.set(t * 4, t * 3, 0);
    });

    // --- loop arrows
    [B.loop1, B.loop2, B.loop3].forEach((b, i) => {
      const a = arrows[i]; const k = sm(span(t, b + 0.1, b + 1.0));
      const fade = t < B.you + 0.4;
      a.g.visible = k > 0 && fade;
      const cnt = Math.max(3, Math.floor(a.n * k / 3) * 3);
      a.m.geometry.setDrawRange(0, cnt); a.o.geometry.setDrawRange(0, cnt);
      a.head.visible = k > 0.95;
            set(nodeLabels[i], t, B.loop1 - 0.2 + i * 0.1); nodeLabels[i].visible = nodeLabels[i].visible && fade;
    });

    // --- camera
    cameraAt(camera, CK, t);
    // during the loop, orbit slowly (re-frame with an added azimuth)
    if (t > B.loop1 + 1.4 && t < B.you) {
      const r = cameraAt(camera, CK, t); const az = r.az + (t - B.loop1 - 1.4) * 0.05;
      camera.position.set(r.at[0] + r.d * Math.cos(r.el) * Math.sin(az), r.at[1] + r.d * Math.sin(r.el), r.at[2] + r.d * Math.cos(r.el) * Math.cos(az));
      camera.lookAt(...r.at);
    }
    drift(camera, t, 0.12);
  }
  function easeOut(x) { x = clamp(x); return 1 - (1 - x) ** 3; }

  update(0);
  return { scene, camera, renderer, update, duration: END };
}
