{
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const PAL = {y:'#f2d48a', o:'#f0b47a', b:'#a9c6ee', p:'#cbbdf0', g:'#b8dc98', r:'#f0a39a', t:'#9ed8d2', k:'#cfcac0'};
const shade = (hex, f) => { const n = parseInt(hex.slice(1), 16); const c = [n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f)); return '#' + c.map(v => v.toString(16).padStart(2, '0')).join(''); };
const ICON = {
 users:'M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2 20c0-3 3-5 6-5s6 2 6 5M17 11a2.5 2.5 0 1 0 0-5M16 15c3 0 6 1.5 6 5',
 app:'M4 5h16v14H4zM4 9h16M8 13h5M8 16h8',
 db:'M5 6c0-1.7 3-3 7-3s7 1.3 7 3-3 3-7 3-7-1.3-7-3zM5 6v12c0 1.7 3 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3 3 7 3s7-1.3 7-3',
 cloud:'M7 18a4 4 0 0 1-.5-8A6 6 0 0 1 18 9a4.5 4.5 0 0 1-.5 9z',
 test:'M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M7.5 14h9',
 gate:'M4 21V7l8-4 8 4v14M9 21v-6h6v6M8 10h8',
 bot:'M5 9h14v10H5zM12 5v4M9 13v1M15 13v1M9 17h6M2 13v3M22 13v3M12 3.5a1 1 0 1 0 0 .1',
 doc:'M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h7',
 bug:'M8 9a4 4 0 0 1 8 0v6a4 4 0 0 1-8 0zM12 9v10M4 12h4M16 12h4M5 7l3 2M19 7l-3 2M5 18l3-2M19 18l-3-2',
 chart:'M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6',
 lock:'M6 11h12v10H6zM8 11V8a4 4 0 0 1 8 0v3M12 15v2',
 flag:'M5 21V4M5 4h11l-2 4 2 4H5'
};
const mods = C.mods;
const flat = [];
mods.forEach((m, mi) => m.lessons.forEach((l, li) => { l.mod = m; l.mi = mi; l.li = li; l.idx = flat.length; flat.push(l); }));
const nodesOf = l => l._n || (l._n = l.n.split(';').map(s => { const [id, label, icon, col, x, y] = s.split(':'); return {id, label, icon, col, x: +x, y: +y}; }));
const zonesOf = l => l._z || (l._z = l.z ? l.z.split(';').map(s => { const [x, y, w, h, label] = s.split(':'); return {x: +x, y: +y, w: +w, h: +h, label}; }) : []);
const pairs = s => s ? s.split(',').map(p => { const t = p.trim(); const kind = /!$/.test(t) ? 'fail' : /~$/.test(t) ? 'ok' : /\*$/.test(t) ? 'data' : 'req'; const [a, b] = t.replace(/[!~*]$/, '').split('>'); return {a, b, kind}; }) : [];
const kv = (s, sep) => { const o = {}; if (s) s.split(sep).forEach(p => { const i = p.indexOf('='); if (i > 0) o[p.slice(0, i).trim()] = p.slice(i + 1).trim(); }); return o; };

let store = {done: {}, seen: {}, quiz: {}};
try { store = Object.assign(store, JSON.parse(localStorage.getItem('qapath') || '{}')); } catch (e) {}
const save = () => { try { localStorage.setItem('qapath', JSON.stringify(store)); } catch (e) {} };

let cur = flat[0];
// URL routes: #<lesson-id>/<step 1-based> for lessons, #practice | #roadmap | #cheats for other pages.
// User actions run inside nav() and add a history entry; autoplay and restores replace the current one.
let push = false;
const nav = fn => { push = true; try { fn(); } finally { push = false; } };
const pageUrl = () => '#' + (view === 'learn' ? `${cur.id}/${step + 1}` : view);
function sync() {
 const u = pageUrl();
 if (location.hash !== u) history[push ? 'pushState' : 'replaceState'](null, '', u);
 if (view === 'learn') store.lesson = u;
 if (store.last !== u) { store.last = u; save(); }
}
// Point cur/step at a lesson URL without rendering it (used when landing on Practice/Roadmap/Cheats).
function restoreLesson(u) {
 const [id, n] = (u || '').slice(1).split('/'), l = flat.find(x => x.id === id);
 if (l) { cur = l; step = Math.min(Math.max((parseInt(n, 10) || 1) - 1, 0), l.steps.length - 1); }
}
let step = 0, timer = null, view = 'learn', query = '';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

function renderTree() {
 const q = query.toLowerCase();
 const hit = l => !q || [l.t, l.d, l.mod.name, ...l.steps.map(s => s.h + ' ' + s.b)].join(' ').toLowerCase().includes(q);
 let total = 0, done = 0;
 $('mods').innerHTML = mods.map((m, mi) => {
  const ls = m.lessons.filter(hit);
  const dn = m.lessons.filter(l => store.done[l.id]).length;
  total += m.lessons.length; done += dn;
  if (q && !ls.length) return '';
  const open = q || m === cur.mod || store['open' + m.id];
  return `<div class="mod${open ? ' open' : ''}" data-m="${m.id}"><button aria-expanded="${!!open}"><svg class="chev" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M9 5l7 7-7 7"/></svg><span class="folder" style="background:${m.color}"></span><span>${String(mi + 1).padStart(2, '0')}. ${esc(m.name)}</span><span class="n">${dn}/${m.lessons.length}</span></button><div class="les">${ls.map(l => `<button data-l="${l.id}" class="${store.done[l.id] ? 'done' : ''}" aria-current="${l === cur && view === 'learn'}"><span class="dot"></span>${esc(l.t)}</button>`).join('')}</div></div>`;
 }).join('') || '<p style="padding:12px;color:var(--mute)">Không có bài nào khớp.</p>';
 $('count').textContent = flat.length + ' lessons';
 $('pn').textContent = done + ' / ' + total;
 $('pb').style.width = (done / total * 100) + '%';
}

function renderLesson() {
 const l = cur, m = l.mod;
 $('crumb').textContent = `${String(l.mi + 1).padStart(2, '0')}. ${m.name}  /  Lesson ${l.li + 1} of ${m.lessons.length}`;
 $('title').textContent = l.t;
 $('sub').textContent = l.d;
 $('pills').innerHTML = `<span class="pill">◷ ${l.min} min</span><span class="pill g">▮ ${esc(l.lvl)}</span><span class="pill p">☰ ${l.steps.length} steps</span>`;
 document.title = l.t + ' · QA Path';
 const [mine, others] = (l.role || '').split('|');
 const items = s => s.split(';').filter(x => x.trim()).map(x => `<p>${esc(x.trim())}</p>`).join('');
 $('role').innerHTML = (mine ? `<h4>QA làm</h4>${items(mine)}` : '') + (others ? `<h4>Phối hợp với</h4>${items(others)}` : '');
 $('role').parentElement.hidden = !l.role;
 renderStep();
}

function renderStep() {
 const l = cur, s = l.steps[step], N = l.steps.length;
 store.seen[l.id] = Math.max(store.seen[l.id] || 0, step);
 if (step === N - 1 && !store.done[l.id]) { store.done[l.id] = 1; renderTree(); }
 save();
 if (view === 'learn') sync();
 const vals = (s.m || l.mv).split('|');
 const prev = step ? (l.steps[step - 1].m || l.mv).split('|') : vals;
 $('mets').innerHTML = l.m.map((lab, i) => `<div class="met${s.tag === 'PROBLEM' && vals[i] !== prev[i] ? ' bad' : ''}"><small>${esc(lab)}</small><b>${esc(vals[i] || '—')}</b></div>`).join('');
 $('steps').innerHTML = l.steps.map((x, i) => `<button class="st ${i < step ? 'past' : i === step ? 'now' : ''}" data-s="${i}" aria-label="Bước ${i + 1}: ${esc(x.t)}"><i>${i + 1}</i><span>${esc(x.t)}</span></button>`).join('');
 $('tln').textContent = `Step ${step + 1} of ${N}`;
 $('sn').textContent = `STEP ${step + 1} / ${N}`;
 const tg = s.tag || 'STEP';
 $('stag').textContent = tg;
 $('stag').className = 'tag' + (tg === 'PROBLEM' ? ' bad' : tg === 'AI' ? ' ai' : tg === 'CONTEXT' ? ' warn' : '');
 $('stitle').textContent = s.h;
 $('sbody').innerHTML = s.b.split('\n').map(p => `<p>${esc(p)}</p>`).join('');
 $('ktext').textContent = s.k;
 const w = s.w ? s.w.split('|') : [];
 $('chg').innerHTML = w.length ? '<h3>WHAT CHANGED</h3>' + w.map(x => { const c = x[0], cls = c === '-' ? 'm' : c === '+' ? 'p' : 't'; return `<div class="${cls}"><b>${c === '-' ? '−' : c}</b><span>${esc(x.slice(1))}</span></div>`; }).join('') : '';
 const nx = l.steps[step + 1], nl = flat[l.idx + 1];
 $('next').innerHTML = `<span>${esc(nx ? 'Next: ' + nx.t : nl ? 'Next lesson: ' + nl.t : 'Hoàn thành khoá học')}</span><span>→</span>`;
 $('next').disabled = !nx && !nl;
 $('back').disabled = step === 0 && l.idx === 0;
 const k = Math.ceil((store.done[l.id] ? N : step + 1) / N * l.learn.length);
 $('learn').innerHTML = l.learn.map((t, i) => `<label><input type="checkbox" tabindex="-1" ${i < k ? 'checked' : ''} onclick="return false">${esc(t)}</label>`).join('');
 const now = $('steps').querySelector('.now');
 if (now) { const sc = $('steps'); sc.scrollLeft = now.offsetLeft - sc.offsetLeft - (sc.clientWidth - now.offsetWidth) / 2; }
 draw();
}

function draw() {
 const svg = $('svg'), W = svg.clientWidth, H = svg.clientHeight;
 const tp = W < 560 && H > W * .9, T = p => tp ? [p[1], p[0]] : p;
 if (!W || !H || view !== 'learn') return;
 const l = cur, s = l.steps[step], all = nodesOf(l), zs = zonesOf(l);
 const vis = new Set(s.v ? s.v.split(',') : all.map(n => n.id));
 const st = kv(s.s, ','), tags = kv(s.g, ';'), flows = pairs(s.f), edges = pairs(l.e);
 const pts = all.map(n => [n.x, n.y]).concat(zs.flatMap(z => [[z.x, z.y], [z.x + z.w, z.y + z.h], [z.x + z.w, z.y], [z.x, z.y + z.h]])).map(T);
 const ix = tp ? p => p[0] * .95 - p[1] * .12 : p => p[0] * .9 - p[1] * .42, iy = tp ? p => p[0] * .12 + p[1] * .62 : p => p[0] * .24 + p[1] * .56;
 const minX = Math.min(...pts.map(ix)), maxX = Math.max(...pts.map(ix)), minY = Math.min(...pts.map(iy)), maxY = Math.max(...pts.map(iy));
 const szOf = k => Math.max(tp ? 18 : 24, Math.min(46, k * 0.5));
 let k = 110, padX, padT, padB;
 for (let i = 0; i < 3; i++) { const z = szOf(k); padX = z + (tp ? 16 : 30); padT = z * 1.3 + 40; padB = z + 44; k = Math.max(8, Math.min((W - padX * 2) / Math.max(maxX - minX, 1), (H - padT - padB) / Math.max(maxY - minY, 1), 110)); }
 const ox = (W - (maxX - minX) * k) / 2 - minX * k, oy = padT + ((H - padT - padB) - (maxY - minY) * k) / 2 - minY * k;
 const P = (x, y) => { const q = T([x, y]); return [ox + ix(q) * k, oy + iy(q) * k]; };
 const sz = szOf(k), hh = sz * 0.78;
 const byId = {}; all.forEach(n => { const [cx, cy] = P(n.x, n.y); byId[n.id] = {n, cx, cy, my: cy - hh / 2}; });
 let o = '<defs><marker id="ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--ink)"/></marker></defs>';
 zs.forEach(z => {
  const c = [P(z.x, z.y), P(z.x + z.w, z.y), P(z.x + z.w, z.y + z.h), P(z.x, z.y + z.h)];
  o += `<polygon points="${c.map(p => p.join(',')).join(' ')}" fill="color-mix(in srgb,var(--card) 55%,transparent)" stroke="var(--mute)" stroke-width="1.4" stroke-dasharray="6 5"/>`;
  const a = c[3], b = c[2], ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
  o += `<text x="${a[0] + 14}" y="${a[1] - 4}" transform="rotate(${ang} ${a[0] + 14} ${a[1] - 4})" font-size="11" font-weight="700" letter-spacing="2" fill="var(--mute)" style="paint-order:stroke;stroke:var(--card);stroke-width:4px">${esc(z.label)}</text>`;
 });
 const seg = (a, b) => { const A = byId[a], B = byId[b]; if (!A || !B) return null; const dx = B.cx - A.cx, dy = B.my - A.my, d = Math.hypot(dx, dy) || 1, r = sz * 1.15; if (d < r * 2.1) return null; return [A.cx + dx / d * r, A.my + dy / d * r, B.cx - dx / d * r, B.my - dy / d * r]; };
 const drawn = new Set();
 edges.forEach(e => { if (!vis.has(e.a) || !vis.has(e.b)) return; const g = seg(e.a, e.b); if (!g) return; drawn.add(e.a + '>' + e.b); o += `<line x1="${g[0]}" y1="${g[1]}" x2="${g[2]}" y2="${g[3]}" stroke="var(--ink)" stroke-width="1.6" marker-end="url(#ar)"/>`; });
 flows.forEach(f => { if (f.a === f.b || drawn.has(f.a + '>' + f.b) || drawn.has(f.b + '>' + f.a) || !vis.has(f.a) || !vis.has(f.b)) return; const g = seg(f.a, f.b); if (!g) return; drawn.add(f.a + '>' + f.b); o += `<line x1="${g[0]}" y1="${g[1]}" x2="${g[2]}" y2="${g[3]}" stroke="var(--mute)" stroke-width="1.4" stroke-dasharray="4 4" marker-end="url(#ar)"/>`; });
 const order = all.filter(n => vis.has(n.id)).sort((a, b) => (a.x + a.y) - (b.x + b.y));
 const lab = [];
 order.forEach(n => {
  const {cx, cy} = byId[n.id], state = st[n.id] || '', base = state === 'down' ? '#c4c2bd' : state === 'bug' ? PAL.r : PAL[n.col] || PAL.k;
  const top = shade(base, .35), lf = base, rt = shade(base, -.18), Y = cy - hh;
  if (state === 'ai') o += `<ellipse cx="${cx}" cy="${cy + sz * .5}" rx="${sz * 1.6}" ry="${sz * .8}" fill="var(--lavb)" opacity=".28"/>`;
  if (state === 'ok') o += `<ellipse cx="${cx}" cy="${cy + sz * .5}" rx="${sz * 1.5}" ry="${sz * .75}" fill="var(--ok)" opacity=".18"/>`;
  if (state === 'hi' || state === 'warn' || state === 'bug') o += `<ellipse cx="${cx}" cy="${cy + sz * .5}" rx="${sz * 1.55}" ry="${sz * .78}" fill="none" stroke="${state === 'hi' ? 'var(--ink)' : state === 'bug' ? 'var(--red)' : 'var(--warn)'}" stroke-width="1.6" stroke-dasharray="5 4"/>`;
  o += `<polygon points="${cx - sz},${cy} ${cx},${cy + sz / 2} ${cx + sz},${cy} ${cx},${cy + sz}" fill="var(--sh)" opacity=".12"/>`;
  o += `<g stroke="var(--ink)" stroke-width="1.5" stroke-linejoin="round"><polygon points="${cx - sz},${Y} ${cx},${Y + sz / 2} ${cx},${cy + sz / 2} ${cx - sz},${cy}" fill="${lf}"/><polygon points="${cx + sz},${Y} ${cx},${Y + sz / 2} ${cx},${cy + sz / 2} ${cx + sz},${cy}" fill="${rt}"/><polygon points="${cx},${Y - sz / 2} ${cx + sz},${Y} ${cx},${Y + sz / 2} ${cx - sz},${Y}" fill="${top}"/></g>`;
  const is = sz * .62;
  o += `<g transform="translate(${cx - is / 2} ${Y - is / 2 - 1}) scale(${is / 24})" fill="none" stroke="#2a2824" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${ICON[n.icon] || ICON.app}"/></g>`;
  if (state === 'down') o += `<path d="M${cx - sz * .3} ${cy - hh * .1} l${sz * .6} ${sz * .5} M${cx + sz * .3} ${cy - hh * .1} l${-sz * .6} ${sz * .5}" stroke="#c8392b" stroke-width="3" stroke-linecap="round"/>`;
  lab.push({x: cx, y: cy + sz + 16, t: n.label, kind: 'name'});
  const tx = tags[n.id], pre = {down: '▲ DOWN', bug: '✕', ok: '✓', warn: '!', ai: '✦'}[state];
  if (tx || (pre && state !== 'hi')) lab.push({x: cx, y: Y - sz / 2 - 16, t: (pre ? pre + ' ' : '') + (tx || (state === 'ok' ? 'pass' : state === 'bug' ? 'fail' : state === 'warn' ? 'check' : state === 'ai' ? 'AI' : '')), kind: state || 'tag'});
 });
 flows.forEach((f, i) => {
  const col = f.kind === 'fail' ? '#e5574a' : f.kind === 'ok' ? '#9fd17e' : f.kind === 'data' ? '#4a4458' : '#f0b47a';
  if (f.a === f.b && byId[f.a] && vis.has(f.a)) { const A = byId[f.a]; o += `<ellipse cx="${A.cx}" cy="${A.cy + sz * .5}" rx="${sz * 1.3}" ry="${sz * .65}" fill="none" stroke="${col}" stroke-width="3">${reduce ? '' : `<animate attributeName="opacity" values="1;.2;1" dur="1.6s" repeatCount="indefinite"/>`}</ellipse>`; return; }
  if (!vis.has(f.a) || !vis.has(f.b)) return;
  const g = seg(f.a, f.b); if (!g) return;
  const path = `M${g[0]} ${g[1]}L${g[2]} ${g[3]}`, dur = 1.8, beg = (i * .35) % dur;
  for (let j = 0; j < 2; j++) {
   if (reduce) { const t = .35 + j * .3; o += `<circle cx="${g[0] + (g[2] - g[0]) * t}" cy="${g[1] + (g[3] - g[1]) * t}" r="5" fill="${col}" stroke="var(--ink)" stroke-width="1.4"/>`; }
   else o += `<circle r="5" fill="${col}" stroke="var(--ink)" stroke-width="1.4"><animateMotion dur="${dur}s" begin="${-(beg + j * dur / 2)}s" repeatCount="indefinite" path="${path}"/></circle>`;
  }
  if (f.kind === 'fail') o += `<circle cx="${g[2]}" cy="${g[3]}" r="7" fill="#e5574a" stroke="var(--ink)" stroke-width="1.4"/><path d="M${g[2] - 3} ${g[3] - 3}l6 6M${g[2] + 3} ${g[3] - 3}l-6 6" stroke="#fff" stroke-width="1.8"/>`;
 });
 const boxes = order.map(n => ({x: byId[n.id].cx, y: byId[n.id].cy - hh / 2, w: sz * 1.9, h: hh + sz * .9}));
 const clampX = b => Math.min(Math.max(b.x, b.w / 2 + 4), W - b.w / 2 - 4);
 const hit = b => boxes.some(r => Math.abs(r.x - b.x) < (r.w + b.w) / 2 + 2 && Math.abs(r.y - b.y) < (r.h + 22) / 2 + 2);
 lab.forEach(b => { b.fs = b.kind === 'name' ? 12 : 11.5; b.w = Math.max(b.t.length * b.fs * .62 + 18, 30); });
 lab.sort((p, q) => (p.kind === 'name' ? 0 : 1) - (q.kind === 'name' ? 0 : 1)).forEach(b => {
  const x0 = b.x, y0 = b.y, side = b.w / 2 + sz + 6;
  const cand = b.kind === 'name' ? [[0, 0], [0, 12], [0, 24], [side, -sz * .4], [-side, -sz * .4], [side, 0], [-side, 0], [0, 38]] : [[0, 0], [0, -14], [side, sz * .3], [-side, sz * .3], [0, -28], [side, -14], [-side, -14], [side, sz], [-side, sz], [0, -42]];
  const n = t => boxes.filter(r => Math.abs(r.x - t.x) < (r.w + t.w) / 2 + 2 && Math.abs(r.y - t.y) < (r.h + 22) / 2 + 2).length;
  let best = null, bn = 1e9;
  for (const [dx, dy] of cand) { const t = {x: x0 + dx, y: y0 + dy, w: b.w, h: 22}; t.x = clampX(t); const c = n(t); if (c < bn) { best = t; bn = c; } if (!c) break; }
  b.x = best.x; b.y = best.y; boxes.push({x: b.x, y: b.y, w: b.w, h: 22});
 });
 const pc = {down: ['var(--redbg)', 'var(--red)'], bug: ['var(--redbg)', 'var(--red)'], ok: ['var(--okbg)', 'var(--ok)'], warn: ['var(--warnbg)', 'var(--warn)'], ai: ['var(--lav)', 'var(--ink)'], name: ['var(--card)', 'var(--ink)'], tag: ['var(--card)', 'var(--ink)']};
 lab.forEach(b => {
  const fs = b.fs, w = b.w, x = b.x, [bg, fg] = pc[b.kind] || pc.tag;
  o += `<g><rect x="${x - w / 2}" y="${b.y - 11}" width="${w}" height="22" rx="${b.kind === 'name' ? 5 : 11}" fill="${bg}" stroke="${b.kind === 'name' ? 'var(--ink)' : fg}" stroke-width="1.4"/><text x="${x}" y="${b.y + 4}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="${fg}">${esc(b.t)}</text></g>`;
 });
 svg.innerHTML = o;
 svg.removeAttribute('viewBox');
 try {
  let bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9;
  for (const el of svg.children) { if (el.tagName === 'defs' || el.querySelector('animateMotion')) continue; const b = el.getBBox(); if (!b.width && !b.height) continue; bx0 = Math.min(bx0, b.x); by0 = Math.min(by0, b.y); bx1 = Math.max(bx1, b.x + b.width); by1 = Math.max(by1, b.y + b.height); }
  const m = 4, x0 = Math.min(0, bx0 - m), y0 = Math.min(0, by0 - m), x1 = Math.max(W, bx1 + m), y1 = Math.max(H, by1 + m);
  if (bx0 < 0 || by0 < 0 || bx1 > W || by1 > H) svg.setAttribute('viewBox', `${x0} ${y0} ${x1 - x0} ${y1 - y0}`);
 } catch (e) {}
}
const ro = new ResizeObserver(draw); ro.observe($('fig'));

function go(i) {
 const N = cur.steps.length;
 if (i >= N) { const nl = flat[cur.idx + 1]; if (!nl) { stop(); return; } open(nl.id, 0); return; }
 if (i < 0) { const pl = flat[cur.idx - 1]; if (!pl) return; open(pl.id, pl.steps.length - 1); return; }
 step = i; renderStep();
}
function open(id, s) {
 const l = flat.find(x => x.id === id); if (!l) return;
 cur = l; step = Math.min(Math.max(s || 0, 0), l.steps.length - 1); view = 'learn';
 setView(); renderTree(); renderLesson();
 document.body.classList.remove('drawer');
}
function stop() { clearInterval(timer); timer = null; $('play').querySelector('span').textContent = 'Play'; }
function play() {
 if (timer) return stop();
 if (step === cur.steps.length - 1) { step = 0; renderStep(); }
 $('play').querySelector('span').textContent = 'Pause';
 timer = setInterval(() => { if (step >= cur.steps.length - 1) return stop(); go(step + 1); }, 4500);
}

function setView() {
 ['learn', 'practice', 'roadmap', 'cheats'].forEach(v => $('v-' + v).classList.toggle('on', v === view));
 document.querySelectorAll('.tab').forEach(t => t.setAttribute('aria-current', t.dataset.v === view));
 if (view !== 'learn') { stop(); sync(); }
 if (view === 'practice') renderPractice();
 if (view === 'roadmap') renderRoadmap();
 if (view === 'cheats') renderCheats();
 if (view === 'learn') requestAnimationFrame(draw);
}

function renderPractice() {
 const ans = Object.keys(store.quiz).length, right = Object.entries(store.quiz).filter(([id, a]) => { const l = flat.find(x => x.id === id); return l && l.q.a === a; }).length;
 $('p-practice').innerHTML = `<div class="titlerow"><div><h1>Practice</h1><p class="sub">Một câu hỏi tình huống cho mỗi bài. Chọn đáp án để xem giải thích.</p></div><div><span class="score">${right}</span><span style="color:var(--mute)"> / ${flat.length} đúng · ${ans} đã trả lời</span></div></div>` +
 mods.map((m, mi) => `<h3 style="margin:26px 0 0;display:flex;gap:10px;align-items:center"><span class="folder" style="background:${m.color}"></span>${String(mi + 1).padStart(2, '0')}. ${esc(m.name)}</h3><div class="grid">${m.lessons.map(l => { const a = store.quiz[l.id]; return `<div class="box q" data-q="${l.id}"><h3>${esc(l.t)}</h3><div style="font-size:14px">${esc(l.q.q)}</div>${l.q.o.map((o, i) => `<button class="o${a != null ? (i === l.q.a ? ' right' : i === a ? ' wrong' : '') : ''}" data-i="${i}">${String.fromCharCode(65 + i)}. ${esc(o)}</button>`).join('')}${a != null ? `<div class="x">${a === l.q.a ? '✓ Chính xác. ' : '✕ Chưa đúng. '}${esc(l.q.x)}</div>` : ''}</div>`; }).join('')}</div>`).join('') +
 `<p style="margin-top:24px"><button class="btn" id="qreset">Làm lại từ đầu</button></p>`;
}
function renderRoadmap() {
 const lvMods = [[0, 1], [2, 3, 6], [4, 5, 7], [8]];
 $('p-roadmap').innerHTML = `<h1>Từ Junior lên Senior QA</h1><p class="sub">Mỗi bậc thêm một tầng trách nhiệm: từ chạy test, tới thiết kế hệ thống chất lượng mà con người và AI cùng vận hành.</p>
 <div class="ladder">${C.roadmap.map((r, i) => `<div class="rung" style="background:${r.c};color:#1f1e1b;--h:${r.h + 150}px"><small style="color:#4d4a43">${esc(r.yr)}</small><h3>${esc(r.lv)}</h3><ul>${r.s.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}</div>
 <h3 style="margin-top:30px">Học theo thứ tự này</h3><div class="grid">${C.roadmap.map((r, i) => `<div class="box"><h3>${esc(r.lv)}</h3><ul>${(lvMods[i] || []).map(mi => `<li><a href="#${mods[mi].lessons[0].id}" style="color:inherit">${String(mi + 1).padStart(2, '0')}. ${esc(mods[mi].name)}</a> · ${mods[mi].lessons.filter(l => store.done[l.id]).length}/${mods[mi].lessons.length}</li>`).join('')}</ul></div>`).join('')}</div>`;
}
function renderCheats() {
 $('p-cheats').innerHTML = `<h1>Cheatsheets</h1><p class="sub">Tóm tắt để dán cạnh màn hình. Bấm Copy để lấy dạng text.</p><div class="grid">${C.cheats.map((c, i) => `<div class="box"><h3 style="justify-content:space-between">${esc(c.t)}<button class="btn" data-c="${i}" style="min-height:32px;padding:2px 10px;font-size:12px">Copy</button></h3><ul>${c.i.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}</div>`;
}

const mobile = matchMedia('(max-width:760px)');
const toTop = () => { if (mobile.matches) window.scrollTo({top: 0, behavior: reduce ? 'auto' : 'smooth'}); };

$('mods').addEventListener('click', e => {
 const lb = e.target.closest('[data-l]'); if (lb) { stop(); nav(() => open(lb.dataset.l, store.done[lb.dataset.l] ? 0 : (store.seen[lb.dataset.l] || 0))); toTop(); return; }
 const mb = e.target.closest('.mod>button'); if (mb) { const m = mb.parentElement; m.classList.toggle('open'); store['open' + m.dataset.m] = m.classList.contains('open'); mb.setAttribute('aria-expanded', m.classList.contains('open')); save(); }
});
$('steps').addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (b) { stop(); nav(() => go(+b.dataset.s)); toTop(); } });
$('next').onclick = () => { stop(); nav(() => go(step + 1)); toTop(); };
$('back').onclick = () => { stop(); nav(() => go(step - 1)); toTop(); };
$('replay').onclick = () => { stop(); step = 0; renderStep(); play(); };
$('play').onclick = play;
$('menu').onclick = () => document.body.classList.toggle('drawer');
$('tabs').addEventListener('click', e => { const t = e.target.closest('.tab'); if (!t) return; nav(() => { if (t.dataset.v === 'learn') { open(cur.id, step); } else { view = t.dataset.v; setView(); renderTree(); } }); toTop(); });
$('q').addEventListener('input', e => { query = e.target.value.trim(); renderTree(); });
$('q').addEventListener('keydown', e => { if (e.key === 'Enter') { const b = $('mods').querySelector('[data-l]'); if (b) { nav(() => open(b.dataset.l, 0)); e.target.blur(); toTop(); } } if (e.key === 'Escape') { e.target.value = ''; query = ''; renderTree(); e.target.blur(); } });
document.addEventListener('click', e => {
 const o = e.target.closest('.q .o'); if (o) { const id = o.closest('[data-q]').dataset.q; if (store.quiz[id] == null) { store.quiz[id] = +o.dataset.i; save(); renderPractice(); } return; }
 if (e.target.id === 'qreset') { store.quiz = {}; save(); renderPractice(); return; }
 const c = e.target.closest('[data-c]'); if (c) { const ch = C.cheats[+c.dataset.c]; const txt = ch.t + '\n' + ch.i.map(x => '- ' + x).join('\n'); navigator.clipboard?.writeText(txt).then(() => { c.textContent = 'Copied'; setTimeout(() => c.textContent = 'Copy', 1500); }).catch(() => { c.textContent = 'Không copy được'; }); }
});
document.addEventListener('keydown', e => {
 if (e.target.tagName === 'INPUT') return;
 if (e.key === '/') { e.preventDefault(); $('q').focus(); return; }
 if (view !== 'learn') return;
 if (e.key === 'ArrowRight') { stop(); nav(() => go(step + 1)); }
 else if (e.key === 'ArrowLeft') { stop(); nav(() => go(step - 1)); }
 else if (e.key === 'r' || e.key === 'R') $('replay').click();
 else if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); play(); }
});
function route() {
 let h = decodeURIComponent(location.hash.slice(1));
 if (!h && store.last) { h = store.last.slice(1); history.replaceState(null, '', store.last); }
 if (['practice', 'roadmap', 'cheats'].includes(h)) { if (!booted) restoreLesson(store.lesson); booted = true; view = h; setView(); renderTree(); return; }
 const [id, n] = h.split('/'), l = flat.find(x => x.id === id) || flat[0];
 const s = n ? (parseInt(n, 10) || 1) - 1 : 0;
 if (booted && view === 'learn' && l === cur && s === step && h === pageUrl().slice(1)) return;
 booted = true; stop(); open(l.id, s);
}
let booted = false;
addEventListener('popstate', route);
addEventListener('hashchange', route);
route();
}
