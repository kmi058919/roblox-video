// Style test v2 ("sketch"): closer to a hand-drawn storybook look.
// Painted billboards for plants, muted palette, soft shading, ink edge lines,
// slim person with patterned clothes, hand-painted cross-section faces.
// update(t): [1,2) opening, [2,3) tunnel under fence, [3,4) basking, [4,5) night burrow.
import {
  THREE, stage, setStyle, toonGradient, part, cyl, shape, plastic, canvasTex, paperOverlay, mulberry, lerp,
} from '../kit/kit.js';

import { INK, tm, rep, wobble, blob, painted, grassTex, sidingTex, plankTex, shingleTex, stoneTex, treeSprite, bushSprite, tuftSprite, strokesSprite, tortoise, person } from '../kit/sketch.js';
const R = (seed) => mulberry(seed);

// ---------- hand-painted cross-section face ----------
// Covers x in [cx-12, cx+12], y in [-12, 0] on the cut plane.
function sectionTex(kind) {
  const W2 = 2048, H2 = 1024, PX = W2 / 24; // px per world unit
  return canvasTex(W2, H2, (g, w, h) => {
    const r = R(kind === 'tunnel' ? 31 : 32);
    const grd = g.createLinearGradient(0, 0, 0, h);
    grd.addColorStop(0, '#7a5534'); grd.addColorStop(0.08, '#8e6640'); grd.addColorStop(0.35, '#a47a4c'); grd.addColorStop(1, '#8a6440');
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
    // topsoil band edge
    g.strokeStyle = 'rgba(60,40,20,0.5)'; g.lineWidth = 3; g.beginPath();
    for (let x = 0; x <= w; x += 20) g.lineTo(x, 70 + Math.sin(x / 60) * 10 + r() * 8); g.stroke();
    // grass roots
    g.strokeStyle = 'rgba(230,210,170,0.55)'; g.lineWidth = 2;
    for (let i = 0; i < 160; i++) { const x = r() * w; g.beginPath(); g.moveTo(x, 0); let y = 0, xx = x; for (let k = 0; k < 4; k++) { xx += (r() - 0.5) * 14; y += 8 + r() * 12; g.lineTo(xx, y); } g.stroke(); }
    // sand speckle
    for (let i = 0; i < 9000; i++) { g.fillStyle = r() < 0.5 ? 'rgba(60,38,18,0.35)' : 'rgba(225,190,140,0.35)'; g.fillRect(r() * w, 60 + r() * h, 2 + r() * 2, 2 + r() * 2); }
    // strata strokes
    g.strokeStyle = 'rgba(90,60,30,0.25)'; g.lineWidth = 2;
    for (let i = 0; i < 40; i++) { const x = r() * w, y = 150 + r() * (h - 150); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 40, y + 6, x + 90 + r() * 60, y); g.stroke(); }
    // pebbles
    for (let i = 0; i < 55; i++) {
      const x = r() * w, y = 110 + r() * (h - 120), rx = 8 + r() * 18;
      g.fillStyle = ['#c9b79a', '#a89780', '#d6c8ae', '#8f826f'][i % 4]; blob(g, x, y, rx, rx * (0.55 + r() * 0.3), r, 9, 0.1); g.fill();
      g.strokeStyle = INK; g.lineWidth = 3; g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.35)'; blob(g, x - rx * 0.3, y - rx * 0.2, rx * 0.3, rx * 0.15, r, 6); g.fill();
    }
    // a worm
    const wx = kind === 'tunnel' ? w * 0.82 : w * 0.18, wy = h * 0.7;
    g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 14; g.beginPath(); for (let k = 0; k < 30; k++) g.lineTo(wx + k * 4, wy + Math.sin(k / 4) * 10); g.stroke();
    g.strokeStyle = '#d98f86'; g.lineWidth = 9; g.beginPath(); for (let k = 0; k < 30; k++) g.lineTo(wx + k * 4, wy + Math.sin(k / 4) * 10); g.stroke();
    const P = (x, y) => [(x + 12) * PX, -y * PX]; // world (relative to cx) -> px
    const hollow = (pts, lw = 6) => {
      wobble(g, pts);
      const gg = g.createLinearGradient(0, Math.min(...pts.map(p => p[1])), 0, Math.max(...pts.map(p => p[1])));
      gg.addColorStop(0, '#2e1d10'); gg.addColorStop(1, '#4a3019'); g.fillStyle = gg; g.fill();
      g.strokeStyle = INK; g.lineWidth = lw; g.stroke();
      // crumbly rim
      g.fillStyle = '#6b4a2b'; for (let i = 0; i < pts.length; i += 2) { const [x, y] = pts[i]; g.beginPath(); g.arc(x + (r() - 0.5) * 10, y + (r() - 0.5) * 10, 3 + r() * 4, 0, 7); g.fill(); }
    };
    if (kind === 'tunnel') {
      // U-shaped tunnel passing under the fence at x=0 (relative)
      const up = [], dn = [];
      for (let i = 0; i <= 40; i++) {
        const u = i / 40, x = lerp(2.4, -2.4, u), cy = -0.25 - 1.25 * Math.sin(u * Math.PI), rad = 0.48 + Math.sin(u * Math.PI) * 0.05;
        up.push(P(x, cy + rad)); dn.push(P(x, cy - rad));
      }
      hollow([...up, ...dn.reverse()]);
      // claw scratch marks
      g.strokeStyle = 'rgba(30,20,10,0.6)'; g.lineWidth = 3;
      for (let i = 0; i < 8; i++) { const [x, y] = P(-2.0 + i * 0.55, -1.95 - (i % 2) * 0.1); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 10, y + 16); g.moveTo(x + 9, y); g.lineTo(x + 19, y + 16); g.stroke(); }
      // the buried part of the fence board, cut and hatched
      const [bx0, by0] = P(-0.12, 0.02), [bx1, by1] = P(0.12, -0.75);
      g.fillStyle = '#d7a874'; g.fillRect(bx0, by0, bx1 - bx0, by1 - by0);
      g.save(); g.beginPath(); g.rect(bx0, by0, bx1 - bx0, by1 - by0); g.clip(); g.strokeStyle = 'rgba(42,29,18,0.7)'; g.lineWidth = 2.5;
      for (let k = -100; k < 200; k += 9) { g.beginPath(); g.moveTo(bx0 + k, by0); g.lineTo(bx0 + k - 80, by1); g.stroke(); } g.restore();
      g.strokeStyle = INK; g.lineWidth = 5; g.strokeRect(bx0, by0, bx1 - bx0, by1 - by0);
      // dirt spill heaps at both ends
      for (const x of [2.5, -2.5]) { const [hx, hy] = P(x, 0); g.fillStyle = '#7a5534'; blob(g, hx, hy, 50, 18, r, 10); g.fill(); g.strokeStyle = INK; g.lineWidth = 4; g.stroke(); }
    } else {
      // burrow: sloped shaft + sleeping chamber lined with straw
      const shaft = [P(-0.65, 0.05), P(0.35, 0.05), P(0.2, -0.9), P(-0.35, -1.2), P(-0.9, -0.9)];
      hollow(shaft);
      const ch = []; for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; ch.push(P(Math.cos(a) * 1.55, -1.75 + Math.sin(a) * 0.82)); }
      hollow(ch);
      // straw
      g.lineCap = 'round';
      for (let i = 0; i < 260; i++) {
        const a = r() * 6.283, rr = 0.78 + r() * 0.3, bottom = Math.sin(a) < 0;
        const [x, y] = P(Math.cos(a) * 1.5 * rr, -1.75 + Math.sin(a) * 0.8 * rr - (bottom ? 0 : 0));
        const ang = a + Math.PI / 2 + (r() - 0.5) * 0.9, L = 18 + r() * 24;
        g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(x - Math.cos(ang) * L, y - Math.sin(ang) * L); g.lineTo(x + Math.cos(ang) * L, y + Math.sin(ang) * L); g.stroke();
        g.strokeStyle = ['#e8c35a', '#d9ad45', '#f0d77a'][i % 3]; g.lineWidth = 3.5; g.stroke();
      }
      // straw bed under the tortoise
      for (let i = 0; i < 90; i++) { const [x, y] = P((r() - 0.5) * 2.4, -2.45 + r() * 0.18); g.strokeStyle = ['#e8c35a', '#d9ad45', '#c99a3c'][i % 3]; g.lineWidth = 4; g.beginPath(); g.moveTo(x - 20, y + (r() - 0.5) * 8); g.lineTo(x + 20, y + (r() - 0.5) * 8); g.stroke(); }
    }
  });
}

export async function build() {
  setStyle('sketch');
  const { scene, camera, renderer, sun, hemi } = stage({ bg: 0xbfdbe6 });
  scene.add(camera); paperOverlay(camera, 0.11);
  sun.position.set(-8, 16, 12); sun.color.set(0xfff0d8);
  const FACE = 9;
  // ground block
  const slabMats = [plastic(0x8e6640), plastic(0x8e6640), tm(grassTex()), plastic(0x6a4a2b), plastic(0x8e6640), plastic(0x8e6640)];
  const slab = new THREE.Mesh(new THREE.BoxGeometry(80, 12, 60), slabMats); slab.position.set(0, -6, FACE - 30); slab.receiveShadow = true; scene.add(slab);
  const section = new THREE.Mesh(new THREE.PlaneGeometry(24, 12), new THREE.MeshBasicMaterial({ color: 0xffffff })); section.position.set(0, -6, FACE + 0.01); scene.add(section);
  const secTex = { tunnel: sectionTex('tunnel'), burrow: sectionTex('burrow') };
  const lip = part(80, 0.08, 0.08, 0x2a1d12, { outline: 0, edges: false }); lip.position.set(0, 0, FACE + 0.02); scene.add(lip);

  // house
  const house = new THREE.Group(); house.position.set(-6, 0, -12); scene.add(house);
  const wallMat = tm(sidingTex());
  const wall = part(18, 7.5, 0.5, 0, { mat: wallMat }); wall.position.y = 3.75; house.add(wall);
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
  for (const x of [-5.5, -1.5]) {
    const wp = part(2.6, 2.4, 0.1, 0, { mat: new THREE.MeshBasicMaterial({ map: winTex }) }); wp.position.set(x, 4.3, 0.3); house.add(wp);
    const sill = part(3.0, 0.18, 0.4, 0xf4f1ea); sill.position.set(x, 3.0, 0.4); house.add(sill);
  }
  const door = part(1.8, 3.4, 0.15, 0, { mat: tm(plankTex('#8d5a3a', true, 4)) }); door.position.set(3.6, 1.7 + 0.75, 0.33); house.add(door);
  const knob = shape(new THREE.SphereGeometry(0.08, 8, 8), 0xd9b24a); knob.position.set(4.2, 2.3, 0.45); house.add(knob);
  for (let i = 0; i < 3; i++) { const st = part(2.6, 0.25, 1.6 - i * 0.45, 0, { mat: tm(plankTex('#b98a5c', false, 2)) }); st.position.set(3.6, 0.125 + i * 0.25, 1.1 - i * 0.22); house.add(st); }
  // privacy fence
  const fenceMat = tm(rep(plankTex('#b98a5c', true, 8), 4, 1));
  const pf = part(26, 3.4, 0.2, 0, { mat: fenceMat }); pf.position.set(16, 1.7, -12); scene.add(pf);
  const pfMat2 = tm(rep(plankTex('#b98a5c', true, 8), 3, 1));
  const pf2 = part(0.2, 3.4, 22, 0, { mat: pfMat2 }); pf2.position.set(13, 1.7, -1); scene.add(pf2);
  for (let i = 0; i < 9; i++) { const rail = part(0.25, 3.6, 0.3, 0x9c7048); rail.position.set(13, 1.8, -12 + i * 2.6); scene.add(rail); }
  // painted trees and bushes behind
  [[-15, -17, 1, 11], [3, -18, 2, 12], [10, -16, 3, 10], [20, -15, 4, 11], [-24, -15, 5, 10]].forEach(([x, z, s, hgt]) => { const t = treeSprite(s, hgt); t.position.set(x, 0, z); scene.add(t); });
  [[-12, -10.8, 6, false], [-1, -11, 7, true], [8, -11, 8, false], [12, -6, 9, true], [12, 2, 10, false]].forEach(([x, z, s, f]) => { const b = bushSprite(s, 1.9, f); b.position.set(x, 0, z); scene.add(b); });
  // props: hose reel, pots, watering can
  const hose = new THREE.Group(); hose.position.set(-10.2, 0, -10.6); scene.add(hose);
  const reel = part(0.3, 1.6, 1.4, 0x5e7a3a); reel.position.y = 0.8; hose.add(reel);
  for (let i = 0; i < 4; i++) { const tor = shape(new THREE.TorusGeometry(0.55, 0.07, 8, 24), 0x4f9a5a, { outline: 0.012 }); tor.rotation.y = Math.PI / 2; tor.position.set(0.2 + i * 0.06, 1.0, 0); hose.add(tor); }
  const pot = (x, z, s) => { const p = cyl(0.42, 0.3, 0.6, 0xc06a45); p.position.set(x, 0.3, z); scene.add(p); const pl = bushSprite(s, 0.9, true); pl.position.set(x, 0.5, z); scene.add(pl); };
  pot(-3.8, -10.3, 21); pot(-2.8, -10.0, 22); pot(7.4, -10.4, 23);
  const can = new THREE.Group(); can.position.set(8.4, 0, -9.6); scene.add(can);
  const cb = cyl(0.35, 0.4, 0.7, 0x5c8aa8); cb.position.y = 0.35; can.add(cb);
  const sp = cyl(0.05, 0.08, 0.9, 0x5c8aa8); sp.rotation.z = -0.9; sp.position.set(0.55, 0.6, 0); can.add(sp);
  const hd = shape(new THREE.TorusGeometry(0.25, 0.05, 6, 16, Math.PI), 0x5c8aa8); hd.position.y = 0.72; can.add(hd);

  // low tortoise pen (planks with grain)
  const PEN = { x0: -6, x1: 6, z0: -6, z1: 8.8, h: 0.8 };
  const penMat = tm(plankTex('#c99a66', false, 2));
  const board = (ax, az, bx, bz) => {
    const len = Math.hypot(bx - ax, bz - az);
    const b = part(len, PEN.h, 0.14, 0, { mat: penMat }); b.position.set((ax + bx) / 2, PEN.h / 2, (az + bz) / 2); b.rotation.y = -Math.atan2(bz - az, bx - ax); scene.add(b);
    const n = Math.ceil(len / 2.5);
    for (let i = 0; i <= n; i++) { const p = part(0.2, PEN.h + 0.22, 0.2, 0x9c7048); p.position.set(lerp(ax, bx, i / n), (PEN.h + 0.22) / 2, lerp(az, bz, i / n)); scene.add(p); }
  };
  board(PEN.x0, PEN.z0, PEN.x1, PEN.z0); board(PEN.x0, PEN.z0, PEN.x0, PEN.z1); board(PEN.x1, PEN.z0, PEN.x1, PEN.z1); board(PEN.x0, PEN.z1, PEN.x1, PEN.z1);
  const rr = mulberry(12);
  for (let i = 0; i < 70; i++) { const t = tuftSprite(i + 40, 0.35 + rr() * 0.25); t.position.set((rr() - 0.5) * 30, 0, -10 + rr() * 18.7); scene.add(t); }
  // dandelions inside the pen
  for (let i = 0; i < 10; i++) {
    const d = painted(96, 128, 0.6, (g, w, h) => { g.strokeStyle = '#6a8f4a'; g.lineWidth = 4; g.beginPath(); g.moveTo(w / 2, h); g.lineTo(w / 2, 40); g.stroke(); g.fillStyle = '#f2c94c'; g.strokeStyle = INK; g.lineWidth = 3; blob(g, w / 2, 34, 22, 18, R(i + 70), 14, 0.25); g.fill(); g.stroke(); g.fillStyle = '#7fa35a'; blob(g, w / 2 - 14, h - 12, 16, 7, R(i), 8); g.fill(); g.stroke(); });
    d.position.set(-5 + rr() * 10, 0, -4 + rr() * 12); scene.add(d);
  }

  // dirt mound + hole of the burrow
  const mound = shape(new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), 0x8e6640); mound.scale.set(1.2, 0.35, 0.9); mound.position.set(4.0, 0, 7.4); scene.add(mound);
  // basking stone
  const STONE = { x: -2.6, z: 2.4 };
  const stoneGeo = new THREE.DodecahedronGeometry(1.2, 1); stoneGeo.scale(1.05, 0.25, 0.85);
  const stone = shape(stoneGeo, 0, { mat: tm(stoneTex()) }); stone.position.set(STONE.x, 0.12, STONE.z); scene.add(stone);
  const sunS = strokesSprite('sun', 3.0); scene.add(sunS);
  const heat = strokesSprite('heat', 1.6); scene.add(heat);
  const moon = strokesSprite('moon', 2.2); scene.add(moon);
  const zzz = strokesSprite('zzz', 1.0); scene.add(zzz);

  const T = tortoise(); scene.add(T);
  const man = person(); scene.add(man);

  const DAY = new THREE.Color(0xbfdbe6), NIGHT = new THREE.Color(0x2d3658);
  function update(t) {
    const sc = Math.floor(t), night = sc === 4;
    scene.background.copy(night ? NIGHT : DAY);
    sun.intensity = night ? 0.45 : 1.9; hemi.intensity = night ? 0.75 : 2.1;
    hemi.color.set(night ? 0x8090c0 : 0xf2f4ff);
    section.visible = sc === 2 || sc === 4;
    if (section.visible) { section.material.map = secTex[sc === 2 ? 'tunnel' : 'burrow']; section.material.color.set(night ? 0x8a90b0 : 0xffffff); section.material.needsUpdate = true; }
    section.position.x = sc === 2 ? -6 : 4.3;
    sunS.visible = sc === 3; heat.visible = sc === 3; moon.visible = night; zzz.visible = night; man.visible = sc === 1;
    T.rotation.set(0, 0, 0); T.scale.setScalar(1);
    T.traverse(o => { if (o.isMesh) o.castShadow = sc === 1 || sc === 3; });
    camera.fov = 34; camera.updateProjectionMatrix();
    if (sc === 1) {
      T.position.set(0.0, 0, 5.4); T.rotation.y = 0.35;
      man.position.set(2.5, 0, 5.0); man.rotation.y = -0.55; man.userData.head.rotation.set(0.25, -0.3, 0);
      camera.position.set(3.6, 3.4, 17.5); camera.lookAt(1.2, 2.0, 5.4);
    } else if (sc === 2) {
      T.position.set(-6.2, -1.98, FACE + 0.12); T.rotation.y = -Math.PI / 2; T.scale.setScalar(0.62); T.rotation.z = 0.05;
      camera.position.set(-6.0, 0.6, FACE + 17); camera.lookAt(-6.0, 0.0, FACE);
    } else if (sc === 3) {
      T.position.set(STONE.x, 0.32, STONE.z); T.rotation.y = 0.55;
      sunS.position.set(STONE.x + 1.2, 5.2, STONE.z - 3); heat.position.set(STONE.x + 0.2, 1.4, STONE.z - 0.4);
      camera.position.set(STONE.x + 3.0, 1.9, STONE.z + 8.5); camera.lookAt(STONE.x, 1.5, STONE.z);
    } else {
      T.position.set(4.3, -2.42, FACE + 0.15); T.rotation.y = Math.PI / 2 - 0.2; T.scale.setScalar(0.62);
      T.pose({ tuck: 0.6 });
      zzz.position.set(5.4, -1.6, FACE + 0.3); moon.position.set(1.5, 6.5, -6);
      camera.position.set(4.3, 0.4, FACE + 14); camera.lookAt(4.3, -0.4, FACE);
    }
    camera.updateMatrixWorld();
  }
  update(1);
  return { scene, camera, renderer, update, duration: 5 };
}
