// Style test: the tortoise episode's key scenes in a hand-drawn toon look.
// update(t): t in [1,2) opening, [2,3) digging cross-section, [3,4) basking, [4,5) night burrow.
import {
  THREE, stage, setStyle, part, cyl, shape, plastic, canvasTex, label, paperOverlay, mulberry, lerp,
} from '../kit/kit.js';

const INK = '#2a1d12';

function soilTex(rep) {
  const t = canvasTex(512, 512, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, 0, h);
    grd.addColorStop(0, '#9a6535'); grd.addColorStop(0.45, '#83532a'); grd.addColorStop(1, '#6a4120');
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
    const r = mulberry(5);
    for (let i = 0; i < 900; i++) { g.fillStyle = r() < 0.5 ? 'rgba(60,35,15,0.35)' : 'rgba(190,140,90,0.30)'; g.fillRect(r() * w, r() * h, 2 + r() * 3, 2 + r() * 3); }
    for (let i = 0; i < 26; i++) {
      const x = r() * w, y = r() * h, rx = 6 + r() * 14, ry = rx * (0.5 + r() * 0.4);
      g.fillStyle = ['#b9a58a', '#a08a70', '#c7b8a0'][i % 3]; g.strokeStyle = INK; g.lineWidth = 2.5;
      g.beginPath(); g.ellipse(x, y, rx, ry, r() * 3, 0, 7); g.fill(); g.stroke();
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); return t;
}
function grassTex(rep) {
  const t = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#6cbf45'; g.fillRect(0, 0, w, h);
    const r = mulberry(8);
    for (let i = 0; i < 1400; i++) {
      const x = r() * w, y = r() * h, l = 6 + r() * 10;
      g.strokeStyle = r() < 0.5 ? 'rgba(40,110,30,0.55)' : 'rgba(150,215,100,0.6)'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 4, y - l); g.stroke();
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); return t;
}
function sidingTex() {
  const t = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#a9c9de'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 32) { g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(0, y, w, 6); g.strokeStyle = 'rgba(42,29,18,0.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, y + 31); g.lineTo(w, y + 31); g.stroke(); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 2.5); return t;
}
function boardsTex(color = '#c98d55') {
  const t = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = color; g.fillRect(0, 0, w, h);
    const r = mulberry(2);
    for (let x = 0; x < w; x += 32) { g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke();
      for (let k = 0; k < 4; k++) { g.strokeStyle = 'rgba(80,45,20,0.35)'; g.lineWidth = 1.5; const yy = r() * h; g.beginPath(); g.moveTo(x + 6, yy); g.quadraticCurveTo(x + 16, yy + 8, x + 26, yy); g.stroke(); } }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function shellTex() {
  return canvasTex(1024, 512, (g, w, h) => {
    g.fillStyle = '#8a5f2c'; g.fillRect(0, 0, w, h);
    g.strokeStyle = INK; g.lineWidth = 7;
    const row = (y0, y1, n, off, fill) => {
      for (let i = 0; i < n; i++) {
        const x0 = (i + off) * w / n, x1 = (i + 1 + off) * w / n, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
        g.fillStyle = fill; g.beginPath(); g.roundRect(x0 + 10, y0 + 10, x1 - x0 - 20, y1 - y0 - 20, 18); g.fill(); g.stroke();
        g.strokeStyle = 'rgba(42,29,18,0.45)'; g.lineWidth = 3;
        for (let k = 1; k <= 2; k++) { g.beginPath(); g.roundRect(cx - (x1 - x0) * 0.4 * k / 3, cy - (y1 - y0) * 0.4 * k / 3, (x1 - x0) * 0.8 * k / 3, (y1 - y0) * 0.8 * k / 3, 10); g.stroke(); }
        g.strokeStyle = INK; g.lineWidth = 7;
      }
    };
    row(0, 150, 2, 0.25, '#d4a35a');
    row(150, 330, 4, 0, '#c18d48');
    row(330, 512, 11, 0.5, '#a87439');
  });
}

function tortoise() {
  const root = new THREE.Group();
  const shell = shape(new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), 0xffffff,
    { mat: new THREE.MeshToonMaterial({ map: shellTex(), gradientMap: plastic(0).gradientMap }), outline: 0.05 });
  shell.scale.set(0.9, 0.78, 1.15); shell.position.y = 0.38; root.add(shell);
  const rim = shape(new THREE.CylinderGeometry(1, 0.96, 0.14, 32), 0x7a5124); rim.scale.set(0.93, 1, 1.18); rim.position.y = 0.38; root.add(rim);
  const SKIN = 0xa8a06a;
  const head = new THREE.Group(); head.position.set(0, 0.48, 1.42); root.add(head);
  const hg = shape(new THREE.CapsuleGeometry(0.22, 0.38, 6, 12), SKIN); hg.rotation.x = Math.PI / 2 - 0.25; head.add(hg);
  for (const x of [-0.14, 0.14]) {
    const e = shape(new THREE.SphereGeometry(0.06, 10, 8), 0x111111, { outline: 0 }); e.position.set(x, 0.12, 0.22); head.add(e);
    const hl = shape(new THREE.SphereGeometry(0.022, 6, 6), 0xffffff, { outline: 0 }); hl.position.set(x + 0.02, 0.15, 0.27); head.add(hl);
  }
  const legs = [];
  for (const [x, z] of [[-0.62, 0.62], [0.62, 0.62], [-0.62, -0.62], [0.62, -0.62]]) {
    const l = shape(new THREE.CylinderGeometry(0.17, 0.21, 0.5, 12), SKIN); l.position.set(x, 0.2, z); l.rotation.z = x > 0 ? -0.2 : 0.2; root.add(l); legs.push(l);
  }
  const tail = shape(new THREE.ConeGeometry(0.08, 0.3, 8), SKIN); tail.rotation.x = -Math.PI / 2 - 0.3; tail.position.set(0, 0.3, -1.2); root.add(tail);
  root.userData = { head, legs };
  return root;
}

function person({ shirt = 0xe3a72f, pants = 0x3f5f9a, skin = 0xe8b48a, hair = 0x5b3a1e } = {}) {
  const root = new THREE.Group();
  const cap = (r, l, c) => shape(new THREE.CapsuleGeometry(r, l, 6, 12), c);
  for (const x of [-0.24, 0.24]) {
    const leg = cap(0.2, 1.25, pants); leg.position.set(x, 0.92, 0); root.add(leg);
    const shoe = part(0.34, 0.2, 0.62, 0x3b3b3b, { round: 0.08 }); shoe.position.set(x, 0.1, 0.1); root.add(shoe);
  }
  const hips = part(0.86, 0.4, 0.46, pants, { round: 0.15 }); hips.position.y = 1.65; root.add(hips);
  const torso = part(0.98, 1.2, 0.52, shirt, { round: 0.22 }); torso.position.y = 2.38; root.add(torso);
  for (const s of [-1, 1]) {
    const up = cap(0.14, 0.62, shirt); up.position.set(s * 0.64, 2.45, 0); up.rotation.z = s * 0.12; root.add(up);
    const fo = cap(0.12, 0.6, skin); fo.position.set(s * 0.72, 1.75, 0.05); fo.rotation.z = s * 0.06; root.add(fo);
    const hand = shape(new THREE.SphereGeometry(0.14, 12, 10), skin); hand.position.set(s * 0.74, 1.32, 0.06); root.add(hand);
  }
  const neck = cyl(0.13, 0.13, 0.25, skin); neck.position.y = 3.05; root.add(neck);
  const head = new THREE.Group(); head.position.y = 3.5; root.add(head);
  const hd = shape(new THREE.SphereGeometry(0.36, 24, 18), skin); hd.scale.set(1, 1.15, 1); head.add(hd);
  const hr = shape(new THREE.SphereGeometry(0.385, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.42), hair); hr.position.set(0, 0.06, -0.03); hr.rotation.x = -0.25; head.add(hr);
  for (const x of [-0.13, 0.13]) {
    const e = shape(new THREE.CapsuleGeometry(0.035, 0.05, 4, 8), 0x1a1a1a, { outline: 0 }); e.position.set(x, 0.05, 0.33); head.add(e);
    const b = part(0.14, 0.03, 0.03, hair, { outline: 0 }); b.position.set(x, 0.16, 0.33); b.rotation.z = x > 0 ? -0.15 : 0.15; head.add(b);
  }
  const nose = shape(new THREE.SphereGeometry(0.05, 8, 8), 0xd99b72, { outline: 0.015 }); nose.position.set(0, -0.03, 0.37); head.add(nose);
  const mouth = part(0.14, 0.025, 0.02, 0x7a3b2a, { outline: 0 }); mouth.position.set(0, -0.15, 0.35); head.add(mouth);
  return root;
}

function tree(seed) {
  const g = new THREE.Group(); const r = mulberry(seed);
  const trunk = cyl(0.3, 0.4, 3.2, 0x7b5230); trunk.position.y = 1.6; g.add(trunk);
  for (let i = 0; i < 6; i++) { const s = shape(new THREE.IcosahedronGeometry(1.3 + r() * 0.6, 1), [0x4f9a3a, 0x5fae44, 0x468a33][i % 3]); s.position.set((r() - 0.5) * 2.4, 3.6 + r() * 1.6, (r() - 0.5) * 1.6); g.add(s); }
  return g;
}

export async function build() {
  setStyle('toon');
  const { scene, camera, renderer, sun, hemi } = stage({ bg: 0x9fd3f2 });
  scene.add(camera); paperOverlay(camera, 0.08);
  sun.position.set(-6, 14, 10); hemi.intensity = 1.9; sun.intensity = 2.4;
  const FACE = 9;
  // ground slab: grass top, painted soil on the cut face
  const slabMats = [plastic(0x8b5a2b), plastic(0x8b5a2b),
    new THREE.MeshToonMaterial({ map: grassTex([14, 12]), gradientMap: plastic(0).gradientMap }), plastic(0x6a4120),
    new THREE.MeshToonMaterial({ map: soilTex([7, 2.5]), gradientMap: plastic(0).gradientMap }), plastic(0x8b5a2b)];
  const slab = new THREE.Mesh(new THREE.BoxGeometry(60, 9, 50), slabMats); slab.position.set(0, -4.5, FACE - 25); slab.receiveShadow = true; scene.add(slab);
  const edge = part(60, 0.06, 0.06, 0x2a1d12, { outline: 0 }); edge.position.set(0, 0, FACE); scene.add(edge);
  // house + privacy fence + trees behind the yard
  const house = new THREE.Group(); house.position.set(-7, 0, -13); scene.add(house);
  const wall = new THREE.Mesh(new THREE.BoxGeometry(16, 7, 0.4), new THREE.MeshToonMaterial({ map: sidingTex(), gradientMap: plastic(0).gradientMap })); wall.position.y = 3.5; house.add(wall);
  const wallO = part(16.1, 7.1, 0.3, 0x2a1d12, { outline: 0 }); wallO.position.set(0, 3.5, -0.1); house.add(wallO);
  const win = part(2.6, 2.0, 0.2, 0xdff3ff); win.position.set(-3.5, 4.0, 0.25); house.add(win);
  const winF = part(0.12, 2.0, 0.24, 0xffffff); winF.position.set(-3.5, 4.0, 0.3); house.add(winF);
  const door = part(1.6, 3.2, 0.2, 0x8a4b2c); door.position.set(3.0, 1.6, 0.25); house.add(door);
  const roof = part(17, 0.5, 2.2, 0x6b3a2a); roof.position.set(0, 7.2, 0.6); roof.rotation.x = 0.35; house.add(roof);
  const ft = boardsTex(); ft.repeat.set(12, 1);
  const pfence = new THREE.Mesh(new THREE.BoxGeometry(30, 3.2, 0.2), new THREE.MeshToonMaterial({ map: ft, gradientMap: plastic(0).gradientMap })); pfence.position.set(16, 1.6, -12); scene.add(pfence);
  const pft = boardsTex(); pft.repeat.set(10, 1);
  const pfence2 = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.2, 22), new THREE.MeshToonMaterial({ map: pft, gradientMap: plastic(0).gradientMap })); pfence2.position.set(12, 1.6, -1); scene.add(pfence2);
  [[6, -15, 1], [14, -16, 2], [22, -15, 3], [-18, -16, 4]].forEach(([x, z, s]) => { const t = tree(s); t.position.set(x, 0, z); t.scale.setScalar(1.3); scene.add(t); });
  // low tortoise pen
  const PEN = { x0: -6, x1: 6, z0: -6, z1: 8.8, h: 0.8 };
  const board = (ax, az, bx, bz) => { const len = Math.hypot(bx - ax, bz - az); const b = part(len, PEN.h, 0.14, 0xc98d55); b.position.set((ax + bx) / 2, PEN.h / 2, (az + bz) / 2); b.rotation.y = -Math.atan2(bz - az, bx - ax); scene.add(b);
    const n = Math.ceil(len / 2.5); for (let i = 0; i <= n; i++) { const p = part(0.22, PEN.h + 0.25, 0.22, 0x9c6a3c); p.position.set(lerp(ax, bx, i / n), (PEN.h + 0.25) / 2, lerp(az, bz, i / n)); scene.add(p); } };
  board(PEN.x0, PEN.z0, PEN.x1, PEN.z0); board(PEN.x0, PEN.z0, PEN.x0, PEN.z1); board(PEN.x1, PEN.z0, PEN.x1, PEN.z1); board(PEN.x0, PEN.z1, PEN.x1, PEN.z1);
  // grass tufts & a few weeds for texture
  const rr = mulberry(12);
  for (let i = 0; i < 60; i++) { const tuft = new THREE.Group(); for (let k = 0; k < 3; k++) { const b = shape(new THREE.ConeGeometry(0.05, 0.35 + rr() * 0.2, 4), 0x4c9a34, { outline: 0.015 }); b.position.set((k - 1) * 0.07, 0.18, 0); b.rotation.z = (k - 1) * 0.3; tuft.add(b); } tuft.position.set((rr() - 0.5) * 30, 0, -10 + rr() * 18.5); scene.add(tuft); }

  // cross-section props on the cut face
  const tunnel = new THREE.Group(); scene.add(tunnel);
  const tpath = new THREE.CatmullRomCurve3([new THREE.Vector3(-3.7, -0.45, 0), new THREE.Vector3(-4.8, -1.0, 0), new THREE.Vector3(-6.0, -1.35, 0), new THREE.Vector3(-7.2, -1.0, 0), new THREE.Vector3(-8.3, -0.45, 0)]);
  const tmesh = shape(new THREE.TubeGeometry(tpath, 60, 0.45, 12), 0x3a2414, { mat: new THREE.MeshBasicMaterial({ color: 0x33200f }), outline: 0.04 });
  tmesh.scale.z = 0.02; tmesh.position.z = FACE + 0.02; tunnel.add(tmesh);
  for (const x of [-3.9, -8.1]) { const h = shape(new THREE.SphereGeometry(0.6, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), 0x9a6535); h.scale.set(1, 0.35, 0.8); h.position.set(x + (x < -6 ? -0.5 : 0.5), 0, FACE - 0.6); tunnel.add(h); }
  const buried = part(0.24, 0.75, 0.1, 0xc98d55); buried.position.set(-6, -0.3, FACE + 0.06); scene.add(buried);
  const chamber = new THREE.Group(); chamber.position.set(4.3, -1.3, FACE + 0.02); scene.add(chamber);
  chamber.add(shape(new THREE.CircleGeometry(1, 32), 0x2b1a0e, { mat: new THREE.MeshBasicMaterial({ color: 0x2b1a0e }), outline: 0 }));
  chamber.children[0].scale.set(1.5, 0.8, 1);
  const rs = mulberry(4);
  for (let i = 0; i < 70; i++) { const a = rs() * Math.PI * 2, rad = 0.85 + rs() * 0.2; const st = part(0.36, 0.05, 0.04, rs() < 0.5 ? 0xf2c94c : 0xe0b13a, { outline: 0.012 }); st.position.set(Math.cos(a) * 1.5 * rad, Math.sin(a) * 0.8 * rad - (Math.sin(a) < -0.2 ? 0.05 : 0), 0.03); st.rotation.z = a + Math.PI / 2 + (rs() - 0.5); chamber.add(st); }
  const shaft = shape(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-0.35, 0), new THREE.Vector2(0.35, 0), new THREE.Vector2(0.15, -0.75), new THREE.Vector2(-0.55, -0.75)])), 0x2b1a0e, { mat: new THREE.MeshBasicMaterial({ color: 0x2b1a0e }), outline: 0 });
  shaft.position.set(4.0, 0, FACE + 0.02); scene.add(shaft);
  const mound = shape(new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), 0x9a6535); mound.scale.set(1.1, 0.4, 0.9); mound.position.set(4.2, 0, 7.6); scene.add(mound);
  // basking stone + sun
  const STONE = { x: -2.6, z: 2.4 };
  const stone = shape(new THREE.CylinderGeometry(1.1, 1.25, 0.28, 9), 0x55575c); stone.scale.set(1, 1, 0.8); stone.position.set(STONE.x, 0.14, STONE.z); scene.add(stone);
  const sunS = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(256, 256, (g) => { g.fillStyle = '#ffd54f'; g.strokeStyle = INK; g.lineWidth = 7; for (let i = 0; i < 12; i++) { g.save(); g.translate(128, 128); g.rotate(i / 12 * Math.PI * 2); g.beginPath(); g.moveTo(72, -10); g.lineTo(118, 0); g.lineTo(72, 10); g.closePath(); g.fill(); g.stroke(); g.restore(); } g.beginPath(); g.arc(128, 128, 60, 0, 7); g.fill(); g.stroke(); }), transparent: true }));
  sunS.scale.set(3.2, 3.2, 1); scene.add(sunS);
  const heat = []; for (let i = 0; i < 4; i++) { const pts = []; for (let k = 0; k < 20; k++) pts.push(new THREE.Vector3(Math.sin(k * 0.8) * 0.12, k * 0.05, 0)); const l = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, 0.025, 6), new THREE.MeshBasicMaterial({ color: 0xff7043 })); l.position.set(STONE.x - 1.3 + i * 0.85, 1.55, STONE.z - 0.6); scene.add(l); heat.push(l); }

  const T = tortoise(); scene.add(T);
  const man = person(); scene.add(man);
  const zzz = label('Zzz', { bg: '#fff', size: 0.45 }); scene.add(zzz);

  const DAY = new THREE.Color(0x9fd3f2), NIGHT = new THREE.Color(0x24305a);
  function update(t) {
    const sc = Math.floor(t);
    const night = sc === 4;
    scene.background.copy(night ? NIGHT : DAY);
    sun.intensity = night ? 0.5 : 2.4; hemi.intensity = night ? 0.7 : 1.9;
    tunnel.visible = sc === 2; buried.visible = sc === 2;
    chamber.visible = shaft.visible = mound.visible = sc >= 4 || sc === 1;
    sunS.visible = sc === 3; heat.forEach(h => h.visible = sc === 3);
    zzz.visible = sc === 4; man.visible = sc === 1;
    T.rotation.set(0, 0, 0); T.scale.setScalar(1);
    T.traverse(o => { if (o.isMesh) o.castShadow = sc === 1 || sc === 3; });
    if (sc === 1) {
      T.position.set(0.2, 0, 5.2); T.rotation.y = 0.5;
      man.position.set(2.4, 0, 5.4); man.rotation.y = -0.7;
      camera.fov = 34; camera.updateProjectionMatrix(); camera.position.set(4.2, 3.0, 17.5); camera.lookAt(1.3, 2.1, 5.6);
    } else if (sc === 2) {
      T.position.set(-6.4, -1.72, FACE + 0.12); T.rotation.y = -Math.PI / 2; T.scale.setScalar(0.55); T.rotation.z = 0.08;
      camera.fov = 34; camera.updateProjectionMatrix(); camera.position.set(-6.0, 0.8, FACE + 17); camera.lookAt(-6.0, 0.2, FACE);
    } else if (sc === 3) {
      T.position.set(STONE.x, 0.28, STONE.z); T.rotation.y = 0.6;
      sunS.position.set(STONE.x + 0.6, 5.6, STONE.z - 3);
      camera.fov = 34; camera.updateProjectionMatrix(); camera.position.set(STONE.x + 3.2, 1.9, STONE.z + 8.5); camera.lookAt(STONE.x, 1.6, STONE.z);
    } else {
      T.position.set(4.3, -1.75, FACE + 0.15); T.rotation.y = Math.PI / 2 - 0.25; T.scale.setScalar(0.62);
      T.userData.head.position.z = 0.9;
      zzz.position.set(4.9, -0.6, FACE + 0.8);
      camera.fov = 34; camera.updateProjectionMatrix(); camera.position.set(4.3, 0.6, FACE + 14); camera.lookAt(4.3, -0.1, FACE);
    }
    camera.updateMatrixWorld();
  }
  update(1);
  return { scene, camera, renderer, update, duration: 5 };
}
