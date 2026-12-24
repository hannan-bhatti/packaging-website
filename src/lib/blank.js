// The flat cutting plan of a regular slotted carton, worked out from its size in mm.
export const TAB = 35;
export function blankOf(L, W, H) {
  const f = W / 2;
  return { w: TAB + 2 * (L + W), h: H + W, f, xs: [0, TAB, TAB + L, TAB + L + W, TAB + 2 * L + W, TAB + 2 * (L + W)] };
}
const GSM = { 3: 430, 5: 750, 7: 1100 }; // typical board weights in grams per square metre
export function boardUse(L, W, H, ply) {
  const b = blankOf(L, W, H), m2 = (b.w * b.h) / 1e6;
  return { m2, kg: (m2 * GSM[ply]) / 1000 };
}
// Returns the inside of an <svg>. Solid lines cut, dashed lines fold.
export function planSvg(L, W, H) {
  const b = blankOf(L, W, H), [x0, x1, x2, x3, x4, x5] = b.xs, top = b.f, bot = b.f + H, s = Math.max(4, b.w / 260), tb = Math.min(30, H * 0.12);
  const cut = `M${x1} 0H${x5}V${b.h}H${x1}V${bot - tb}L${x0} ${bot - tb * 2}V${top + tb * 2}L${x1} ${top + tb}Z` + [x2, x3, x4].map((x) => `M${x} 0V${top}M${x} ${bot}V${b.h}`).join('');
  const fold = `M${x1} ${top}H${x5}M${x1} ${bot}H${x5}M${x1} ${top + tb}V${bot - tb}` + [x2, x3, x4].map((x) => `M${x} ${top}V${bot}`).join('');
  const pad = b.w * 0.075, fs = b.w * 0.027, tick = fs * 0.45, y = b.h + pad * 0.5, xr = b.w + pad * 0.5;
  const label = (x, yy, t, rot = '') => `<text x="${x}" y="${yy}" ${rot} font-size="${fs}" text-anchor="middle">${t}</text>`;
  const n = (v) => Math.round(v).toLocaleString('en');
  return {
    viewBox: `${-pad * 0.3} ${-pad * 0.3} ${b.w + pad * 1.6} ${b.h + pad * 1.6}`,
    body: `<path class="sheet" d="${cut}"/><path class="cut" d="${cut}"/><path class="fold" d="${fold}" stroke-dasharray="${s * 2.4} ${s * 1.6}"/>`
      + label((x1 + x2) / 2, top + H / 2 + fs * 0.35, n(L)) + label((x2 + x3) / 2, top + H / 2 + fs * 0.35, n(W)) + label((x3 + x4) / 2, top + H / 2 + fs * 0.35, n(L)) + label((x4 + x5) / 2, top + H / 2 + fs * 0.35, n(W))
      + `<path class="dim" d="M0 ${y}H${b.w}M0 ${y - tick}V${y + tick}M${b.w} ${y - tick}V${y + tick}M${xr} 0V${b.h}M${xr - tick} 0H${xr + tick}M${xr - tick} ${b.h}H${xr + tick}"/>`
      + label(b.w / 2, y + fs * 1.25, `${n(b.w)} mm`) + label(xr + fs * 0.75, b.h / 2, `${n(b.h)} mm`, `transform="rotate(90 ${xr + fs * 0.75} ${b.h / 2})"`),
  };
}
