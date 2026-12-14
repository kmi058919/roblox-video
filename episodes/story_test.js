// Look test ("story"): four key moments of the tortoise episode.
// update(t): [1,2) opening, [2,3) tunnel under fence, [3,4) basking, [4,5) night burrow.
import { THREE, stage, setStyle, part, cyl, shape, plastic, canvasTex, mulberry, lerp } from '../kit/kit.js';
import { INK, tm, rep, blob, smooth, painted, loadFonts, word, mark, grassTex, sidingTex, fenceTex, soilPaint, stoneTex, treeSprite, bush, tuft, tortoise, person } from '../kit/story.js';

const FACE = 9;
const R = (s) => mulberry(s);

export async function build() {
  await loadFonts();
  setStyle('story');
  const { scene, camera, renderer, sun, hemi } = stage({ bg: 0xa9d4ee });
  sun.position.set(-7, 15, 11); sun.intensity = 1.7; sun.color.set(0xfff6e8); sun.shadow.intensity = 0.4;
  Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22 }); sun.shadow.camera.updateProjectionMatrix();
  hemi.intensity = 2.0; hemi.color.set(0xffffff); hemi.groundColor.set(0x9a8a70);
  scene.background = canvasTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8fc3ea'); gr.addColorStop(1, '#cfe8f6'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });

  // ground block with painted cut face
  const top = new THREE.Mesh(new THREE.BoxGeometry(80, 12, 60), [plastic(0xb97c4c), plastic(0xb97c4c), tm(grassTex()), plastic(0xb97c4c), plastic(0xb97c4c), plastic(0xb97c4c)]);
  top.position.set(0, -6, FACE - 30); top.receiveShadow = true; scene.add(top);
  const PPU = 120, X0 = -16, X1 = 16, Y0 = -12;
  const soilCanvas = (extra) => canvasTex((X1 - X0) * PPU, (0 - Y0) * PPU + 8, (g, w, h) => { soilPaint(g, w, h, PPU, 8); extra && extra(g, (x, y) => [(x - X0) * PPU, 8 - y * PPU]); g.fillStyle = INK; g.fillRect(0, 0, w, 10); });
  const P = (x, y) => [(x - X0) * PPU, 8 - y * PPU];
  const hollow = (g, pts) => { smooth(g, pts); g.fillStyle = '#3d2a1e'; g.fill(); g.save(); g.clip(); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.restore(); smooth(g, pts); g.strokeStyle = INK; g.lineWidth = 6; g.stroke(); };
  const plainFace = soilCanvas();
  const tunnelFace = soilCanvas((g) => {
    const path = () => { g.beginPath(); g.moveTo(...P(-3.7, 0.6)); for (let i = 0; i <= 40; i++) { const u = i / 40; g.lineTo(...P(lerp(-4.0, -8.0, u), -0.45 - 1.0 * Math.pow(Math.sin(u * Math.PI), 0.55))); } g.lineTo(...P(-8.3, 0.6)); };
    g.save(); g.beginPath(); g.rect(0, 10, g.canvas.width, g.canvas.height); g.clip(); g.lineCap = 'round'; g.lineJoin = 'round';
    path(); g.strokeStyle = INK; g.lineWidth = PPU * 0.7 + 12; g.stroke();
    path(); g.strokeStyle = '#4a3324'; g.lineWidth = PPU * 0.7; g.stroke();
    g.restore();
    // buried fence board: cut, hatched
    const [bx0, by0] = P(-6.07, 0), [bx1, by1] = P(-5.93, -1.0);
    g.fillStyle = '#d9a46e'; g.fillRect(bx0, by0, bx1 - bx0, by1 - by0);
    g.save(); g.beginPath(); g.rect(bx0, by0, bx1 - bx0, by1 - by0); g.clip(); g.strokeStyle = 'rgba(29,29,43,0.6)'; g.lineWidth = 2.5; for (let k = -40; k < 200; k += 9) { g.beginPath(); g.moveTo(bx0 + k, by0); g.lineTo(bx0 + k - 30, by1); g.stroke(); } g.restore();
    g.strokeStyle = INK; g.lineWidth = 5; g.strokeRect(bx0, by0, bx1 - bx0, by1 - by0);
  });
  const burrowFace = soilCanvas((g) => {
    g.save(); g.beginPath(); g.rect(0, 10, g.canvas.width, g.canvas.height); g.clip();
    g.lineCap = 'round'; const sh = () => { g.beginPath(); g.moveTo(...P(3.7, 0.6)); g.quadraticCurveTo(...P(3.6, -0.6), ...P(4.0, -1.3)); };
    sh(); g.strokeStyle = INK; g.lineWidth = PPU * 0.8 + 12; g.stroke(); sh(); g.strokeStyle = '#3d2a1e'; g.lineWidth = PPU * 0.8; g.stroke();
    const ch = []; for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; ch.push(P(4.3 + Math.cos(a) * 1.5, -1.85 + Math.sin(a) * 0.8)); }
    hollow(g, ch); g.restore();
    const r = R(10); g.lineCap = 'round';
    for (let i = 0; i < 220; i++) {
      const a = r() * 6.283, rr = 0.82 + r() * 0.25, [x, y] = P(4.3 + Math.cos(a) * 1.5 * rr, -1.85 + Math.sin(a) * 0.8 * rr);
      const ang = a + Math.PI / 2 + (r() - 0.5) * 0.8, L = 14 + r() * 18;
      g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(x - Math.cos(ang) * L, y - Math.sin(ang) * L); g.lineTo(x + Math.cos(ang) * L, y + Math.sin(ang) * L); g.stroke();
      g.strokeStyle = ['#f0cf6a', '#e2b84f', '#f6dc86'][i % 3]; g.lineWidth = 3.5; g.stroke();
    }
    for (let i = 0; i < 80; i++) { const [x, y] = P(4.3 + (r() - 0.5) * 2.3, -2.55 + r() * 0.16); g.strokeStyle = ['#f0cf6a', '#e2b84f'][i % 2]; g.lineWidth = 5; g.beginPath(); g.moveTo(x - 20, y); g.lineTo(x + 20, y + (r() - 0.5) * 6); g.stroke(); }
  });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, -Y0 + 8 / PPU), new THREE.MeshBasicMaterial({ map: plainFace }));
  face.position.set((X0 + X1) / 2, Y0 / 2 + 4 / PPU, FACE + 0.01); scene.add(face);

  // house behind, privacy fence, trees, bushes
  const wall = part(40, 9, 0.4, 0, { mat: tm(sidingTex()) }); wall.position.set(-6, 4.5, -19); scene.add(wall);
  for (const x of [-12, -4, 4]) {
    const win = canvasTex(256, 200, (g, w, h) => { g.fillStyle = '#e8f3fa'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.moveTo(40, 170); g.lineTo(110, 30); g.lineTo(135, 30); g.lineTo(65, 170); g.fill(); g.strokeStyle = '#f7f7f2'; g.lineWidth = 14; g.strokeRect(7, 7, w - 14, h - 14); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke(); g.strokeStyle = INK; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke(); });
    const wp = new THREE.Mesh(new THREE.PlaneGeometry(3, 2.3), new THREE.MeshBasicMaterial({ map: win })); wp.position.set(x, 5.5, -18.78); scene.add(wp);
  }
  const fenceMat = tm(fenceTex(12, 3), { transparent: true, alphaTest: 0.5, side: THREE.DoubleSide });
  // texture = 12 boards of 0.55 -> 6.6 wide, 2.06 tall (aspect 3.2)
  fenceMat.map.wrapS = THREE.RepeatWrapping; fenceMat.map.repeat.set(40 / 6.6, 1);
  const backFence = new THREE.Mesh(new THREE.PlaneGeometry(40, 2.9), fenceMat); backFence.position.set(0, 1.45, -12); scene.add(backFence);
  const sfm = tm(fenceTex(12, 4), { transparent: true, alphaTest: 0.5 }); sfm.map.wrapS = THREE.RepeatWrapping; sfm.map.repeat.set(22 / 6.6, 1);
  const sideFence = new THREE.Mesh(new THREE.PlaneGeometry(22, 2.9), sfm); sideFence.rotation.y = -Math.PI / 2; sideFence.position.set(14, 1.45, -1); scene.add(sideFence);
  const sideFenceL = sideFence.clone(); sideFenceL.rotation.y = Math.PI / 2; sideFenceL.position.x = -16; scene.add(sideFenceL);
  [[-13, -15, 1, 13], [2, -16, 2, 14], [11, -14.5, 3, 12]].forEach(([x, z, s, h]) => { const t = treeSprite(s, h); t.position.set(x, 0, z); scene.add(t); });
  [[-9, -11, 1, 1.5], [-6.6, -11.2, 2, 1.1], [7, -11, 3, 1.6], [12.5, -4, 4, 1.3], [12.6, 3, 5, 1.1], [-14.5, -3, 6, 1.4]].forEach(([x, z, s, sz]) => { const b = bush(s, sz); b.position.set(x, 0, z); scene.add(b); });
  const rr = R(12); for (let i = 0; i < 60; i++) { const t = tuft(i + 40, 0.3 + rr() * 0.15); t.position.set((rr() - 0.5) * 28, 0, -11 + rr() * 19.5); scene.add(t); }

  // low tortoise pen: thin board edging on slim stakes
  const PEN = { x0: -6, x1: 6, z0: -6, z1: 8.8, h: 0.7 };
  const plank = tm(rep(canvasTex(512, 64, (g, w, h) => { g.fillStyle = '#c98f5a'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(110,60,30,0.3)'; g.lineWidth = 2; const r = R(2); for (let k = 0; k < 6; k++) { const y = 8 + r() * 48, x = r() * w; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 60, y + 3, x + 120, y - 3, x + 200, y); g.stroke(); } }), 3, 1));
  const board = (ax, az, bx, bz) => {
    const len = Math.hypot(bx - ax, bz - az);
    const b = part(len, PEN.h, 0.08, 0, { mat: plank }); b.position.set((ax + bx) / 2, PEN.h / 2, (az + bz) / 2); b.rotation.y = -Math.atan2(bz - az, bx - ax); scene.add(b);
  };
  board(PEN.x0, PEN.z0, PEN.x1, PEN.z0); board(PEN.x0, PEN.z0, PEN.x0, PEN.z1); board(PEN.x1, PEN.z0, PEN.x1, PEN.z1); board(PEN.x0, PEN.z1, PEN.x1, PEN.z1);
  for (const [x, z] of [[PEN.x0, PEN.z0], [PEN.x1, PEN.z0], [PEN.x0, PEN.z1], [PEN.x1, PEN.z1]]) { const s = part(0.12, PEN.h + 0.1, 0.12, 0xa8703f); s.position.set(x, (PEN.h + 0.1) / 2, z); scene.add(s); }

  // props
  const STONE = { x: -2.6, z: 2.4 };
  const sg = new THREE.DodecahedronGeometry(1.2, 2); sg.scale(1.05, 0.2, 0.85);
  const stone = shape(sg, 0, { mat: tm(stoneTex()) }); stone.position.set(STONE.x, 0.1, STONE.z); scene.add(stone);
  const moundGeo = new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2); moundGeo.scale(1.15, 0.35, 0.85);
  const mound = shape(moundGeo, 0xa86f45); mound.position.set(4.0, 0, 7.6); scene.add(mound);

  const T = tortoise(); T.rotation.order = 'YXZ'; scene.add(T);
  const man = person(); scene.add(man);
  const sunM = mark('sun', 2.4); scene.add(sunM);
  const heat = mark('heat', 1.3); scene.add(heat);
  const moon = mark('moon', 2.0); scene.add(moon);
  const zzz = mark('zzz', 0.8); scene.add(zzz);
  const xM = mark('x', 0.7); scene.add(xM);
  const lab1 = word('1 foot deep', { color: '#ffd84a', size: 0.42 }); scene.add(lab1);
  const lab2 = word('warm', { color: '#ff9a4a', size: 0.45 }); scene.add(lab2);
  const lab3 = word('UV', { color: '#c9a2ff', size: 0.5 }); scene.add(lab3);

  const DAY = scene.background, NIGHT = new THREE.Color(0x2b3557);
  function update(t) {
    const sc = Math.floor(t), night = sc === 4;
    scene.background = night ? NIGHT : DAY;
    sun.intensity = night ? 0.5 : 1.7; hemi.intensity = night ? 0.9 : 2.0; hemi.color.set(night ? 0x8a98d0 : 0xffffff);
    face.material.map = sc === 2 ? tunnelFace : sc === 4 ? burrowFace : plainFace; face.material.color.set(night ? 0x8e95b8 : 0xffffff);
    [sunM, heat, moon, zzz, xM, lab1, lab2, lab3].forEach(o => o.visible = false);
    man.visible = sc === 1; mound.visible = sc === 4;
    T.rotation.set(0, 0, 0); T.scale.setScalar(1); T.pose({});
    const sect = sc === 2 || sc === 4; T.traverse(o => { if (o.isMesh) o.castShadow = !sect; });
    camera.fov = 34; camera.updateProjectionMatrix();
    if (sc === 1) {
      T.position.set(-0.6, 0, 5.6); T.rotation.y = 0.75; T.pose({ walk: 0.15 });
      man.position.set(1.6, 0, 4.4); man.rotation.y = -0.35; man.pose({ look: -0.25, nod: 0.2 });
      camera.position.set(1.2, 4.2, 18.0); camera.lookAt(0.6, 1.0, 5.0);
    } else if (sc === 2) {
      T.position.set(-6.6, -1.75, FACE + 0.12); T.rotation.set(0.05, -Math.PI / 2, 0); T.scale.setScalar(0.5); T.pose({ dig: 1.3, walk: 0.3 });
      lab1.visible = true; lab1.position.set(-4.9, -0.55, FACE + 0.6);
      camera.position.set(-5.8, 1.0, FACE + 15); camera.lookAt(-5.8, -1.7, FACE);
    } else if (sc === 3) {
      T.position.set(STONE.x, 0.24, STONE.z); T.rotation.y = 0.65;
      sunM.visible = true; sunM.position.set(STONE.x + 0.9, 3.9, STONE.z - 3);
      heat.visible = true; heat.position.set(STONE.x - 0.2, 1.75, STONE.z - 0.4);
      lab3.visible = true; lab3.position.set(STONE.x - 0.6, 3.05, STONE.z);
      camera.position.set(STONE.x + 3.4, 1.9, STONE.z + 9.4); camera.lookAt(STONE.x + 0.2, 0.75, STONE.z);
    } else {
      T.position.set(4.3, -2.6, FACE + 0.15); T.rotation.y = Math.PI / 2 - 0.2; T.scale.setScalar(0.6); T.pose({ tuck: 0.7 });
      zzz.visible = true; zzz.position.set(5.2, -1.5, FACE + 0.3);
      moon.visible = true; moon.position.set(0.5, 9.5, -14);
      lab2.visible = true; lab2.position.set(2.75, -1.25, FACE + 0.6);
      camera.position.set(4.3, 0.4, FACE + 14); camera.lookAt(4.3, -1.9, FACE);
    }
    camera.updateMatrixWorld();
  }
  update(1);
  return { scene, camera, renderer, update, duration: 5 };
}
