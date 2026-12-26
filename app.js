{
const {list: arenas, byId, YEARS, art, cover, own} = ARENA;
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a };
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, wait = ms => new Promise(r => setTimeout(r, calm ? Math.min(ms, 60) : ms));

/* ---------- saved in this browser; copied to the account when someone is signed in ---------- */
const KEY = 'kaatia1'; let S = {champs: {}, cur: null};
try { S = {...S, ...JSON.parse(localStorage.getItem(KEY) || '{}')}; delete S.sound } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)) } catch (e) {} };

/* ---------- bracket: everything is replayed from the entry order and the list of picks, so undo is just "drop the last pick" ----------
   Someone who hasn't tried a game can swap it for another. Swaps are kept as {at: how many picks came before, from, to}, so the
   matches before the swap stay as they were. mv means the new game was moved up from later in the bracket; its old place is then empty (null). */
function bracket(cur) {
  const n = cur.order.length, P = 2 ** Math.ceil(Math.log2(n)), half = P / 2, real = n - half;
  const subs = cur.subs || [], gone = new Set(subs.filter(x => x.mv).map(x => x.to)), real2 = m => m.a !== null && m.b !== null;
  let e = 0, h = 0, slots = [];
  for (let k = 0; k < half; k++) { const two = Math.floor((k + 1) * real / half) > Math.floor(k * real / half); slots.push([cur.order[e++], two ? cur.order[e++] : null].map(k => gone.has(k) ? null : k)) }
  const rounds = []; let next = null;
  while (true) {
    const R = {size: slots.length * 2, m: []}, out = []; rounds.push(R);
    for (let [a, b] of slots) {
      if (a === null && b !== undefined) [a, b] = [b, null];
      if (a && b) for (const x of subs) if (x.at <= h) { if (a === x.from) a = x.to; else if (b === x.from) b = x.to }
      const m = {a, b, w: null}; R.m.push(m);
      if (a && b === null) m.w = a;
      else if (a && b) { if (h < cur.hist.length) { m.h = h; m.w = cur.hist[h++] === '0' ? a : b } else next ??= {m, r: rounds.length - 1, i: R.m.filter(real2).length, of: 0} }
      out.push(a === null && b === null ? null : m.w ?? undefined);
    }
    if (next && next.r === rounds.length - 1) next.of = R.m.filter(real2).length;
    if (slots.length === 1) return {rounds, next, champ: R.m[0].w, total: n - 1, done: h};
    slots = []; for (let i = 0; i < out.length; i += 2) slots.push([out[i], out[i + 1]]);
  }
}
const roundName = s => s === 2 ? 'The final' : s === 4 ? 'Semi-finals' : s === 8 ? 'Quarter-finals' : 'Round of ' + s;
const CROWN = '<svg viewBox="0 0 132 92" aria-hidden="true"><path d="M10 26l28 24l28 -44l28 44l28 -24l-12 54H22Z" fill="#ecca8a"/><path d="M66 6l28 44l28 -24l-12 54H66Z" fill="#d9ab63"/><rect x="20" y="74" width="92" height="14" rx="5" fill="#f7e0b0"/><circle cx="66" cy="8" r="7" fill="#e39b80"/><circle cx="10" cy="26" r="6" fill="#93c4b8"/><circle cx="122" cy="26" r="6" fill="#93c4b8"/><circle cx="66" cy="60" r="8" fill="#a3566a"/></svg>';
const CUP = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 3h10v2h4v3a5 5 0 0 1-5 5a5 5 0 0 1-3 2v3h4v3H7v-3h4v-3a5 5 0 0 1-3-2a5 5 0 0 1-5-5V5h4Zm0 4H5v1a3 3 0 0 0 2 2.800Zm10 0v3.800A3 3 0 0 0 19 8V7Z"/></svg>';

/* the buttons under a match */
const PIC = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const SIGN = {
  undo: PIC('<path d="M8.500 5L4 9.500L8.500 14"/><path d="M4 9.500H14.500a5 5 0 0 1 0 10H9"/>'),
  coin: PIC('<ellipse cx="12" cy="7" rx="7.500" ry="3.500"/><path d="M4.500 7v5c0 1.900 3.400 3.500 7.500 3.500s7.500-1.600 7.500-3.500V7M4.500 12v5c0 1.900 3.400 3.500 7.500 3.500s7.500-1.600 7.500-3.500v-5"/>'),
  showb: PIC('<path d="M4 5h5v6H4M4 13h5v6H4M9 8h4v8H9M13 12h7"/>'),
  quit: PIC('<path d="M10 4H5v16h5M14.500 8l4 4-4 4M18.500 12H9.500"/>'),
  skip: PIC('<path d="M4 4l16 16M10 6.200A9.600 9.600 0 0 1 12 6c5 0 8.300 4 9.300 6a14 14 0 0 1-2.500 3.300M6.500 7.700A14 14 0 0 0 2.700 12c1 2 4.300 6 9.300 6a9.700 9.700 0 0 0 4.300-1M10 10.100a2.800 2.800 0 0 0 3.900 3.900"/>'),
  about: PIC('<circle cx="12" cy="12" r="8.500"/><path d="M12 11.300v4.700M12 8h.01"/>')
};
for (const k of ['undo', 'coin', 'showb', 'quit']) $('#' + k).insertAdjacentHTML('afterbegin', SIGN[k]);

/* ---------- shared pieces ---------- */
const card = (it, attr) => `<button class="card" ${attr}>${art(it)}<span class="plate"><b>${esc(it.n)}</b><small>${esc(it.d)}</small></span></button>`;
const tile = a => { const c = S.champs[a.id], w = c && a.by[c]; return `<button class="ar" data-arena="${a.id}"><span class="pic">${cover(a)}</span><span class="t"><b>${esc(a.q)}</b><small>${w ? `<span class="won">${CUP}${esc(w.n)}</span>` : a.items.length + ' contenders'}</small></span></button>` };
const mood = (a, b) => { document.body.style.setProperty('--a', a); document.body.style.setProperty('--b', b) };

/* ---------- front page ---------- */
const PAGE = document.body.dataset.page === 'arenas';
if (!PAGE) {
$('#o').insertAdjacentHTML('beforeend', CROWN);
{ const g = byId.gta.by; $('#duel').innerHTML = '<h2>Which is the better GTA?</h2>' + card(g['grand-theft-auto-vi'], 'data-first="0"') + card(g['gta-san-andreas'], 'data-first="1"') + '<span class="vs" aria-hidden="true">VS</span>' }
library().then(L => {
  const now = Date.now() / 1000, put = (id, G) => { if (G.length > 4) { $(id + ' .strip').innerHTML = G.map(gameCard).join(''); $(id).hidden = false } };
  const out = m => L.games.filter(g => isNew(g, m) && g.v + g.h > 8), six = out(6), fresh = (six.length < 20 ? out(10) : six).sort((a, b) => (b.s === 'grand-theft-auto-vi') - (a.s === 'grand-theft-auto-vi') || b.v + b.h - a.v - a.h).slice(0, 20);
  if (fresh.length > 4) { $('#fresh').hidden = false; reel(fresh) }
  put('#soon', L.games.filter(g => g.t > now).sort((a, b) => b.h - a.h).slice(0, 20));
  $('#libn').textContent = `Browse all ${L.games.length.toLocaleString()} games`;
}).catch(() => {});
$('#fan').innerHTML = ['elden-ring', 'grand-theft-auto-vi', 'minecraft--1'].map(s => `<img data-cov="${s}" alt="">`).join(''); library().then(L => $$('#fan img').forEach(e => { const g = L.by.get(e.dataset.cov); g ? e.src = igdb(g.c) : e.remove() })).catch(() => {});
} else {
  const p = (a, k) => art(byId[a].by[k] || byId[a].items[0], 1);
  $('#modes').innerHTML = `<button class="mode" data-any><span class="duo"><span>${p('gta', 'grand-theft-auto-vi')}</span><span>${p('souls', 'elden-ring')}</span><em>VS</em></span><span class="mt2"><b>This or that</b><span>Two enter, you pick the better one, and it moves on until one champion is left.</span><i class="btn main">Open a random arena</i></span></button><a class="mode q" href="#quiz"><span class="mock"><b>Who are the two playable leads of GTA VI?</b><span class="y">Jason and Lucia</span><span>Franklin and Lucia</span><span>Niko and Lucia</span></span><span class="mt2"><b>Game quiz</b><span>Ten questions about a game you love, with a spoiler warning before you start.</span><i class="btn main">Choose a game</i></span></a>`;
}

/* ---------- the endless row of new games: one card in focus in the middle, everything drifting slowly to the left ---------- */
function reel(G) {
  const el = $('#reel'), STAY = 2000, GLIDE = 550, ARROW = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  let W, step, n, cards, pos = 0, vel = 0, to = null, drag = null, over = false, seen = false, play = !calm, last = 0, raf = 0, moved = false, rest = 0;
  const wrap = (v, m) => ((v % m) + m) % m;
  function build() {
    const side = Math.min(el.clientWidth, 1760), at = step ? pos / step : 0;
    W = Math.max(168, Math.min(290, side * .19)); step = W * .76 + Math.max(12, W * .09);
    const times = Math.max(1, Math.ceil((innerWidth + step * 3) / (G.length * step)));
    if (n !== G.length * times) { n = G.length * times; el.innerHTML = Array.from({length: times}, (_, t) => G.map(g => t ? gameCard(g).replace('<a ', '<a aria-hidden="true" tabindex="-1" ') : gameCard(g)).join('')).join(''); cards = [...el.children]; cards.forEach(c => $('img', c).loading = 'eager') }
    el.style.setProperty('--w', W + 'px'); pos = at * step; place(); el.style.height = Math.max(...cards.map(c => c.offsetHeight)) + 14 + 'px';
  }
  function place() {
    const L = n * step, mid = el.clientWidth / 2, lim = mid + W;
    cards.forEach((c, i) => {
      const d = wrap(i * step - pos + L / 2, L) - L / 2, off = Math.abs(d) > lim; c.style.visibility = off ? 'hidden' : ''; if (off) return;
      const k = Math.max(-1, Math.min(1, d / step)), f = 1 - Math.abs(k), e = f * f * (3 - 2 * f);
      c.style.transform = `translate3d(${mid - W / 2 + d + k * W * .12}px,0,0) scale(${.76 + .24 * e})`; c.style.opacity = .5 + .5 * e; c.style.zIndex = e > .5 ? 2 : 1; c.classList.toggle('mid', e > .5);
    });
  }
  function tick(t) {
    const dt = Math.min(.05, (t - last) / 1000 || 0); last = t;
    if (!drag) {
      if (to !== null) { const r = to - pos; pos += r * Math.min(1, dt * 8); if (Math.abs(r) < .4) { pos = to; to = null } }
      else if (Math.abs(vel) > 14) { pos += vel * dt; vel *= Math.exp(-dt * 3.2) }
      else { vel = 0; const i = Math.round(pos / step); /* stay on one card, then glide to the next */
        if (Math.abs(pos - i * step) > .5) { to = i * step; rest = Math.max(rest, t + STAY + GLIDE) } else if (play && !over && t > rest) { to = (i + 1) * step; rest = t + STAY + GLIDE } }
    }
    place(); raf = seen ? requestAnimationFrame(tick) : 0;
  }
  const go = i => { vel = 0; to = i * step; rest = performance.now() + 3200 }, near = () => Math.round((to ?? pos) / step);
  const btn = () => { $('#rplay').innerHTML = play ? '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5h4v14H7ZM13 5h4v14h-4Z"/></svg>' : '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5l11 7-11 7Z"/></svg>'; $('#rplay').setAttribute('aria-label', play ? 'Stop the row from moving' : 'Let the row move') };
  $('#rprev').innerHTML = ARROW('M15 5l-7 7 7 7'); $('#rnext').innerHTML = ARROW('M9 5l7 7-7 7'); btn();
  $('#rprev').onclick = () => go(near() - 1); $('#rnext').onclick = () => go(near() + 1); $('#rplay').onclick = () => { play = !play; to = null; vel = 0; btn() };
  /* grab and drag; a flick keeps gliding */
  el.addEventListener('pointerdown', e => { if (e.button) return; drag = {id: e.pointerId, x: e.clientX, p: pos, t: e.timeStamp, lx: e.clientX}; moved = false; vel = 0; to = null });
  addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; const dx = e.clientX - drag.x; if (!moved && Math.abs(dx) > 6) { moved = true; el.classList.add('grab') } if (!moved) return; pos = drag.p - dx; const dt = Math.max(1, e.timeStamp - drag.t); vel = vel * .6 - (e.clientX - drag.lx) / dt * 1000 * .4; drag.t = e.timeStamp; drag.lx = e.clientX });
  const drop = e => { if (!drag || e.pointerId !== drag.id) return; if (!moved || e.timeStamp - drag.t > 90) vel = 0; vel = Math.max(-2600, Math.min(2600, vel)); drag = null; if (moved) rest = performance.now() + 1500; el.classList.remove('grab') };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  el.addEventListener('dragstart', e => e.preventDefault()); el.addEventListener('click', e => { if (moved) { e.preventDefault(); moved = false } }, true);
  el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') over = true }); el.addEventListener('pointerleave', () => over = false);
  el.addEventListener('focusin', e => { const i = cards.indexOf(e.target); over = true; if (i >= 0 && e.target.matches(':focus-visible')) { const L = n * step, d = wrap(i * step - pos + L / 2, L) - L / 2; vel = 0; to = pos + d } }); el.addEventListener('focusout', () => over = false);
  el.addEventListener('scroll', () => { el.scrollLeft = 0 });
  el.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); go(near() + (e.key === 'ArrowRight' ? 1 : -1)) } });
  build(); new ResizeObserver(() => { if (el.clientWidth) build() }).observe(el.parentElement); document.fonts?.ready.then(() => el.clientWidth && build());
  new IntersectionObserver(E => { seen = E[E.length - 1].isIntersecting; if (seen && !raf) { last = performance.now(); if (!pos) rest = last + 3000; raf = requestAnimationFrame(tick) } }).observe(el);
}

let year = YEARS[0];
function showYear() {
  const a = byId['year-' + year], top = a.items.slice(0, 7), c = S.champs[a.id];
  $$('#yrs button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.year === year));
  $('#yp').innerHTML = `<div class="yh"><b>${year}</b><div><h3>${a.items.length} games in the running</h3><p class="soft">${c && a.by[c] ? `You crowned ${esc(a.by[c].n)}.` : 'Which one deserves the crown?'}</p></div><button class="btn main" data-arena="${a.id}">${c ? 'Pick again' : 'Pick my winner'}</button></div>
  <ul class="yc">${top.map((i, n) => `<li style="animation-delay:${n * 35}ms">${i.open ? `<a href="${gameUrl(i.open)}">` : '<span>'}${art(i, 1)}<small>${esc(i.n)}</small>${i.open ? '</a>' : '</span>'}</li>`).join('')}</ul>${a.items.length > 4 ? `<div class="also"${a.items.length > 7 ? '' : ' data-few'}><p class="soft" id="alsot">Also in: ${a.items.slice(4).map((i, n, L) => `<span${n < 3 ? ' class="s4"' : ''}>${esc(i.n)}${n < L.length - 1 ? ', ' : '.'}</span>`).join('')}</p><button class="more" id="also" aria-expanded="false" aria-controls="alsot" hidden>View more</button></div>` : ''}`;
  const t = $('#alsot'), b = $('#also'); if (!t) return;
  b.onclick = () => { const o = t.classList.toggle('open'); b.textContent = o ? 'View less' : 'View more'; b.setAttribute('aria-expanded', o) };
  new ResizeObserver(() => { if (!t.classList.contains('open')) b.hidden = t.scrollHeight <= t.clientHeight + 2 }).observe(t);
}
$('#yrs').innerHTML = YEARS.map(y => `<button data-year="${y}">${y}</button>`).join('');
$('#yrs').onclick = e => { const b = e.target.closest('button'); if (b) { year = +b.dataset.year; showYear(); $('#yrs').scrollTo({left: b.offsetLeft - $('#yrs').clientWidth / 2 + 40, behavior: calm ? 'auto' : 'smooth'}) } };

const GROUPS = [['all', 'All'], ['fr', 'Franchises'], ['lo', 'Maps, guns and gear'], ['he', 'Heroes and villains'], ['ge', 'Genres'], ['al', 'All time'], ['ye', 'By year']];
const HASH = {all: 'all', fr: 'franchises', lo: 'gear', he: 'characters', ge: 'genres', al: 'all-time', ye: 'by-year'}, AT = Object.fromEntries(Object.entries(HASH).map(([k, v]) => [v, k]));
let group = 'all', sec = '', full = false;
const FRONT = ['gta', 'cod', 'wz-maps', 'wz-guns', 'all-time', 'cod-guns', 'protagonists', 'genre-s', 'consoles', 'souls', 'lol-champs', 'villains', 'val-agents', 'genre-r', 'val-maps', 'cs-guns', 'cod-maps', 'gta-heroes', 'football', 'fn-drops'];
function showGrid() {
  const q = PAGE ? $('#q').value.trim().toLowerCase() : '', A = q ? [q, ...fullNames(q)] : [], hit = s => A.some(x => slug(s).includes(slug(x)) && slug(x));
  const L = arenas.filter(a => q ? (group === 'all' || a.group === group) && (hit(a.q + ' ' + a.sub) || a.items.some(i => hit(i.k))) : group === 'all' ? a.group !== 'ye' : a.group === group);
  const rank = a => { const i = FRONT.indexOf(a.id); return i < 0 ? 99 : i };
  if (q) L.sort((a, b) => hit(b.q) - hit(a.q) || a.items.length - b.items.length); else if (group === 'all') L.sort((a, b) => rank(a) - rank(b));
  if (PAGE) $('#chips').innerHTML = GROUPS.map(([k, n]) => `<button data-g="${k}" aria-pressed="${k === group}">${n}</button>`).join('');
  const c = cols($('#grid').parentElement, 'grid'), cap = !PAGE ? fillTo(8, c) : q || group !== 'all' || full ? 999 : fillTo(12, c), gap = PAGE && !q && L.length <= cap && L.length % c ? c - L.length % c : 0;
  $('#grid').innerHTML = L.slice(0, cap).map(tile).join('') + (gap ? `<button class="fillr" data-any style="grid-column:span ${gap}"><b>Can’t decide?</b><span>Open a random arena</span></button>` : '') || `<div class="none glass"><p>Nothing here matches “${esc(q)}”. Try a game, a map or a character.</p></div>`;
  if (PAGE) $('#gmore').innerHTML = L.length > cap ? `<button class="btn main">Show all ${L.length} arenas</button>` : '';
}
if (PAGE) $('#chips').onclick = e => { const b = e.target.closest('button'); if (b) { group = b.dataset.g; const x = $('#chips').scrollLeft; sec = HASH[group]; history.replaceState(null, '', '#' + sec); showGrid(); $('#chips').scrollLeft = x } };
if (PAGE) $('#gmore').onclick = e => { if (!e.target.closest('button')) return; const n = $$('#grid .ar').length; full = true; showGrid(); $$('#grid .ar')[n]?.focus({preventScroll: true}) };
const anyArena = L => shuffle(L.filter(a => !S.champs[a.id]).length ? L.filter(a => !S.champs[a.id]) : L)[0].id;
document.addEventListener('click', e => { if (e.target.closest('[data-any]')) setup(anyArena(arenas.filter(a => group === 'all' || !PAGE ? a.group !== 'ye' : a.group === group))) });
onCols($('#grid').parentElement, 'grid', () => showGrid());
let qt; if (PAGE) $('#q').oninput = () => { clearTimeout(qt); qt = setTimeout(showGrid, 130) };

let counts = null;
function tally(a) { const c = {...(counts?.[a.id] || {})}, mine = S.champs[a.id]; if (mine && !(ACC.user && !ACC.user.device && sent[a.id] === mine)) c[mine] = (c[mine] || 0) + 1; const L = Object.entries(c).filter(([k]) => Object.hasOwn(a.by, k)).sort((x, y) => y[1] - x[1]); return {n: L.reduce((t, x) => t + x[1], 0), L} }
function showShelf() {
  if (!PAGE) return;
  const L = Object.entries(S.champs).filter(([id, c]) => byId[id]?.by[c]).reverse();
  $('#shelf').innerHTML = L.length ? `<div class="grid small">${L.map(([id, c]) => { const a = byId[id], w = a.by[c]; return `<button class="ar" data-arena="${id}"><span class="pic">${art(w, 1)}</span><span class="t"><b>${esc(w.n)}</b><small>${esc(a.q)}</small></span></button>` }).join('')}</div>` : `<div class="none glass"><p>Nobody has been crowned yet. Finish an arena and your winner goes on display here.</p><button class="btn main" data-arena="gta">Start with GTA</button></div>`;
  const T = counts ? arenas.map(a => ({a, t: tally(a)})).filter(x => x.t.n > 1).sort((x, y) => y.t.n - x.t.n).slice(0, 6) : [];
  $('#crowd').innerHTML = T.length ? `<div class="box glass"><h3>What everyone is crowning</h3>${T.map(({a, t}) => { const [k, v] = t.L[0]; return `<div class="barr"><span><strong>${esc(a.by[k].n)}</strong>, ${esc(a.q)}</span><span>${v} of ${t.n}</span><i style="--w:${v / t.n * 100}%"></i></div>` }).join('')}</div>` : '';
}
let sent = {};
async function sync() {
  if (!ACC.cloud) return;
  try {
    const m = await ACC.champions(); if (m) { S.champs = {...m, ...S.champs}; save(); const fresh = Object.fromEntries(Object.entries(S.champs).filter(([k, v]) => m[k] !== v && byId[k])); await ACC.crown(fresh); sent = {...S.champs} } else sent = {};
    counts = await ACC.counts(); showShelf(); if (!$('#won').hidden) crowdBox();
  } catch (e) {}
}
ACC.on(sync); ACC.ready.then(sync);

/* ---------- arena set-up ---------- */
let size = 0;
function setup(id) {
  const a = byId[id], n = a.items.length, opts = [8, 16, 32, 64].filter(s => s < n && n > 12); if (n <= 64) opts.push(n); size = n <= 16 ? n : 16;
  const d = $('#setup'), draw = () => {
    d.innerHTML = `<div class="sheet"><div class="bd"><div class="hd"><div><h2>${esc(a.q)}</h2><p class="soft">${esc(a.sub)}</p></div><button class="x" data-close aria-label="Close">${ICON.x}</button></div>
    ${opts.length > 1 ? `<div class="sizes" role="group" aria-label="Bracket size">${opts.map(s => `<button data-size="${s}" aria-pressed="${s === size}"><b>${s === n ? 'All ' + n : s}</b><small>${s - 1} picks</small></button>`).join('')}</div>` : ''}
    <p>${size === n ? `All ${n} go in, shuffled into a fresh bracket.` : a.year ? `The ${size} biggest names of ${a.year} go in.` : `${size} drawn at random from ${n}, so every run is different.`}</p>
    <div class="row"><button class="btn main" id="go">Start ${size - 1} picks</button>${S.cur?.id === id ? '<button class="btn" id="resume">Carry on where I left off</button>' : ''}</div>
    <ul class="mini">${a.items.slice(0, 48).map(i => `<li>${art(i, 1)}<small>${esc(i.n)}</small></li>`).join('')}</ul>${n > 48 ? `<p class="soft" id="mleft" style="text-align:center">And ${n - 48} more.</p>` : ''}${/^(val|lol)-/.test(id) ? '<p class="soft" style="font-size:14px">KaaTia was created under Riot Games’ “Legal Jibber Jabber” policy using assets owned by Riot Games. Riot Games does not endorse or sponsor this project.</p>' : ''}</div></div>`;
  };
  /* the preview of contenders ends on a full row too */
  const trim = () => { const m = $('.mini', d); if (n <= 48 || !m.clientWidth) return; const keep = whole(48, getComputedStyle(m).gridTemplateColumns.split(' ').length); $$('li', m).forEach((x, i) => { x.hidden = i >= keep }); $('#mleft', d).textContent = `And ${n - keep} more.` };
  d.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.size) { size = +b.dataset.size; draw(); trim(); $(`[data-size="${size}"]`, d).focus() } else if (b.id === 'go') { d.close(); begin(a, size) } else if (b.id === 'resume') { d.close(); view('play') } };
  draw(); if (!d.open) d.showModal(); trim(); $('#go').focus({preventScroll: true}); $('.sheet', d).scrollTop = 0;
}
function begin(a, n, first) {
  const pool = a.year && n < a.items.length ? a.items.slice(0, n) : shuffle(a.items).slice(0, n); let order = shuffle(pool).map(i => i.k), hist = '';
  if (first) { order = order.filter(k => !first.pair.includes(k)); order.unshift(...first.pair); hist = first.pick;
    /* the opening pair has to be a real match, so check it did not land on a bye */
    const b = bracket({order, hist: ''}); if (b.next.m.a !== first.pair[0] || b.next.m.b !== first.pair[1]) { const i = order.indexOf(b.next.m.a), j = order.indexOf(b.next.m.b); [order[0], order[i]] = [order[i], order[0]]; const j2 = order.indexOf(first.pair[1]); [order[j2], order[j]] = [order[j], order[j2]] } }
  S.cur = {id: a.id, order, hist}; save(); view('play');
}

/* ---------- battle ---------- */
let busy = false, B;
function fight(sting, swap = -1) {
  const a = byId[S.cur.id]; B = bracket(S.cur); if (B.champ) return crown();
  const {m, r, i, of} = B.next, L = a.by[m.a], R = a.by[m.b], rd = B.rounds[r];
  $('#pq').textContent = a.q; $('#pr').textContent = rd.size === 2 || of === 1 && B.rounds.slice(r + 1).every(R => R.m.every(x => x.b === null)) ? 'The final' : `${roundName(rd.size)}, ${i} of ${of}`;
  const T = Math.log2(B.rounds[0].size); $('#seg').innerHTML = Array.from({length: T}, (_, k) => `<i style="--w:${k < r ? 100 : k === r ? (i - 1) / of * 100 : 0}%"></i>`).join('');
  mood(palOf(L.n, L.s)[2], palOf(R.n, R.s)[2]);
  const flat = x => PHOTOS[x.p] || /^[wxysqzg]/.test(ARENA.pics[x.p] || 'g');
  $('#play').classList.toggle('flat', !!(flat(L) && flat(R)));
  const side = (x, k) => `<div class="side${swap === k ? ' swap' : ''}">${card(x, `data-pick="${k}" aria-label="${esc(x.n)}"`)}<div class="np"><button data-skip="${k}" aria-label="I haven’t tried ${esc(x.n)}, show me another">${SIGN.skip}Haven’t tried it</button>${x.open ? `<a href="${gameUrl(x.open)}" target="_blank" aria-label="About ${esc(x.n)}, opens a new tab">${SIGN.about}About the game</a>` : ''}</div></div>`;
  if (swap >= 0) { $$('#pit .side')[swap].outerHTML = side([L, R][swap], swap); $(`#pit [data-skip="${swap}"]`).focus({preventScroll: true}) }
  else { $('#pit').className = 'pit'; $('#pit').innerHTML = side(L, 0) + side(R, 1) + '<span class="vs" aria-hidden="true">VS</span>' }
  $('#undo').disabled = !S.cur.hist && !S.cur.subs?.length; $('#live').textContent = `${L.n} against ${R.n}`; busy = false;
  for (const b of new Set(Object.values(bracket({...S.cur, hist: S.cur.hist + '0'}).next?.m || {}))) if (b && a.by[b]) { const t = document.createElement('div'); t.innerHTML = art(a.by[b]) }
  if (sting) { const e = document.createElement('div'); e.className = 'sting'; e.innerHTML = `<b>${roundName(rd.size)}</b><span>${of === 1 ? 'Last pick. Make it count.' : of + ' matches'}</span>`; document.body.append(e); setTimeout(() => e.remove(), calm ? 500 : 1350) }
}
async function pick(k) {
  if (busy || !S.cur || $('#play').hidden || $('dialog[open]')) return; busy = true;
  const s = $$('#pit .side'), w = s[k], l = s[1 - k], was = B.next.r;
  w.classList.add('win'); l.classList.add('lose'); l.style.setProperty('--r', k ? '-13deg' : '13deg'); $('#pit').classList.add('done');
  if (!calm) for (let i = 0; i < 16; i++) { const e = document.createElement('i'), t = i / 16 * 6.28; e.className = 'spark'; e.style.cssText = `--x:${Math.cos(t) * (90 + Math.random() * 130)}px;--y:${Math.sin(t) * (90 + Math.random() * 130)}px;--c:${['#ecca8a', '#e39b80', '#93c4b8'][i % 3]}`; $('#pit').append(e) }
  S.cur.hist += k; save(); await wait(600); if (!S.cur || $('#play').hidden) return; const nb = bracket(S.cur); fight(nb.next && nb.next.r !== was);
}
/* "Haven't tried it": the same match goes on with another game in that place. First choice is a game that isn't in this bracket,
   then one still waiting for its first match, then the one it knocked out last. With nothing left, the other game goes through. */
async function skip(k) {
  if (busy || !S.cur || $('#play').hidden || $('dialog[open]')) return; busy = true;
  const a = byId[S.cur.id], {m} = B.next, from = k ? m.b : m.a, subs = S.cur.subs || [], seen = new Set([...S.cur.order, ...subs.flatMap(x => [x.from, x.to])]);
  const free = a.items.map(i => i.k).filter(x => !seen.has(x)), all = B.rounds.flatMap(R => R.m), met = new Set(all.filter(x => x.h !== undefined || x === m).flatMap(x => [x.a, x.b])), used = new Set(subs.flatMap(x => [x.from, x.to]));
  const later = S.cur.order.filter(x => !met.has(x) && !used.has(x)), won = all.filter(x => x.h !== undefined && x.w === from).pop(), beaten = won && (won.a === from ? won.b : won.a);
  /* take the one waiting in the fullest part of the bracket, so it doesn't end up lopsided */
  const waiting = M => M.flatMap(x => [x.a, x.b]).filter(x => later.includes(x)); let part = B.rounds[0].m;
  while (part.length > 1) { const h = part.length / 2, x = part.slice(0, h), y = part.slice(h); part = waiting(x).length > waiting(y).length ? x : y }
  const to = free.length ? free[a.year ? 0 : Math.floor(Math.random() * free.length)] : later.length ? waiting(part).pop() : beaten && !subs.some(x => x.from === beaten) && !S.cur.no?.some(x => x.k === beaten) ? beaten : null;
  if (!to) { busy = false; S.cur.no = [...(S.cur.no || []), {at: S.cur.hist.length, k: from}]; toast(`No other games left to swap in, so ${a.by[k ? m.a : m.b].n} goes through`); return pick(1 - k) }
  S.cur.subs = [...subs, {at: S.cur.hist.length, from, to, ...(!free.length && later.length ? {mv: 1} : {})}]; save();
  $$('#pit .side')[k].classList.add('away'); await wait(190); if (!S.cur || $('#play').hidden) return; fight(false, k);
}
$('#pit').onclick = e => { const b = e.target.closest('[data-pick],[data-skip]'); if (b) b.dataset.skip ? skip(+b.dataset.skip) : pick(+b.dataset.pick) };
$('#undo').onclick = () => { if (busy || $('#undo').disabled) return; const L = S.cur.subs || [];
  if (L.length && L[L.length - 1].at === S.cur.hist.length) S.cur.subs = L.slice(0, -1); else { S.cur.hist = S.cur.hist.slice(0, -1); S.cur.no = S.cur.no?.filter(x => x.at < S.cur.hist.length) }
  save(); fight() };
$('#coin').onclick = () => pick(Math.random() < .5 ? 0 : 1);
$('#quit').onclick = () => view('home', 'arenas');
$('#showb').onclick = () => showBracket(byId[S.cur.id], bracket(S.cur));
addEventListener('keydown', e => { if ($('#play').hidden || $('dialog[open]') || /INPUT|TEXTAREA/.test(document.activeElement?.tagName)) return; if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); pick(0) } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); pick(1) } else if (e.key === 'u') $('#undo').click() });
/* a real tree: every match sits level with the middle of the two it came from, and a line runs from each winner to its next place */
function showBracket(a, b) {
  const nm = k => k ? esc(a.by[k].n) : 'To be decided', ROW = 76, BOX = 62, GAP = 34, last = b.rounds.length - 1, one = b.rounds[0].m;
  /* an even triangle whatever the number of games: the widest round gets evenly spaced rows and every later match sits in the exact middle of its two.
     When only a few extra games need an opening match, those sit level with the match they lead to. Otherwise a game with no opponent still gets its place. */
  const few = last > 0 && one.every((m, i) => i % 2 || m.b === null || one[i + 1].b === null), base = few ? 1 : 0, rows = b.rounds[base].m.length, H = Math.max(rows * ROW, 240), pad = (H - rows * ROW) / 2;
  const Y = b.rounds.map((R, r) => R.m.map((m, i) => r < base ? (m.b === null ? undefined : pad + ((i >> 1) + .5) * ROW) : pad + (i + .5) * ROW * 2 ** (r - base))), cols = b.rounds.length + 1;
  const d = sheet('Your bracket', '<div class="brk" tabindex="0" aria-label="Every match, round by round"></div>', Math.min(1640, cols * 230 + 90) + 'px'), box = $('.brk', d);
  const draw = () => {
    if (!d.open || !box.isConnected) return removeEventListener('resize', draw);
    const W = Math.max(innerWidth < 760 ? 214 : 176, Math.floor((box.clientWidth - GAP * (cols - 1)) / cols)), X = r => r * (W + GAP), full = X(cols) - GAP, lines = [[], []];
    const cells = b.rounds.map((R, r) => R.m.map((m, i) => { const y = Y[r][i]; if (y === undefined || m.a === null && m.b === null) return ''; const top = y - BOX / 2, side = k => m.w && m.w === m[k];
      const bye = m.b === null; { const x = X(r) + W, y1 = y + (r === last || !m.w || bye ? 0 : (side('a') ? -1 : 1) * BOX / 4), y2 = r < last ? Y[r + 1][i >> 1] + (i % 2 ? 1 : -1) * BOX / 4 : y, mid = x + GAP / 2; lines[+(!!b.champ && m.w === b.champ)].push(`M${x} ${y1}H${mid}V${y2}H${x + GAP}`) }
      if (bye) return `<p class="bye" style="left:${X(r)}px;top:${top}px;width:${W}px"><span title="${nm(m.a)}">${nm(m.a)}</span><span>Straight through</span></p>`;
      return `<p style="left:${X(r)}px;top:${top}px;width:${W}px">${['a', 'b'].map(k => `<span class="${side(k) ? 'w' : m.w ? 'l' : ''}" title="${m[k] ? nm(m[k]) : ''}">${nm(m[k])}</span>`).join('')}</p>` }).join('')).join('');
    const w = b.champ && a.by[b.champ];
    box.innerHTML = `<div class="heads" style="width:${full}px">${[...b.rounds.map(R => roundName(R.size)), 'Champion'].map((n, r) => `<h3 style="left:${X(r)}px;width:${W}px">${n}</h3>`).join('')}</div><div class="tree" style="width:${full}px;height:${H}px"><svg width="${full}" height="${H}" aria-hidden="true"><path d="${lines[0].join('')}"/><path class="g" d="${lines[1].join('')}"/></svg>${cells}<div class="top1${w ? '' : ' wait'}" style="left:${X(last + 1)}px;top:${H / 2}px;width:${W}px">${w ? `<span class="pic">${art(w, 1)}</span><b>${esc(w.n)}</b>` : '<b>To be decided</b>'}</div></div>`;
    box.classList.toggle('tall', box.scrollHeight > box.clientHeight + 2);
  };
  draw(); addEventListener('resize', draw);
}

/* ---------- champion ---------- */
let last = null;
function crown() { const a = byId[S.cur.id]; last = {a, b: B}; S.cur = null; delete S.champs[a.id]; S.champs[a.id] = B.champ; save(); sync(); view('won') }
function crowdBox() { const e = $('#cb'); if (!e || !last) return; const t = tally(last.a); e.innerHTML = counts && t.n > 1 ? `<div class="box glass" style="margin:0 0 16px"><h3>Everyone’s champions, ${t.n} players</h3>${t.L.slice(0, 5).map(([k, v]) => `<div class="barr ${k === last.b.champ ? 'me' : ''}"><span>${esc(last.a.by[k].n)}</span><span>${Math.round(v / t.n * 100)}%</span><i style="--w:${v / t.n * 100}%"></i></div>`).join('')}</div>` : '' }
function showWon() {
  const {a, b} = last, w = a.by[b.champ], beat = b.rounds.flatMap(r => r.m.filter(m => m.b !== null && m.w === b.champ).map(m => [roundName(r.size), a.by[m.a === b.champ ? m.b : m.a].n])).reverse();
  const pl = palOf(w.n, w.s); mood(pl[1], pl[2]); const tg = a.year && TGA[a.year], same = tg === w.n;
  const next = shuffle(arenas.filter(x => !S.champs[x.id] && x.id !== a.id && (x.group === a.group || FRONT.includes(x.id)))).slice(0, fillTo(4, cols($('#won'), 'grid')));
  $('#won').innerHTML = `<div class="vic"><div class="king"><span class="crown">${CROWN}</span><div class="card">${art(w)}<span class="plate"><b>${esc(w.n)}</b><small>${esc(w.d)}</small></span></div></div>
  <div><p class="lead">${esc(a.q)}</p><h1 tabindex="-1" id="wh">${esc(w.n)} takes the crown</h1>
  <ul class="path">${beat.map(([r, n], i) => `<li style="animation-delay:${900 + i * 90}ms">Beat ${esc(n)}<span>${r}</span></li>`).join('')}</ul>
  ${tg ? `<p class="guest" style="margin-bottom:16px">${same ? 'You and The Game Awards agree on this one.' : `The Game Awards went with ${esc(tg.replace(/ \(\d+\)$/, ''))} that year. You went your own way.`}</p>` : ''}<div id="cb"></div>
  <div class="row"><button class="btn main" id="re">Run it back</button>${w.open ? `<a class="btn" href="${gameUrl(w.open)}">See the game page</a>` : ''}<button class="btn" id="vb">See my bracket</button><button class="btn" id="cp">Copy my result</button></div></div></div>
  <div class="next"><h2>Where to next</h2><div class="grid">${next.map(tile).join('')}</div></div>`;
  crowdBox(); $('#re').onclick = () => setup(a.id); $('#vb').onclick = () => showBracket(a, b);
  $('#cp').onclick = async () => { try { await navigator.clipboard.writeText(`${a.q}: my champion is ${w.n}. It beat ${beat[0][1]} in the final. What’s yours? ${location.origin + location.pathname}`); toast('Result copied.') } catch (x) { toast('Your browser blocked copying.') } };
  $('#wh').focus({preventScroll: true}); $('#live').textContent = w.n + ' wins'; confetti();
}
function confetti() {
  if (calm) return; $('#fx')?.remove(); const c = document.createElement('canvas'); c.id = 'fx'; document.body.append(c); const x = c.getContext('2d'), W = c.width = innerWidth, H = c.height = innerHeight, col = ['#ecca8a', '#e39b80', '#93c4b8', '#f7eddd', '#a3798f'];
  const P = Array.from({length: 150}, (_, i) => { const l = i % 2; return {x: l ? -10 : W + 10, y: H * .75, vx: (l ? 1 : -1) * (4 + Math.random() * W / 90), vy: -9 - Math.random() * H / 60, r: Math.random() * 6, s: 6 + Math.random() * 7, c: col[i % 5], d: Math.random() * 25, b: i % 4} });
  let t = 0; const f = () => { x.clearRect(0, 0, W, H); for (const p of P) { if (t < p.d) continue; p.vy += .3; p.vx *= .988; p.vy *= .985; p.x += p.vx; p.y += p.vy; p.r += .12; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; const s = p.s; if (p.b === 0) { x.fillRect(-s * .3, -s, s * .6, s * 2); x.fillRect(-s, -s * .3, s * 2, s * .6) } else if (p.b === 1) { x.beginPath(); x.arc(0, 0, s * .6, 0, 7); x.fill() } else x.fillRect(-s / 2, -s * .5 * Math.cos(t * .1 + p.d), s, s * Math.cos(t * .1 + p.d)); x.restore() } if (++t < 250 && c.isConnected) requestAnimationFrame(f); else c.remove() }; setTimeout(f, 800);
}

/* ---------- moving between views ---------- */
let now = '';
function view(v, at) {
  if (v === 'play' && !S.cur || v === 'won' && !last) v = 'home';
  for (const k of ['home', 'play', 'won']) $('#' + k).hidden = k !== v; $('footer').hidden = v === 'play';
  if (now !== v || v !== 'home') scrollTo({top: 0, behavior: 'instant'}); now = v;
  if (v === 'play') fight(!S.cur.hist); else if (v === 'won') showWon();
  else { $('#fx')?.remove(); mood('#6b4763', '#2f5d63'); showYear(); showGrid(); showShelf(); if (at === 'top') { land(''); scrollTo({top: 0, behavior: 'instant'}) } else if (at) land(at) }
  const h = v === 'home' ? (PAGE ? sec : '') : v; if (location.hash.slice(1) !== h) history.replaceState(null, '', h ? '#' + h : location.pathname + location.search);
}
document.addEventListener('click', e => { const b = e.target.closest('[data-arena],[data-first]'); if (!b) return; if (b.dataset.arena) setup(b.dataset.arena); else { begin(byId.gta, byId.gta.items.length, {pair: ['grand-theft-auto-vi', 'gta-san-andreas'], pick: b.dataset.first}) } });
function route() {
  const h = location.hash.slice(1), g = /^arenas-(\w\w)$/.exec(h), k = g ? g[1] : h === 'arenas' || h === 'every' ? 'all' : AT[h];
  /* old links to the front page still work */
  if (!PAGE && (k || h === 'champions' || byId[h])) return location.replace('arenas#' + (k ? HASH[k] : h));
  if (h === 'play' && S.cur && byId[S.cur.id] && [...S.cur.order, ...(S.cur.subs || []).map(x => x.to)].every(k => byId[S.cur.id].by[k])) return view('play');
  if (S.cur && !byId[S.cur.id]) S.cur = null; if (k) group = k; sec = k ? HASH[k] : ['champions', 'years', 'quiz'].includes(h) ? h : '';
  view('home', k ? 'top' : sec); if (byId[h]) setup(h);
}
addEventListener('hashchange', () => { if (!/^(play|won)?$/.test(location.hash.slice(1)) || !location.hash) route() });
route(); window.GG = {arenas, bracket, byId, S: () => S};
}
