// The production line: one sheet of paper goes from roll to loaded pallet.
// t runs 0 to 7: 0 carton, 1 roll, 2 board, 3 print, 4 cut, 5 fold, 6 pallet.
import { THREE, T, materials, makeBlank, makeCarton, tapeStrip, board, decal, lights, floor, renderer, studio, draftGrid, INK } from './kit.js';

const clamp = (v) => Math.min(1, Math.max(0, v));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ease = (x) => x * x * (3 - 2 * x);
const e = (t, a, b) => ease(seg(t, a, b));
const lerp = THREE.MathUtils.lerp;

const HERO_X = 46;
const SHEET = { w: 14.95, h: 6.6 };
const OFF = 2.175; // moves the flat blank so it sits in the middle

// Camera stops: [t, position, target]. Tall screens get their own, closer to end-on.
const WIDE = [
  // t, position, target, picture moved right, picture moved down
  [0, [HERO_X + 5.4, 4.5, 11.2], [HERO_X, 1.46, 0], 0.18, 0.01],
  [0.3, [HERO_X + 4.9, 4.3, 11.2], [HERO_X, 1.46, 0], 0.18, 0.01],
  [1.0, [9, 6.4, 20], [6, 1.6, 0], 0.17, 0.02],
  [1.7, [-1, 9, 24.5], [-0.6, 0.6, 0], 0.17, 0.12],
  [2.2, [4.2, 3.0, 12.6], [1.6, 1.2, 2.0], 0.12, 0.1],
  [2.68, [2.6, 1.35, 7.9], [1.2, 0.4, 3.0], 0.12, 0.08],
  [3.02, [3.5, 11.5, 22], [0, 0.4, 0], 0.03, 0.13],
  [3.8, [-3, 13.5, 21], [0, 0.2, 0], 0.03, 0.13],
  [4.3, [0.5, 16, 20], [0, 0.4, 0], 0.03, 0.13],
  [4.95, [0, 20, 15.5], [0, 0.4, 0], 0.03, 0.13],
  [5.32, [3.4, 8.6, 25], [0, 2.7, 0], 0.15, 0.1],
  [5.95, [6, 6.0, 12.4], [0, 1.75, 0], 0.18, 0.01],
  [6.32, [9, 10, 30], [0, 3.4, 0], 0.17, 0.02],
  [7, [19.5, 13, 35.7], [0, 4.8, 0], 0.2, 0.02],
];
const TALL = [
  [0, [HERO_X + 9.4, 7.3, 19.6], [HERO_X, 1.5, 0], 0.02, -0.1],
  [0.3, [HERO_X + 8.9, 7.1, 19.6], [HERO_X, 1.5, 0], 0.02, -0.1],
  [1.0, [17, 10, 23], [5.2, 1.6, 0], 0, -0.13],
  [1.7, [22, 17, 32], [-3.6, 0.6, 0], 0, -0.13],
  [2.2, [6.6, 4.2, 15], [2.4, 1.2, 2.0], 0, -0.13],
  [2.68, [4.2, 2.0, 9], [2.0, 0.4, 3.0], 0, -0.13],
  [3.02, [22, 20, 24], [0, 0, 0], 0, -0.13],
  [3.8, [24, 29, 29], [0, 0, 0], 0, -0.13],
  [4.3, [23, 36, 31], [0, 0, 0], 0, -0.13],
  [4.95, [22, 42, 28], [0, 0, 0], 0, -0.13],
  [5.32, [12, 11, 27], [0, 2.8, 0], 0, -0.13],
  [5.95, [8.6, 7.2, 17.6], [0, 1.7, 0], 0, -0.12],
  [6.32, [16, 14, 42], [0, 3.8, 0], 0, -0.13],
  [7, [31, 18, 56], [0, 4.8, 0], 0, -0.13],
];

function ringTexture() {
  const c = document.createElement('canvas'); c.width = 8; c.height = 1024;
  const g = c.getContext('2d'); g.fillStyle = '#b8946a'; g.fillRect(0, 0, 8, 1024);
  for (let i = 0; i < 1024; i += 5) { g.fillStyle = `rgba(90,58,26,${0.16 + ((i * 37) % 11) / 22})`; g.fillRect(0, i, 8, 2); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; return t;
}
function dieTexture() {
  // The cutting plan drawn on the die: solid lines cut, dashed lines fold.
  const c = document.createElement('canvas'); c.width = 2048; c.height = 904;
  const g = c.getContext('2d'), k = 2048 / SHEET.w; g.fillStyle = '#d9c8a8'; g.fillRect(0, 0, 2048, 904);
  for (let i = 0; i < 240; i++) { g.fillStyle = `rgba(120,90,50,${0.03 + ((i * 13) % 7) / 130})`; g.fillRect(0, (i * 97) % 904, 2048, 1 + (i % 3)); }
  const X = (x) => (x + OFF + SHEET.w / 2) * k, Y = (y) => (SHEET.h / 2 - y) * k;
  g.strokeStyle = INK; g.lineWidth = 7; g.lineCap = 'butt';
  const line = (x1, y1, x2, y2, dash) => { g.setLineDash(dash ? [26, 16] : []); g.beginPath(); g.moveTo(X(x1), Y(y1)); g.lineTo(X(x2), Y(y2)); g.stroke(); };
  line(-9, 3, 5, 3); line(-9, -3, 5, -3); line(5, 3, 5, -3); line(-9, 3, -9, 1.3); line(-9, -3, -9, -1.3);
  line(-9, 1.3, -9.35, 1.3); line(-9.35, 1.3, -9.35, -1.3); line(-9.35, -1.3, -9, -1.3);
  for (const x of [-5, -2, 2]) { line(x, 3, x, 1.5); line(x, -3, x, -1.5); line(x, 1.5, x, -1.5, true); }
  line(-9, 1.5, 5, 1.5, true); line(-9, -1.5, 5, -1.5, true); line(-9, 1.3, -9, -1.3, true);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

export function createLine(cv, { small = false } = {}) {
  const M = materials();
  const r = renderer(cv, { dpr: small ? 1.75 : 2 });
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(26, 1, 0.5, 160);
  const { aim } = lights(scene, { size: small ? 1024 : 2048, span: 17 });
  floor(scene, 0.3); studio(r, scene); const grid = draftGrid(scene);

  /* 0: the finished carton */
  const hero = makeCarton(); hero.position.x = HERO_X; hero.rotation.y = -0.32; scene.add(hero);

  /* 1: the roll. It rolls left and leaves the paper on the floor. */
  const roll = new THREE.Group(); scene.add(roll);
  const R = 2.5;
  const side = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 6.6, 96, 1, true), M.outer.clone());
  side.material.map = M.outer.map.clone(); side.material.map.repeat.set(6, 2.6); side.material.map.needsUpdate = true;
  const ringMat = new THREE.MeshStandardMaterial({ map: ringTexture(), roughness: 0.95 });
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 6.6, 40, 1, true), M.core);
  roll.add(side, core);
  for (const s of [1, -1]) {
    const cap = new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(0.42, 0), new THREE.Vector2(R, 0)], 96), ringMat);
    if (s > 0) cap.rotation.x = Math.PI; cap.position.y = s * 3.3; ringMat.side = THREE.DoubleSide; cap.castShadow = cap.receiveShadow = true; roll.add(cap);
    const tube = new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.055, 10, 48), M.core); tube.rotation.x = Math.PI / 2; tube.position.y = s * 3.31; roll.add(tube);
  }
  side.castShadow = side.receiveShadow = true;
  const rollRig = new THREE.Group(); rollRig.rotation.x = Math.PI / 2; roll.removeFromParent(); rollRig.add(roll); scene.add(rollRig);

  const web = new THREE.Mesh(new THREE.BoxGeometry(1, 0.03, SHEET.h), M.paper); web.receiveShadow = true; web.castShadow = true; scene.add(web);

  /* 2: two flat liners with a wave glued between them */
  const lay = new THREE.Group(); scene.add(lay);
  const N = small ? 480 : 900, WAVES = 24;
  const medGeo = new THREE.PlaneGeometry(SHEET.w, SHEET.h, N, 1); medGeo.rotateX(-Math.PI / 2);
  const med = new THREE.Mesh(medGeo, M.medium); med.castShadow = med.receiveShadow = true;
  const topL = new THREE.Mesh(new THREE.BoxGeometry(SHEET.w, 0.03, SHEET.h), M.paper); topL.castShadow = topL.receiveShadow = true;
  lay.add(med, topL);
  let lastAmp = -1;
  function wave(amp) {
    if (Math.abs(amp - lastAmp) < 1e-4) return; lastAmp = amp;
    const p = medGeo.attributes.position, n = medGeo.attributes.normal, k = (Math.PI * 2 * WAVES) / SHEET.w;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), d = Math.cos(k * x) * k * amp, l = Math.hypot(d, 1);
      p.setY(i, Math.sin(k * x) * amp); n.setXYZ(i, -d / l, 1 / l, 0);
    }
    p.needsUpdate = n.needsUpdate = true;
  }

  /* 3 to 5: the blank itself, with its own print so the roller can reveal it */
  const clip = new THREE.Plane(new THREE.Vector3(1, 0, 0), 0);
  const pm = { long: M.printLong.clone(), short: M.printShort.clone() };
  pm.long.clippingPlanes = pm.short.clippingPlanes = [clip];
  const blank = makeBlank({ printMats: pm });
  const tape = tapeStrip(); const box = new THREE.Group(); scene.add(box);
  const tip = new THREE.Group(); tip.add(blank); box.add(tip, tape);

  const scrap = new THREE.Group(); scene.add(scrap);
  const bit = (x1, x2, y1, y2) => { const b = board(x2 - x1, y2 - y1); b.rotation.x = -Math.PI / 2; b.position.set((x1 + x2) / 2 + OFF, T, -(y1 + y2) / 2); scrap.add(b); };
  bit(-9.65, 5.3, 3, 3.3); bit(-9.65, 5.3, -3.3, -3); bit(5, 5.3, -3, 3); bit(-9.65, -9.35, -3, 3);
  bit(-9.35, -9, 1.3, 3); bit(-9.35, -9, -3, -1.3);
  for (const s of [1.5, -3]) { bit(-9, -8.95, s, s + 1.5); bit(4.95, 5, s, s + 1.5); }
  for (const x of [-5, -2, 2]) { bit(x - 0.05, x + 0.05, 1.5, 3); bit(x - 0.05, x + 0.05, -3, -1.5); }

  const press = new THREE.Group(); scene.add(press);
  const cyl = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 6.9, 72), M.ink); cyl.rotation.x = Math.PI / 2; cyl.position.y = 1.15;
  const ani = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 6.9, 48), M.steel); ani.rotation.x = Math.PI / 2; ani.position.set(0.7, 2.68, 0);
  for (const c of [cyl, ani]) { c.castShadow = c.receiveShadow = true; press.add(c); }
  for (const s of [1, -1]) for (const [x, y, len, rad] of [[0, 1.15, 0.9, 0.26], [0.7, 2.68, 0.9, 0.18]]) {
    const ax = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, len, 24), M.steel); ax.rotation.x = Math.PI / 2; ax.position.set(x, y, s * 3.8); ax.castShadow = true; press.add(ax);
  }

  const die = new THREE.Mesh(new THREE.BoxGeometry(SHEET.w, 0.35, SHEET.h),
    [M.ply, M.ply, new THREE.MeshStandardMaterial({ map: dieTexture(), roughness: 0.8 }), M.ply, M.ply, M.ply]);
  die.castShadow = die.receiveShadow = true; scene.add(die);

  /* 6: pallet and the rest of the load */
  const pallet = new THREE.Group(); scene.add(pallet);
  const plank = (w, h, d, x, y, z) => { const p = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M.wood); p.position.set(x, y, z); p.castShadow = p.receiveShadow = true; pallet.add(p); };
  for (let i = 0; i < 7; i++) plank(12.2, 0.22, 1.1, 0, 1.33, -4.35 + i * 1.45);
  for (const x of [-5.5, 0, 5.5]) { plank(1.1, 0.22, 9.8, x, 1.11, 0); for (const z of [-4.2, 0, 4.2]) plank(1.1, 0.78, 1.1, x, 0.61, z); plank(1.1, 0.22, 9.8, x, 0.11, 0); }
  const PAL = 1.44, load = [];
  const proto = makeCarton();
  for (let y = 0; y < 3; y++) for (let z = 1; z >= -1; z--) for (let x = -1; x <= 1; x++) {
    if (y === 0 && z === 1 && x === 0) continue; // this place belongs to the carton we followed
    const c = proto.clone(); const j = ((x * 7 + y * 5 + z * 3) % 4) * 0.012;
    c.position.set(x * 4.06, 0, z * 3.06); c.rotation.y = j; c.userData.y = PAL + y * 3.02; c.userData.d = y * 0.24 + (1 - z) * 0.05 + (x + 1) * 0.035;
    scene.add(c); load.push(c);
  }
  const straps = new THREE.Group(); scene.add(straps);
  for (const x of [-2.03, 2.03]) {
    const w = 0.26, top = PAL + 9.08, dep = 9.24;
    const a = new THREE.Mesh(new THREE.BoxGeometry(w, 0.03, dep), M.strap); a.position.set(x, top + 0.02, 0); straps.add(a);
    for (const s of [1, -1]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, 9.1, 0.03), M.strap); b.position.set(x, PAL + 4.55, (s * dep) / 2); straps.add(b); }
  }

  /* camera */
  const P = new THREE.Vector3(), Q = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3();
  let W = 1, H = 1, tall = false, narrow = 1, shiftX = 0, shiftY = 0, fit = null;
  function camera(t) {
    const K = tall ? TALL : WIDE; let i = 0;
    while (i < K.length - 2 && t > K[i + 1][0]) i++;
    const k = ease(seg(t, K[i][0], K[i + 1][0]));
    P.lerpVectors(A.fromArray(K[i][1]), B.fromArray(K[i + 1][1]), k);
    Q.lerpVectors(A.fromArray(K[i][2]), B.fromArray(K[i + 1][2]), k);
    cam.position.copy(P); cam.lookAt(Q);
    shiftX = -lerp(K[i][3], K[i + 1][3], k) * narrow; shiftY = -lerp(K[i][4], K[i + 1][4], k);
    // The opening picture is fitted beside the headline, then eases into the normal framing.
    const f = fit ? 1 - e(t, 0.3, 1) : 0;
    cam.zoom = fit ? lerp(1, fit.zoom, f) : 1; if (fit) shiftX = lerp(shiftX, fit.shift, f);
    grid.at.value.set(Q.x, Q.z); grid.far.value = P.distanceTo(Q) * 0.95;
    return Q.x;
  }

  function pose(t) {
    // carton
    hero.visible = t < 1.1;
    hero.rotation.y = -0.32 + t * 0.5;

    // roll and web
    const u = e(t, 0.95, 1.8), out = e(t, 1.78, 2.15);
    const right = SHEET.w / 2, x = lerp(right - 0.5, -right, u) - out * 30, rad = lerp(1, 0.74, u);
    rollRig.visible = t > 0.3 && t < 2.15;
    rollRig.position.set(x, R * rad, 0); roll.scale.set(rad, 1, rad);
    roll.rotation.y = -(lerp(right, -right, u) - out * 30) / (R * 0.86);
    const len = Math.max(0.01, right - Math.max(x, -right));
    web.visible = t > 0.3 && t < 3.0; web.scale.x = len; web.position.set(right - len / 2, 0.015, 0);

    // board
    const inn = e(t, 1.95, 2.3), join = e(t, 2.5, 2.68), flat = e(t, 2.78, 3.0);
    lay.visible = t > 1.95 && t < 3.0;
    const amp = lerp(0, 0.19, e(t, 2.25, 2.5)) * lerp(1, 0.14, flat);
    wave(amp);
    med.position.set((1 - inn) * 26, lerp(1.25, 0.03 + amp, join), 0);
    topL.position.set((1 - e(t, 2.05, 2.4)) * 34, lerp(2.5, 0.045 + amp * 2, join), 0);

    // blank
    const made = t >= 3.0; box.visible = made; scrap.visible = made && t < 5.05;
    press.visible = t > 2.9 && t < 4.1;
    const px = lerp(20, -9.2, seg(t, 3.0, 3.8)) - e(t, 3.8, 4.1) * 20;
    press.position.x = px; press.position.y = T; cyl.rotation.y = -px / 1.15; ani.rotation.y = px / 0.55;
    clip.constant = t < 3.85 ? -px : 1e4;

    die.visible = t > 3.85 && t < 4.85; die.castShadow = t < 4.5;
    const down = e(t, 3.92, 4.22), up = e(t, 4.36, 4.75);
    die.position.set(0, lerp(16, T + 0.18, down) + up * 24, 0); die.rotation.z = up * 0.08;

    const cut = t > 4.25; blank.userData.creases.forEach((c) => (c.visible = cut));
    const lift = e(t, 4.55, 4.85), away = e(t, 4.72, 5.05);
    scrap.position.x = -away * 34;

    const stand = e(t, 5.0, 5.35), walls = e(t, 5.18, 5.55);
    blank.userData.fold(walls, e(t, 5.55, 5.63), e(t, 5.62, 5.71), e(t, 5.74, 5.82), e(t, 5.81, 5.92));
    tip.rotation.x = lerp(-Math.PI / 2, 0, stand);
    const settle = e(t, 5.62, 5.76), y0 = lerp(T + lift * 1.1, 3.35, stand);
    tip.position.set(lerp(OFF, 0, stand), lerp(y0, 1.5, settle), lerp(0, 1.5, walls));
    const tp = e(t, 5.9, 6.02); tape.visible = tp > 0; tape.scale.set(1, 1, 1); tape.children.forEach((c, i) => (c.visible = i === 0 || tp > 0.98)); tape.children[0].scale.x = Math.max(0.001, tp);

    // pallet
    const pin = e(t, 6.1, 6.32), hop = e(t, 6.02, 6.16), sit = e(t, 6.3, 6.4);
    pallet.visible = t > 6.05; pallet.position.x = (1 - pin) * 44;
    box.position.set(0, hop * 2.6 - sit * (2.6 - PAL), sit * 0 + e(t, 6.1, 6.32) * 3.06);
    load.forEach((c) => { const k = seg(t, 6.36 + c.userData.d * 0.55, 6.58 + c.userData.d * 0.55); c.visible = k > 0; c.position.y = lerp(c.userData.y + 15, c.userData.y, 1 - (1 - k) ** 3); });
    straps.visible = t > 6.88;
  }

  let now = 0;
  function render(t) {
    now = t; pose(t); aim(camera(t));
    cam.aspect = W / H;
    cam.setViewOffset(W, H, shiftX * W, shiftY * H, W, H);
    r.render(scene, cam);
  }
  function resize(w, h, textRight = 0) {
    W = w; H = h; tall = w / h < 0.95;
    narrow = w / h < 1.3 ? 0.6 : 1;
    // Keep the width of the scene in view when the window is not very wide.
    cam.fov = tall ? 30 : Math.min(38, 26 * Math.max(1, 1.62 / (w / h)));
    r.setSize(w, h, false); fit = null;
    if (!tall && textRight) fit = fitHero(textRight);
    render(now);
  }
  const v = new THREE.Vector3();
  const project = (x, y, z) => { v.set(x, y, z).project(cam); return [((v.x + 1) / 2) * W, ((1 - v.y) / 2) * H]; };
  // On side-by-side screens, shrink and move the carton until it and its measurements clear the headline.
  function fitHero(textRight) {
    pose(0); camera(0); cam.aspect = W / H; cam.clearViewOffset(); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); hero.updateMatrixWorld();
    const xs = dims(0).flatMap((d) => [d.a[0], d.b[0]]), a = Math.min(...xs) - W / 2, b = Math.max(...xs) - W / 2;
    const gap = Math.max(16, W * 0.018), from = textRight + gap + 40, to = W - gap; // 40: half the upright label
    const zoom = Math.min(1, Math.max(0.4, (to - from) / (b - a)));
    const usual = -shiftX * W, move = Math.min(Math.max(usual, from - W / 2 - a * zoom), to - W / 2 - b * zoom);
    return { zoom, shift: -move / W };
  }
  // Measurements drawn over the picture: two ends, a label and how visible it is.
  function dims(t) {
    const out = [], h = (p) => hero.localToWorld(new THREE.Vector3(...p)).toArray();
    const k0 = 1 - seg(t, 0.12, 0.3);
    if (k0 > 0) out.push([h([-2, 0, 2]), h([2, 0, 2]), '400 mm', k0], [h([2.5, 0, 1.5]), h([2.5, 0, -1.5]), '300 mm', k0], [h([-2.4, 0, 1.5]), h([-2.4, 3, 1.5]), '300 mm', k0]);
    const k1 = seg(t, 4.8, 4.9) * (1 - seg(t, 5.0, 5.06));
    if (k1 > 0) { const y = T + 1.1, x1 = OFF - 9.35, x2 = OFF + 5; out.push([[x1, y, 3.6], [x2, y, 3.6], '1,435 mm', k1], [[x2 + 0.5, y, 3], [x2 + 0.5, y, -3], '600 mm', k1]); }
    return out.map(([a, b, label, k]) => ({ a: project(...a), b: project(...b), label, k }));
  }
  return { render, resize, project, dims, hero, HERO_X, OFF, compile: () => r.compile(scene, cam), dispose: () => r.dispose() };
}
