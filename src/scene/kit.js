// Shared parts for every 3D carton on the site. 1 unit = 100 mm.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export const T = 0.07; // board thickness (7 mm, 5 ply)
export const INK = '#1c5a43';
export const KRAFT = '#b8946a';

function canvas(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  return c;
}
function texture(c, { srgb = true, repeat = false } = {}) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}
// Small seeded random, so the paper looks the same on every visit.
export function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

function paper(base, seed) {
  return canvas(512, 512, (g, w, h) => {
    const r = rng(seed);
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 5200; i++) {
      const dark = r() > 0.5;
      g.strokeStyle = dark ? `rgba(92,58,24,${0.05 + r() * 0.13})` : `rgba(255,240,215,${0.05 + r() * 0.13})`;
      g.lineWidth = 0.5 + r() * 0.8;
      const x = r() * w, y = r() * h, a = r() * Math.PI, l = 3 + r() * 13;
      g.beginPath(); g.moveTo(x, y);
      g.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + r() * 3, y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l);
      g.stroke();
    }
  });
}
function flutes() {
  return canvas(128, 64, (g, w, h) => {
    g.fillStyle = '#6d4d2b'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#d9b688'; g.lineWidth = 9;
    g.beginPath();
    for (let x = -8; x <= w + 8; x += 2) {
      const y = h / 2 + Math.sin((x / w) * Math.PI * 2) * (h / 2 - 10);
      x < 0 ? g.moveTo(x, y) : g.lineTo(x, y);
    }
    g.stroke();
    g.fillStyle = '#d9b688'; g.fillRect(0, 0, w, 8); g.fillRect(0, h - 8, w, 8);
  });
}

const font = (px, wt = 500) => `${wt} ${px}px "Host Grotesk Variable", "Host Grotesk", Arial, sans-serif`;

export function mark(g, x, y, s, color = INK) {
  // Foldline mark: a flat sheet with one corner folded over.
  g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = color;
  g.beginPath(); g.moveTo(0, 0); g.lineTo(62, 0); g.lineTo(62, 38); g.lineTo(100, 38); g.lineTo(100, 100); g.lineTo(0, 100); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(68, 0); g.lineTo(100, 32); g.lineTo(68, 32); g.closePath(); g.fill();
  g.restore();
}
function handling(g, x, y, s) {
  // Three standard shipping marks: this way up, fragile, keep dry.
  g.save(); g.translate(x, y); g.scale(s, s);
  g.strokeStyle = g.fillStyle = INK; g.lineWidth = 6; g.lineJoin = 'round';
  for (let i = 0; i < 3; i++) g.strokeRect(i * 112, 0, 96, 96);
  for (const ax of [28, 68]) {
    g.beginPath(); g.moveTo(ax, 16); g.lineTo(ax + 15, 38); g.lineTo(ax - 15, 38); g.closePath(); g.fill();
    g.fillRect(ax - 5, 36, 10, 34);
  }
  g.fillRect(14, 76, 68, 7);
  g.save(); g.translate(112, 0);
  g.beginPath(); g.moveTo(26, 14); g.lineTo(70, 14); g.quadraticCurveTo(72, 50, 52, 54); g.lineTo(52, 76); g.lineTo(66, 82); g.lineTo(30, 82); g.lineTo(44, 76); g.lineTo(44, 54); g.quadraticCurveTo(24, 50, 26, 14); g.fill();
  g.restore();
  g.save(); g.translate(224, 0);
  g.beginPath(); g.arc(48, 52, 32, Math.PI, 0); g.closePath(); g.fill();
  g.lineWidth = 5; g.beginPath(); g.moveTo(48, 50); g.lineTo(48, 76); g.arc(56, 76, 8, Math.PI, 0, true); g.stroke();
  for (const dx of [26, 48, 70]) g.fillRect(dx - 2, 8, 5, 9);
  g.restore();
  g.restore();
}

// Printed artwork. Transparent, so the board shows through like real one-colour print.
function artLong(l1 = '400 × 300 × 300 mm', l2 = '5 ply') {
  return canvas(1600, 1200, (g, w, h) => {
    mark(g, 110, 110, 2.1);
    g.fillStyle = INK; g.font = font(330, 600); g.textBaseline = 'alphabetic';
    g.fillText('foldline', 92, 770);
    g.fillRect(110, 860, w - 220, 8);
    g.font = font(64, 500); g.fillText(l1, 110, 965);
    g.fillText(l2, 110, 1050);
    handling(g, 990, 912, 1.5);
  });
}
function artShort() {
  return canvas(1200, 1200, (g, w, h) => {
    mark(g, 110, 110, 2.1);
    g.fillStyle = INK; g.font = font(150, 600);
    g.fillText('This side up', 104, 640);
    g.fillRect(110, 860, w - 220, 8);
    handling(g, 110, 912, 1.5);
  });
}

const inkMat = (map) => new THREE.MeshStandardMaterial({ map, transparent: true, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
export const artMats = (l1, l2) => ({ long: inkMat(texture(artLong(l1, l2))), short: inkMat(texture(artShort())) });
export const customArt = (w, h, draw) => inkMat(texture(canvas(w, h, draw)));
let cached;
export function materials() {
  if (cached) return cached;
  const outer = texture(paper(KRAFT, 7), { repeat: true });
  const inner = texture(paper('#a9865b', 21), { repeat: true });
  const edge = texture(flutes(), { repeat: true });
  const std = (o) => new THREE.MeshStandardMaterial({ roughness: 0.94, metalness: 0, ...o });
  const long = texture(artLong()), short = texture(artShort());
  cached = {
    outer: std({ map: outer }), inner: std({ map: inner }), edge: std({ map: edge }),
    paper: std({ map: outer, side: THREE.DoubleSide }), medium: std({ map: inner, side: THREE.DoubleSide }),
    printLong: inkMat(long), printShort: inkMat(short),
    crease: new THREE.MeshStandardMaterial({ color: '#7d5a33', roughness: 1, transparent: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }),
    tape: std({ color: '#b9854b', roughness: 0.35 }),
    steel: std({ color: '#aab1af', roughness: 0.32, metalness: 0.75 }),
    ink: std({ color: INK, roughness: 0.5 }),
    ply: std({ color: '#d8c6a5' }),
    wood: std({ color: '#b99a6c' }),
    core: std({ color: '#8b6a42', side: THREE.DoubleSide }),
    strap: std({ color: INK, roughness: 0.45 }),
  };
  return cached;
}

// A piece of corrugated board. Front face at z = 0, body goes back to z = -t.
export function board(w, h, { t = T, m = materials(), tile = 2.4, ends = 'cut' } = {}) {
  const geo = new THREE.BoxGeometry(w, h, t);
  geo.translate(0, 0, -t / 2);
  const uv = geo.attributes.uv;
  const scale = [[t, h], [t, h], [w, t], [w, t], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) {
    const k = f * 4 + i;
    if (f > 3) uv.setXY(k, (uv.getX(k) * w) / tile, (uv.getY(k) * h) / tile);
    else if (f > 1) uv.setXY(k, (uv.getX(k) * scale[f][0]) / (t * 1.6), uv.getY(k));
    else uv.setXY(k, 0.02, 0.02); // ends of the flutes run along these edges
  }
  const up = ends === 'cut' || ends === 'top' ? m.edge : m.outer; // a folded edge shows no flutes
  const dn = ends === 'cut' || ends === 'bottom' ? m.edge : m.outer;
  const mesh = new THREE.Mesh(geo, [m.outer, m.outer, up, dn, m.outer, m.inner]);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}
export function decal(w, h, material, z = 0.004) {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
  mesh.position.z = z; mesh.receiveShadow = true;
  return mesh;
}

/* The regular slotted carton (FEFCO 0201), built as its real flat blank.
   Panels run left to right: glue tab, long, short, long (front), short. */
export function makeBlank({ L = 4, W = 3, H = 3, t = T, print = true, printMats, gap = 0.1 } = {}) {
  const m = materials();
  const pm = printMats || { long: m.printLong, short: m.printShort };
  const root = new THREE.Group();
  const creases = [], flaps = { topMinor: [], topMajor: [], botMinor: [], botMajor: [] };
  const f = W / 2;

  function panel(w, major) {
    const g = new THREE.Group();
    g.add(board(w, H, { t, ends: 'fold' }));
    if (print) g.add(decal(w, H, major ? pm.long : pm.short));
    for (const s of [1, -1]) {
      const hinge = new THREE.Group();
      hinge.position.y = (s * H) / 2;
      const flap = board(w - gap, f, { t, ends: s > 0 ? 'top' : 'bottom' }); flap.position.y = (s * f) / 2;
      hinge.add(flap); g.add(hinge);
      hinge.userData = { s, y: (s * H) / 2, minor: !major };
      flaps[(s > 0 ? 'top' : 'bot') + (major ? 'Major' : 'Minor')].push(hinge);
      const c = decal(w, 0.05, m.crease, 0.003); c.position.y = (s * H) / 2 - s * 0.025; g.add(c); creases.push(c);
    }
    return g;
  }
  const front = panel(L, true);
  const hB = new THREE.Group(); hB.position.x = -L / 2;
  const b = panel(W, false); b.position.x = -W / 2; hB.add(b);
  const hA = new THREE.Group(); hA.position.x = -W;
  const a = panel(L, true); a.position.x = -L / 2; hA.add(a); hB.add(hA);
  const hT = new THREE.Group(); hT.position.x = -L;
  const tab = board(0.35, H - 0.4, { t }); tab.position.x = -0.175; hT.add(tab); hA.add(hT);
  const hD = new THREE.Group(); hD.position.x = L / 2;
  const d = panel(W, false); d.position.x = W / 2; hD.add(d);
  for (const h of [hB, hA, hD]) { const c = decal(0.05, H, m.crease, 0.003); c.position.x = h === hD ? 0.025 : -0.025; h.add(c); creases.push(c); }
  root.add(front, hB, hD);

  const q = Math.PI / 2;
  const setFlap = (list, k) => list.forEach((h) => {
    const { s, y, minor } = h.userData;
    h.rotation.x = -s * q * k;
    h.position.y = y - (minor ? s * t * 1.06 * k : 0);
  });
  root.userData = {
    creases,
    // walls, bottomMinor, bottomMajor, topMinor, topMajor: each 0 (flat) to 1 (closed)
    fold(w, bm, bM, tm, tM) {
      hD.rotation.y = q * w; hB.rotation.y = -q * w; hA.rotation.y = -q * w;
      hT.rotation.y = -q * w * 0.99; hT.position.z = -t * w;
      setFlap(flaps.botMinor, bm); setFlap(flaps.botMajor, bM);
      setFlap(flaps.topMinor, tm); setFlap(flaps.topMajor, tM);
    },
  };
  return root;
}

export function tapeStrip({ L = 4, H = 3, w = 0.48, drop = 0.7 } = {}) {
  const m = materials(), g = new THREE.Group();
  const top = new THREE.Mesh(new THREE.BoxGeometry(L + 0.02, 0.012, w), m.tape); top.position.y = H + 0.006;
  g.add(top);
  for (const s of [1, -1]) { const e = new THREE.Mesh(new THREE.BoxGeometry(0.012, drop, w), m.tape); e.position.set(s * (L / 2 + 0.008), H - drop / 2 + 0.01, 0); g.add(e); }
  g.traverse((o) => { if (o.isMesh) o.receiveShadow = true; });
  return g;
}

// Finished carton, standing on y = 0 and centred. Cheap enough to repeat.
export function makeCarton(o = {}) {
  const { L = 4, W = 3, H = 3 } = o;
  const g = new THREE.Group(), b = makeBlank(o);
  b.userData.fold(1, 1, 1, 1, 1);
  b.userData.creases.forEach((c) => (c.visible = false));
  b.position.set(0, H / 2, W / 2);
  g.add(b);
  if (o.tape !== false) g.add(tapeStrip({ L, H }));
  return g;
}

export function lights(scene, { size = 2048, span = 16 } = {}) {
  scene.add(new THREE.HemisphereLight('#ffffff', '#9d9a92', 0.95));
  const key = new THREE.DirectionalLight('#fffaf3', 2.35);
  key.castShadow = true; key.shadow.mapSize.set(size, size); key.shadow.radius = 7; key.shadow.blurSamples = 16;
  Object.assign(key.shadow.camera, { left: -span, right: span, top: span, bottom: -span, near: 1, far: 70 });
  key.shadow.bias = -0.0004; key.shadow.normalBias = 0.03;
  const fill = new THREE.DirectionalLight('#dfeaf0', 0.55);
  scene.add(key, key.target, fill, fill.target);
  const aim = (x, y = 0, z = 0) => {
    key.target.position.set(x, y, z); key.position.set(x - 9, y + 19, z + 11);
    fill.target.position.set(x, y, z); fill.position.set(x + 14, y + 6, z + 8);
  };
  aim(0);
  return { key, aim };
}
export function floor(scene, opacity = 0.26) {
  const f = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.ShadowMaterial({ opacity, color: '#1b2a25' }));
  f.rotation.x = -Math.PI / 2; f.position.y = -0.012; f.receiveShadow = true; scene.add(f);
  return f;
}
// Soft studio reflections, mostly for the steel rollers.
export function studio(r, scene, k = 0.38) {
  const pm = new THREE.PMREMGenerator(r);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = k; pm.dispose();
}
// Fine drafting grid on the floor, one square = 100 mm. Fades out around `at`.
export function draftGrid(scene) {
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { at: { value: new THREE.Vector2() }, far: { value: 17 }, ink: { value: new THREE.Color('#17201d') } },
    vertexShader: 'varying vec3 p; void main(){ vec4 w = modelMatrix * vec4(position,1.); p = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `varying vec3 p; uniform vec2 at; uniform float far; uniform vec3 ink;
      float g(vec2 q){ vec2 f = abs(fract(q - .5) - .5) / fwidth(q); return 1. - min(min(f.x, f.y), 1.); }
      void main(){ float a = max(g(p.xz) * .10, g(p.xz / 5.) * .2) * (1. - smoothstep(far * .35, far, distance(p.xz, at))); gl_FragColor = vec4(ink, a); }`,
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), mat); m.rotation.x = -Math.PI / 2; m.position.y = -0.02; m.renderOrder = -1; scene.add(m);
  return mat.uniforms;
}
export function renderer(cv, { dpr = 2, preserve = false } = {}) {
  const r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: preserve, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(window.devicePixelRatio || 1, dpr));
  r.setClearColor(0, 0);
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 0.95;
  r.localClippingEnabled = true;
  return r;
}
export { THREE };
