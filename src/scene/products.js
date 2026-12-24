// Product models. Rendered once to still images by scripts/render-stills.mjs, so visitors never download this file.
import { THREE, materials, board, decal, makeBlank, makeCarton, artMats, customArt, mark, lights, floor, studio, renderer, rng, INK } from './kit.js';

const at = (o, x, y, z, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };
const mesh = (g, m) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; };
const logo = (w, h, s = 1) => customArt(1200, Math.round((1200 * h) / w), (g, W, H) => {
  const k = H * 0.42 * s; mark(g, W * 0.07, (H - k) / 2, k / 100);
  g.fillStyle = INK; g.font = `600 ${k * 1.25}px "Host Grotesk Variable", Arial`; g.textBaseline = 'middle'; g.fillText('foldline', W * 0.07 + k * 1.3, H * 0.47);
});

function carton() { return at(makeCarton(), 0, 0, 0, 0, -0.5); }

function mailer() {
  const L = 4.4, W = 3.1, H = 1.0, t = 0.05, g = new THREE.Group(), q = Math.PI / 2;
  g.add(at(board(L, W, { t }), 0, 0, 0, q)); // base, inside facing up
  g.add(at(board(L, H, { t }), 0, H / 2, W / 2), at(decal(L, H, logo(L, H)), 0, H / 2, W / 2 + 0.004));
  g.add(at(board(L, H, { t }), 0, H / 2, -W / 2, 0, Math.PI));
  for (const s of [1, -1]) { g.add(at(board(W, H, { t }), (s * L) / 2, H / 2, 0, 0, s * q), at(board(W - 0.12, H - 0.05, { t }), s * (L / 2 - 0.13), H / 2, 0, 0, s * q)); }
  const lid = new THREE.Group(); lid.position.set(0, H, -W / 2); lid.rotation.x = -1.92; g.add(lid);
  lid.add(at(board(L, W, { t }), 0, 0, W / 2, -q));
  const front = new THREE.Group(); front.position.set(0, 0, W); front.rotation.x = -0.35; lid.add(front);
  front.add(at(board(L - 0.1, H - 0.06, { t }), 0, -H / 2, 0));
  for (const s of [1, -1]) { const ear = new THREE.Group(); ear.position.set((s * L) / 2 - s * 0.06, 0, W / 2); ear.rotation.z = s * 0.28; ear.add(at(board(W * 0.86, H * 0.8, { t }), 0, -H * 0.4, 0, 0, s * q)); lid.add(ear); }
  return at(g, 0, 0, 0, 0, -0.5);
}

function tray() {
  const M = materials(), L = 5.2, W = 3.6, H = 1.7, t = 0.08, g = new THREE.Group(), q = Math.PI / 2;
  const wall = (w, hole) => {
    const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, H); s.lineTo(w * 0.3, H); s.lineTo(w * 0.24, H - 0.32); s.lineTo(-w * 0.24, H - 0.32); s.lineTo(-w * 0.3, H); s.lineTo(-w / 2, H); s.closePath();
    const slot = (x, y, rw, rh) => { const p = new THREE.Path(), r = rh / 2; p.absarc(x + rw / 2 - r, y, r, -q, q, false); p.absarc(x - rw / 2 + r, y, r, q, 3 * q, false); s.holes.push(p); };
    if (hole) slot(0, H * 0.52, 1.15, 0.34); else for (const x of [-1.9, 1.9]) slot(x, H * 0.55, 0.62, 0.3);
    const geo = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 18 }); geo.translate(0, 0, -t);
    const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 2.4, uv.getY(i) / 2.4);
    return mesh(geo, M.outer);
  };
  g.add(at(board(L, W, { t }), 0, 0.01, 0, q));
  g.add(at(wall(L), 0, 0, W / 2), at(wall(L), 0, 0, -W / 2, 0, Math.PI), at(wall(W, true), L / 2, 0, 0, 0, q), at(wall(W, true), -L / 2, 0, 0, 0, -q));
  g.add(at(decal(2.6, 0.72, logo(2.6, 0.72, 1.5)), 0, 0.62, W / 2 + 0.006));
  const r = rng(5), R = 0.44, skin = new THREE.SphereGeometry(R, 40, 28), pos = skin.attributes.position;
  for (let i = 0; i < pos.count; i++) { const y = pos.getY(i) / R; const k = 1 - 0.13 * Math.exp(-((1 - Math.abs(y)) ** 2) / 0.012); pos.setXYZ(i, pos.getX(i), pos.getY(i) * k * 0.9, pos.getZ(i)); }
  skin.computeVertexNormals();
  for (let layer = 0; layer < 2; layer++) for (let i = 0; i < 6 - layer; i++) for (let j = 0; j < 4 - layer; j++) {
    const m = new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(0.072 + r() * 0.014, 0.86, 0.46 + r() * 0.05), roughness: 0.52 });
    const o = at(mesh(skin, m), (i - (5 - layer) / 2) * 0.84, 0.48 + layer * 0.66, (j - (3 - layer) / 2) * 0.84, r() * 0.9 - 0.45, r() * 6, r() * 0.9 - 0.45); g.add(o);
    const stem = mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.03, 8), M.ink); stem.position.y = R * 0.79; o.add(stem);
  }
  return at(g, 0, 0, 0, 0, -0.5);
}

function heavy() {
  const M = materials(), L = 4.8, W = 3.8, H = 3.7, g = new THREE.Group();
  g.add(makeCarton({ L, W, H, t: 0.13, printMats: artMats('480 × 380 × 370 mm', '7 ply') }));
  for (const x of [-2.25, 2.25]) {
    const w = 0.2, a = mesh(new THREE.BoxGeometry(w, 0.025, W + 0.05), M.strap); a.position.set(x, H + 0.03, 0); g.add(a);
    for (const s of [1, -1]) { const b = mesh(new THREE.BoxGeometry(w, H + 0.04, 0.025), M.strap); b.position.set(x, H / 2, s * (W / 2 + 0.02)); g.add(b); }
  }
  return at(g, 0, 0, 0, 0, -0.5);
}

function dividers() {
  const L = 4, W = 3, H = 2.2, t = 0.05, g = new THREE.Group();
  const b = makeBlank({ L, W, H, t, print: false }); b.userData.creases.forEach((c) => (c.visible = false));
  b.userData.fold(1, 1, 1, -0.42, -0.36); b.position.set(0, H / 2, W / 2); g.add(b);
  g.add(at(decal(2.7, 0.95, logo(2.7, 0.95, 1.05)), 0, H * 0.46, W / 2 + 0.006));
  const pad = new THREE.Group(); pad.position.y = 0.62; g.add(pad);
  for (let i = 1; i < 4; i++) pad.add(at(board(W - 0.2, H - 0.15, { t }), -L / 2 + i * (L / 4), H / 2, 0, 0, Math.PI / 2));
  for (let i = 1; i < 3; i++) pad.add(at(board(L - 0.2, H - 0.15, { t }), 0, H / 2, -W / 2 + i * (W / 3)));
  return at(g, 0, 0, 0, 0, -0.5);
}

function sheets() {
  const M = materials(), g = new THREE.Group(), r = rng(11);
  for (let i = 0; i < 16; i++) g.add(at(board(4.4, 3.2, { t: 0.085 }), 0.9 + (r() - 0.5) * 0.05, 0.09 * (i + 1), -0.5 + (r() - 0.5) * 0.05, -Math.PI / 2));
  // Single-face roll: a smooth liner with the wave glued to the outside.
  const spiral = (wavy) => {
    const N = 2600, turns = 6.2, w = 3.1, p = [], uv = [], idx = [];
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * turns * Math.PI * 2, rad = 0.34 + a * 0.0235 + (wavy ? 0.052 + 0.042 * Math.sin((a * (0.34 + a * 0.0118) * Math.PI * 2) / 0.17) : 0);
      for (const z of [0, w]) { p.push(Math.cos(a) * rad, Math.sin(a) * rad, z); uv.push((a * rad) / 2.4, z / 2.4); }
      if (i < N) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    return mesh(geo, wavy ? M.medium : M.paper);
  };
  const roll = new THREE.Group(); roll.add(spiral(false), spiral(true)); at(roll, -2.75, 1.32, -0.6); g.add(roll);
  return at(g, 0, 0, 0, 0, -0.42);
}

export const MODELS = {
  'slotted-carton': [carton, 1.5, 11.6], 'die-cut-mailer': [mailer, 1.95, 14], 'fruit-tray': [tray, 0.95, 12.2],
  'export-box': [heavy, 1.85, 13.8], dividers: [dividers, 1.7, 13.2], 'sheets-and-rolls': [sheets, 0.95, 16.6],
};
export async function still(name, w = 1400, h = 1050) {
  await Promise.all(['500 40px "Host Grotesk Variable"', '600 40px "Host Grotesk Variable"'].map((f) => document.fonts.load(f)));
  const cv = document.createElement('canvas'); const r = renderer(cv, { dpr: 1, preserve: true }); r.setPixelRatio(1); r.setSize(w, h, false);
  const scene = new THREE.Scene(); lights(scene, { size: 4096, span: 6 }); floor(scene, 0.3); studio(r, scene);
  const [make, y, d] = MODELS[name]; scene.add(make());
  const cam = new THREE.PerspectiveCamera(27, w / h, 0.5, 80); cam.position.set(0, y + d * 0.42, d * 0.92); cam.lookAt(0, y, 0);
  r.render(scene, cam); const url = cv.toDataURL('image/png'); r.dispose(); return url;
}
