// The request list, used by the real admin page and by the public sample page.
import { STATUS, num, waNumber } from './enquiry.js';

const h = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter((k) => k !== null && k !== undefined && k !== '')); return e; };
const when = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

export function requestList(root, { rows, save }) {
  let show = 'all', find = '';
  const tabs = root.querySelector('.tabs'), list = root.querySelector('.rows'), search = root.querySelector('[type=search]'), say = root.querySelector('.say');
  const hit = (r) => (show === 'all' || r.status === show) && (!find || [r.name, r.company, r.phone, r.city, r.product].join(' ').toLowerCase().includes(find));
  function draw() {
    tabs.replaceChildren(...[['all', 'All'], ...Object.entries(STATUS)].map(([k, n]) => {
      const b = h('button', { type: 'button', onclick: () => { show = k; draw(); tabs.querySelector('[aria-pressed=true]').focus(); } }, `${n} `, h('span', {}, String(k === 'all' ? rows.length : rows.filter((r) => r.status === k).length)));
      b.setAttribute('aria-pressed', String(show === k)); return b;
    }));
    const vis = rows.filter(hit);
    list.replaceChildren(...vis.map(card));
    if (!vis.length) list.append(h('li', { className: 'none' }, rows.length ? 'Nothing matches. Try another tab or clear the search.' : 'No requests yet. New ones from the quote page will show up here.'));
  }
  function card(r) {
    const sel = h('select', {}, ...Object.entries(STATUS).map(([k, n]) => h('option', { value: k, selected: k === r.status }, n)));
    sel.setAttribute('aria-label', `Status of the request from ${r.name}`);
    sel.onchange = async () => {
      const old = r.status; r.status = sel.value; sel.disabled = true;
      const ok = await save(r.id, r.status).catch(() => false);
      if (!ok) r.status = old;
      say.textContent = ok ? `${r.name}: ${STATUS[r.status]}` : 'That change was not saved. Please try again.'; draw();
    };
    const hello = `Hello ${r.name}, this is about your request for ${num(r.quantity)} cartons, ${r.length_mm} × ${r.width_mm} × ${r.height_mm} mm.`;
    const reply = h('a', { className: 'link', href: `https://wa.me/${waNumber(r.phone)}?text=${encodeURIComponent(hello)}`, target: '_blank', rel: 'noopener' }, 'Reply on WhatsApp');
    if (r.sample) { reply.removeAttribute('href'); reply.removeAttribute('target'); reply.title = 'Turned off on the sample page'; reply.classList.add('off'); }
    return h('li', { className: `req ${r.status}` },
      h('div', {}, h('h2', {}, r.company || r.name), h('p', {}, [r.company && r.name, r.city].filter(Boolean).join(', ')), h('p', {}, r.phone)),
      h('div', {}, h('p', { className: 'big' }, `${num(r.quantity)} × ${r.product}`), h('p', {}, `${r.length_mm} × ${r.width_mm} × ${r.height_mm} mm, ${r.ply} ply, ${r.colours ? `${r.colours} colour${r.colours > 1 ? 's' : ''}` : 'plain'}`), r.notes ? h('p', { className: 'notes' }, r.notes) : null),
      h('div', { className: 'act' }, h('time', { dateTime: r.created_at }, when.format(new Date(r.created_at))), sel, reply));
  }
  search.oninput = () => { find = search.value.trim().toLowerCase(); draw(); };
  draw();
}
