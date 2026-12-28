// Connects the page scroll to the 3D line. Loaded only when the browser can draw it.
import { createLine } from './line.js';

const END = 7.12;
// Which part of the story each piece of text belongs to: [appears, leaves]
const WINDOWS = [[-1, 0.52], [0.93, 1.93], [2.0, 2.94], [3.0, 3.88], [3.94, 4.98], [5.4, 6.06], [6.24, 99]];
const REST = [0, 1.66, 2.68, 3.72, 4.92, 5.98, 7]; // where each part looks finished

export async function mount(root) {
  const cv = root.querySelector('canvas'), stick = root.querySelector('.stick'), svg = root.querySelector('.dims');
  const texts = [...root.querySelectorAll('[data-part]')], tabs = [...root.querySelectorAll('.steps button')], bar = root.querySelector('.steps i');
  await Promise.all(['500 40px', '600 40px'].map((s) => document.fonts.load(`${s} "Host Grotesk Variable"`))).catch(() => {});
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const line = createLine(cv, { small: innerWidth < 800 });
  let cur = -1, raf = 0, seen = true, lastW = 0, lastH = 0;

  const target = () => {
    const r = root.getBoundingClientRect(), span = r.height - stick.offsetHeight;
    const t = Math.min(1, Math.max(0, -r.top / span)) * END;
    if (!calm.matches) return t;
    let i = 0; WINDOWS.forEach(([a], k) => { if (t >= a) i = k; });
    return REST[i];
  };
  const scrollFor = (t) => root.offsetTop + (root.offsetHeight - stick.offsetHeight) * (t / END);

  function draw(t) {
    line.render(Math.min(t, 7));
    texts.forEach((el, i) => el.classList.toggle('on', t >= WINDOWS[i][0] && t < WINDOWS[i][1]));
    let now = 0; REST.forEach((_, i) => { if (t >= WINDOWS[i][0]) now = i; });
    tabs.forEach((b, i) => (i + 1 === now ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')));
    root.classList.toggle('running', t > 0.6);
    bar.style.transform = `scaleX(${Math.min(1, Math.max(0, (t - 0.95) / 6.05))})`;
    svg.innerHTML = line.dims(t).map(({ a, b, label, k }) => {
      const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = (-dy / l) * 6, ny = (dx / l) * 6;
      const w = label.length * 8.6 + 14, mx = Math.max(w / 2 + 4, Math.min(lastW - w / 2 - 4, (a[0] + b[0]) / 2)), my = lastH > lastW && Math.abs(dx) < Math.abs(dy) * 0.3 ? Math.min(a[1], b[1]) - 18 : (a[1] + b[1]) / 2; // on phones an upright label sits above its line
      const p = (q) => `M${q[0] - nx} ${q[1] - ny}L${q[0] + nx} ${q[1] + ny}`;
      return `<g opacity="${k}"><path d="M${a}L${b}${p(a)}${p(b)}"/><rect x="${mx - w / 2}" y="${my - 13}" width="${w}" height="26"/><text x="${mx}" y="${my + 5.5}">${label}</text></g>`;
    }).join('');
  }
  function tick() {
    raf = 0; const t = target();
    cur = cur < 0 || calm.matches ? t : cur + (t - cur) * 0.13;
    if (Math.abs(t - cur) < 0.0006) cur = t;
    draw(cur);
    if (cur !== t && seen) ask();
  }
  const ask = () => { if (!raf) raf = requestAnimationFrame(tick); };

  const textRight = () => {
    const r = document.createRange();
    return Math.max(...[...texts[0].children].flatMap((el) => { r.selectNodeContents(el); return [...r.getClientRects()].map((b) => b.right); })) - stick.getBoundingClientRect().left;
  };
  const size = () => {
    const w = stick.clientWidth, h = stick.clientHeight; if (w === lastW && h === lastH) return;
    lastW = w; lastH = h; svg.setAttribute('viewBox', `0 0 ${w} ${h}`); line.resize(w, h, textRight()); cur = -1; ask();
  };
  line.compile(); size(); tick();
  root.classList.add('ready');
  new ResizeObserver(size).observe(stick);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) ask(); }).observe(root);
  addEventListener('scroll', () => seen && ask(), { passive: true });
  calm.addEventListener('change', ask);
  tabs.forEach((b, i) => b.addEventListener('click', () => scrollTo({ top: scrollFor(REST[i + 1]), behavior: calm.matches ? 'auto' : 'smooth' })));
  cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); root.classList.remove('ready'); });
  cv.addEventListener('webglcontextrestored', () => { root.classList.add('ready'); cur = -1; ask(); });
}
