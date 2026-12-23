{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const {slug, keyOf, LIBRARY: games} = window, COVERS = window.COVERS || {};
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a };
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const wait = ms => new Promise(r => setTimeout(r, calm ? Math.min(ms, 60) : ms));

/* ---------- arenas ---------- */
const arenas = [], byId = {};
const add = a => { a.by = Object.fromEntries(a.items.map(i => [i.k, i])); arenas.push(byId[a.id] = a) };
for (const [id, group, q, sub, scenes, list] of ARENAS) {
  const sc = scenes.split(',');
  add({id, group, q, sub, items: list.split('|').map((e, i) => { const [n, d, s] = e.split(';'); return {k: slug(n), n, d: d || sub, s: s || (sc[0] === 'map' ? 'map' : sc[i % sc.length])} })});
}
const YEARS = Object.keys(GAMES).map(Number).filter(y => games.filter(g => g.y === y).length >= 8).sort((a, b) => b - a);
for (const y of YEARS) add({id: 'year-' + y, group: 'ye', q: 'Game of the year ' + y, sub: 'Released in ' + y, year: y, items: games.filter(g => g.y === y).map(g => ({...g, d: genreName(g.g[0])}))});
for (const [l, q, s] of GENRES) add({id: 'genre-' + l, group: 'ge', q, sub: 'Every era', art: s, items: games.filter(g => g.g.includes(l))});
for (const [id, q, a, b, s] of [['all-time', 'Greatest game of all time', 0, 9999, 'hills'], ['2020s', 'Best game of the 2020s', 2020, 2029, 'cyber'], ['2010s', 'Best game of the 2010s', 2010, 2019, 'snow'], ['2000s', 'Best game of the 2000s', 2000, 2009, 'palm'], ['retro', 'Best game of the 80s and 90s', 0, 1999, 'arcade']]) add({id, group: 'al', q, sub: id === 'all-time' ? 'Every game in the library' : 'A decade in one bracket', art: s, items: games.filter(g => g.y >= a && g.y <= b)});
function genreName(l) { return {s: 'Shooter', r: 'Role-playing', o: 'Open world', a: 'Action-adventure', b: 'Battle royale', h: 'Horror', c: 'Racing', p: 'Platformer', f: 'Fighting', t: 'Sports', i: 'Indie', g: 'Strategy', v: 'Survival', m: 'Online', e: 'Stealth', z: 'Puzzle', l: 'Cozy and sim', u: 'Roguelike'}[l] }
/* ---------- pictures: added by the site's owner on the Pictures panel, shared by every arena that lists the same thing ---------- */
for (const a of arenas) for (const i of a.items) i.p = keyOf(a, i);
/* covers come from IGDB's image server; an id that starts with @ is a character picture */
const igdb = (id, big) => 'https://images.igdb.com/igdb/image/upload/' + (id[0] === '@' ? 't_720p/' + id.slice(1) : (big ? 't_cover_big_2x/' : 't_cover_big/') + id) + '.jpg';
const inner = k => { const f = PHOTOS[k], c = COVERS[k];
  if (f) return `${f.cut ? '' : `<img class="bg" src="${f.f}" alt="">`}<img class="fg${f.cut ? ' cut' : ''}" src="${f.f}" alt="">${f.real ? `<em>Real-life ${esc(f.real)}</em>` : ''}`;
  return c ? `<img class="bg" src="${igdb(c)}" alt=""><img class="fg" src="${igdb(c, 1)}" alt="" decoding="async">` : '' };
const tint = k => { const p = palOf(k, 'x'); return `--l:${p[5]};--m:${p[1]}` };
const pic = k => `<span class="pic" data-k="${esc(k)}" style="${tint(k)}">${inner(k)}</span>`;
const face = a => { const d = a.items[a.items.length > 8 && !a.year ? 4 : 0]; const good = i => COVERS[i.p] || PHOTOS[i.p]?.cut; return (good(d) ? d : a.items.find(good) || d).p };
document.addEventListener('error', e => { if (e.target.closest?.('.pic')) e.target.closest('.pic').innerHTML = '' }, true);
const show = i => scene(i.n, i.s) + pic(i.p);
const art = a => scene(a.q, a.art || (a.items[a.items.length > 8 ? 4 : 0].s)) + pic(face(a)).replace('<span ', `<span data-a="${a.id}" `);

/* ---------- saved state (this browser) ---------- */
const KEY = 'ggoat1';
let S = {champs: {}, cur: null, sound: false};
try { S = {...S, ...JSON.parse(localStorage.getItem(KEY) || '{}')} } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)) } catch (e) {} };

/* ---------- bracket: everything is replayed from the entry order and the list of picks, so undo is just "drop the last pick" ---------- */
function bracket(cur) {
  const n = cur.order.length, P = 2 ** Math.ceil(Math.log2(n)), half = P / 2, real = n - half;
  let e = 0, h = 0, slots = [];
  for (let k = 0; k < half; k++) { const two = Math.floor((k + 1) * real / half) > Math.floor(k * real / half); slots.push([cur.order[e++], two ? cur.order[e++] : null]) }
  const rounds = []; let next = null;
  while (true) {
    const R = {size: slots.length * 2, m: []}, out = []; rounds.push(R);
    for (const [a, b] of slots) {
      const m = {a, b, w: null}; R.m.push(m);
      if (a && b === null) m.w = a;
      else if (a && b) { if (h < cur.hist.length) m.w = cur.hist[h++] === '0' ? a : b; else next ??= {m, r: rounds.length - 1, i: R.m.filter(x => x.b).length, of: 0} }
      out.push(m.w ?? undefined);
    }
    if (next && next.r === rounds.length - 1) next.of = R.m.filter(x => x.b !== null).length;
    if (slots.length === 1) return {rounds, next, champ: R.m[0].w, total: n - 1, done: h};
    slots = []; for (let i = 0; i < out.length; i += 2) slots.push([out[i], out[i + 1]]);
  }
}
const roundName = s => s === 2 ? 'The final' : s === 4 ? 'Semi-finals' : s === 8 ? 'Quarter-finals' : 'Round of ' + s;

/* ---------- logo and icons ---------- */
const LOGO = go => `<svg class="goat ${go || ''}" viewBox="-8 -10 136 128" aria-hidden="true"><g class="face"><path d="M12 72q-17-1-17 13q14 7 24-3Z" fill="#e39b80"/><path d="M108 72q17-1 17 13q-14 7-24-3Z" fill="#e39b80"/><path d="M47 84Q50 103 62 114Q71 102 73 84Z" fill="#ecca8a"/></g><g class="pad"><path d="M32 35Q60 29 88 35Q101 38 105 56Q107 78 122 104Q128 120 117 124Q98 114 78 76H42Q22 114 3 124Q-8 120 -2 104Q13 78 15 56Q19 38 32 35Z" fill="#f7eddd"/><path d="M106 65Q110 84 122 104Q128 120 117 124Q98 114 80 80Q94 76 106 65ZM14 65Q10 84 -2 104Q-8 120 3 124Q22 114 40 80Q26 76 14 65Z" fill="#ecca8a"/><path d="M87 92Q101 88 112 80M96 105Q109 101 119 94M33 92Q19 88 8 80M24 105Q11 101 1 94" fill="none" stroke="#c98f63" stroke-width="4.500" stroke-linecap="round"/><path d="M32 46h9v7h7v9h-7v7h-9v-7h-7v-9h7Z" fill="#26343f"/><g fill="#26343f"><circle cx="84" cy="48.500" r="4.600"/><circle cx="84" cy="66.500" r="4.600"/><circle cx="75" cy="57.500" r="4.600"/><circle cx="93" cy="57.500" r="4.600"/></g><rect x="52" y="41" width="5.500" height="3.600" rx="1.800" fill="#26343f"/><rect x="62.500" y="41" width="5.500" height="3.600" rx="1.800" fill="#26343f"/></g></svg>`;
const CROWN = '<svg viewBox="0 0 132 92" aria-hidden="true"><path d="M10 26l28 24l28 -44l28 44l28 -24l-12 54H22Z" fill="#ecca8a"/><path d="M66 6l28 44l28 -24l-12 54H66Z" fill="#d9ab63"/><rect x="20" y="74" width="92" height="14" rx="5" fill="#f7e0b0"/><circle cx="66" cy="8" r="7" fill="#e39b80"/><circle cx="10" cy="26" r="6" fill="#93c4b8"/><circle cx="122" cy="26" r="6" fill="#93c4b8"/><circle cx="66" cy="60" r="8" fill="#a3566a"/></svg>';
const CUP = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 3h10v2h4v3a5 5 0 0 1-5 5a5 5 0 0 1-3 2v3h4v3H7v-3h4v-3a5 5 0 0 1-3-2a5 5 0 0 1-5-5V5h4Zm0 4H5v1a3 3 0 0 0 2 2.800Zm10 0v3.800A3 3 0 0 0 19 8V7Z"/></svg>';
$$('[data-logo]').forEach(e => e.innerHTML = LOGO(e.dataset.logo));

/* ---------- sound: tiny synth notes, off until switched on ---------- */
let ac;
const note = (f, t = 0, d = .14, type = 'triangle', v = .09) => { if (!S.sound) return; try { ac ??= new AudioContext(); ac.resume(); const o = ac.createOscillator(), g = ac.createGain(), at = ac.currentTime + t; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, at); g.gain.exponentialRampToValueAtTime(.0001, at + d); o.connect(g).connect(ac.destination); o.start(at); o.stop(at + d) } catch (e) {} };
const sfx = {pick: () => { note(330); note(494, .07) }, round: () => [262, 330, 392].forEach((f, i) => note(f, i * .09, .2)), win: () => [392, 494, 587, 784, 988].forEach((f, i) => note(f, i * .12, .4))};
const snd = () => { $('#snd').setAttribute('aria-pressed', S.sound); $('#snd').innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.100" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.500v5h3.500L13 19V5L7.500 9.500Z" fill="currentColor"/>${S.sound ? '<path d="M16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11"/>' : '<path d="M17 9.500l5 5M22 9.500l-5 5"/>'}</svg>` };
$('#snd').onclick = () => { S.sound = !S.sound; save(); snd(); sfx.pick() }; snd();

/* ---------- shared pieces ---------- */
const card = (it, attr) => `<button class="card" ${attr}>${show(it)}<span class="plate"><b>${esc(it.n)}</b><small>${esc(it.d)}</small></span></button>`;
const tile = a => { const c = S.champs[a.id], w = c && a.by[c]; return `<button class="ar" data-arena="${a.id}">${art(a)}${w ? `<span class="won">${CUP}<span>${esc(w.n)}</span></span>` : ''}<span class="t"><b>${esc(a.q)}</b><small>${a.items.length} contenders</small></span></button>` };
const mood = (a, b) => { document.body.style.setProperty('--a', a); document.body.style.setProperty('--b', b) };

/* ---------- front page ---------- */
$('#pano').innerHTML = panorama();
if (!calm && matchMedia('(pointer:fine)').matches) {
  $('.hero').addEventListener('pointermove', e => { const x = e.clientX / innerWidth - .5; $$('.px').forEach(g => g.style.transform = `translateX(${-x * g.dataset.d}px)`) });
  document.addEventListener('pointermove', e => { const c = e.target.closest?.('.card'); if (!c || c.closest('.done')) return; const b = c.getBoundingClientRect(); c.style.setProperty('--ry', ((e.clientX - b.left) / b.width - .5) * 9 + 'deg'); c.style.setProperty('--rx', (.5 - (e.clientY - b.top) / b.height) * 7 + 'deg') });
  document.addEventListener('pointerout', e => { const c = e.target.closest?.('.card'); if (c && !c.contains(e.relatedTarget)) { c.style.removeProperty('--rx'); c.style.removeProperty('--ry') } });
}
{ const g = byId.gta.by; $('#duel').innerHTML = '<h2>Which is the better GTA?</h2>' + card(g['grand-theft-auto-vi'], 'data-first="0"') + card(g['gta-san-andreas'], 'data-first="1"') + '<span class="vs" aria-hidden="true">VS</span>' }

let year = YEARS[0];
function showYear() {
  const a = byId['year-' + year], top = a.items.slice(0, 18), c = S.champs[a.id];
  $$('#yrs button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.year === year));
  $('#yp').innerHTML = `<div class="art" style="isolation:isolate">${show(a.items[0])}<b>${year}</b></div><div class="in"><h3>${a.items.length} games in the running</h3><ul class="tags">${top.map((i, n) => `<li style="animation-delay:${n * 18}ms">${esc(i.n)}</li>`).join('')}${a.items.length > 18 ? `<li class="more">and ${a.items.length - 18} more</li>` : ''}</ul><div class="row"><button class="btn main" data-arena="${a.id}">${c ? 'Pick again' : 'Pick my winner'}</button>${c && a.by[c] ? `<span class="btn" style="pointer-events:none">You crowned ${esc(a.by[c].n)}</span>` : ''}</div></div>`;
}
$('#yrs').innerHTML = YEARS.map(y => `<button data-year="${y}">${y}</button>`).join('');
$('#yrs').onclick = e => { const b = e.target.closest('button'); if (b) { year = +b.dataset.year; showYear(); b.scrollIntoView({behavior: calm ? 'auto' : 'smooth', inline: 'center', block: 'nearest'}) } };

const GROUPS = [['all', 'All'], ['fr', 'Franchises'], ['lo', 'Maps, guns and gear'], ['he', 'Heroes and villains'], ['ge', 'Genres'], ['al', 'All time'], ['ye', 'By year']];
let group = 'all';
const FRONT = ['gta', 'cod', 'wz-maps', 'wz-guns', 'all-time', 'cod-maps', 'gta-heroes', 'protagonists', 'genre-s', 'souls', 'villains', 'fn-drops', 'genre-r', 'souls-bosses', 'cs-guns', 'consoles', 'zombies', 'val-agents', 'gta-cars', 'football'];
function showGrid() {
  const q = $('#q').value.trim().toLowerCase(), sq = slug(q);
  let L = arenas.filter(a => q ? (group === 'all' || a.group === group) && (a.q + ' ' + a.sub).toLowerCase().includes(q) || (group === 'all' || a.group === group) && sq && a.items.some(i => i.k.includes(sq)) : group === 'all' ? a.group !== 'ye' : a.group === group);
  const rank = a => { const i = FRONT.indexOf(a.id); return i < 0 ? 99 : i };
  if (q) L.sort((a, b) => b.q.toLowerCase().includes(q) - a.q.toLowerCase().includes(q) || a.items.length - b.items.length);
  else if (group === 'all') L.sort((a, b) => rank(a) - rank(b));
  $('#chips').innerHTML = GROUPS.map(([k, n]) => `<button data-g="${k}" aria-pressed="${k === group}">${n}</button>`).join('');
  $('#grid').innerHTML = L.map(tile).join('') || `<div class="none glass"><p>Nothing here matches “${esc(q)}”. Try a game, a map or a character.</p></div>`;
}
$('#chips').onclick = e => { const b = e.target.closest('button'); if (b) { group = b.dataset.g; const x = $('#chips').scrollLeft; showGrid(); $('#chips').scrollLeft = x } };
let qt; $('#q').oninput = () => { clearTimeout(qt); qt = setTimeout(showGrid, 130) };
if (Object.keys(COVERS).length) $('#igdb').hidden = false;
$('#count').textContent = `${games.length} games and ${arenas.length} arenas so far, with more on the way.`;

$('#credits').onclick = () => { const seen = new Set(); $('#crl').innerHTML = Object.values(PHOTOS).filter(p => !seen.has(p.t) && seen.add(p.t)).map(p => `<li><a target="_blank" rel="noopener" href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(p.t.replace(/ /g, '_'))}">${esc(p.t.replace(/\.\w+$/, ''))}</a> ${p.a ? 'by ' + esc(p.a) + ', ' : ''}${esc(p.l)}</li>`).join(''); $('#cred').showModal() };
function showShelf() {
  const L = Object.entries(S.champs).filter(([id, c]) => byId[id]?.by[c]).reverse();
  $('#shelf').innerHTML = L.length ? `<div class="shelf">${L.map(([id, c], i) => { const a = byId[id], w = a.by[c]; return `<button class="tro" data-arena="${id}" style="animation-delay:${Math.min(i, 12) * 40}ms">${show(w)}<span class="t"><b>${esc(w.n)}</b><small>${esc(a.q)}</small></span></button>` }).join('')}</div>` : `<div class="empty glass"><p>Nobody has been crowned yet. Finish an arena and your winner goes on display here.</p><button class="btn main" data-arena="gta">Start with GTA</button></div>`;
  const T = arenas.map(a => ({a, t: tally(a)})).filter(x => x.t.n > 1).sort((x, y) => y.t.n - x.t.n).slice(0, 6);
  $('#crowd').innerHTML = T.length ? `<div class="crowd glass"><h3>What everyone is crowning</h3>${T.map(({a, t}) => { const [k, v] = t.L[0]; return `<div class="bar"><span><strong>${esc(a.by[k].n)}</strong>, ${esc(a.q.toLowerCase())}</span><span>${v} of ${t.n}</span><i style="--w:${v / t.n * 100}%"></i></div>` }).join('')}</div>` : '';
}

/* ---------- everyone's champions: counts kept in the owner's Google Sheet (votes/Code.gs), off until config.js has its address ---------- */
const VOTES = (window.CONFIG?.votes || '').trim(), mineNow = () => JSON.stringify(S.champs);
let counts = {};
function tally(a) {
  const c = {...(counts[a.id] || {})}, own = S.champs[a.id]; if (own && S.sent !== mineNow()) c[own] = (c[own] || 0) + 1;
  const L = Object.entries(c).filter(([k, v]) => Object.hasOwn(a.by, k) && v > 0).map(([k, v]) => [k, +v]).sort((x, y) => y[1] - x[1]);
  return {n: L.reduce((t, x) => t + x[1], 0), L};
}
async function sync(body) {
  if (!VOTES.startsWith('https://script.google.com/')) return false;
  const c = new AbortController, t = setTimeout(() => c.abort(), 20000);
  try { const r = await (await fetch(VOTES, body ? {method: 'POST', body: JSON.stringify(body), signal: c.signal} : {signal: c.signal})).json(); if (!r.ok) return false; counts = r.counts || {}; return true } catch (e) { return false } finally { clearTimeout(t) }
}
let pushing = false, again = false;
async function push() {
  if (pushing) { again = true; return } pushing = true;
  S.id ||= crypto.randomUUID?.() || Array.from({length: 24}, () => Math.floor(Math.random() * 16).toString(16)).join('');
  const now = mineNow(), dirty = Object.keys(S.champs).length && S.sent !== now;
  const ok = await sync(dirty ? {id: S.id, picks: JSON.parse(now)} : null); if (ok && dirty) S.sent = now; save();
  pushing = false; if (ok) { showShelf(); if (!$('#won').hidden) crowdBox() } if (again) { again = false; push() }
}
if (VOTES) setTimeout(push, 0);

/* ---------- arena set-up ---------- */
let pickA = null, size = 0;
function setup(id) {
  const a = pickA = byId[id], n = a.items.length;
  const opts = [8, 16, 32, 64].filter(s => s < n && (n > 12)); if (n <= 64) opts.push(n);
  size = n <= 16 ? n : 16;
  const draw = () => {
    $('#setupIn').innerHTML = `<div class="top">${art(a)}<div><h2 id="st">${esc(a.q)}</h2><p>${esc(a.sub)}</p></div><button class="ico btn x" data-close aria-label="Close" style="padding:0"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="bd">
    ${opts.length > 1 ? `<div class="sizes" role="group" aria-label="Bracket size">${opts.map(s => `<button data-size="${s}" aria-pressed="${s === size}"><b>${s === n ? 'All ' + n : s}</b><small>${s - 1} picks</small></button>`).join('')}</div>` : ''}
    <p>${size === n ? `All ${n} go in, shuffled into a fresh bracket.` : a.year ? `The ${size} biggest names of ${a.year} go in.` : `${size} drawn at random from ${n}, so every run is different.`}</p>
    <div class="row"><button class="btn main" id="go">Start ${size - 1} picks</button>${S.cur?.id === id ? '<button class="btn" id="resume">Carry on where I left off</button>' : ''}</div>
    <ul class="tags">${a.items.slice(0, 40).map(i => `<li style="animation:none">${esc(i.n)}</li>`).join('')}${n > 40 ? `<li class="more">and ${n - 40} more</li>` : ''}</ul></div>`;
  };
  $('#setupIn').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.size) { size = +b.dataset.size; draw(); $(`[data-size="${size}"]`).focus() } else if (b.id === 'go') { $('#setup').close(); begin(a, size) } else if (b.id === 'resume') { $('#setup').close(); view('play') } };
  draw(); $('#setup').showModal(); $('#go').focus({preventScroll: true}); $('#setupIn').scrollTop = 0;
}
function begin(a, n, first) {
  let pool = a.year && n < a.items.length ? a.items.slice(0, n) : shuffle(a.items).slice(0, n), order = shuffle(pool).map(i => i.k), hist = '';
  if (first) { order = order.filter(k => !first.pair.includes(k)); order.unshift(...first.pair); hist = first.pick;
    /* the opening pair has to be a real match, so check it did not land on a bye */
    const b = bracket({order, hist: ''}); if (b.next.m.a !== first.pair[0] || b.next.m.b !== first.pair[1]) { const i = order.indexOf(b.next.m.a), j = order.indexOf(b.next.m.b); [order[0], order[i]] = [order[i], order[0]]; const j2 = order.indexOf(first.pair[1]); [order[j2], order[j]] = [order[j], order[j2]] } }
  S.cur = {id: a.id, order, hist}; save(); view('play');
}

/* ---------- battle ---------- */
let busy = false, B;
function fight(sting) {
  const a = byId[S.cur.id]; B = bracket(S.cur);
  if (B.champ) return crown();
  const {m, r, i, of} = B.next, L = a.by[m.a], R = a.by[m.b], rd = B.rounds[r];
  $('#pq').textContent = a.q; $('#pr').textContent = rd.size === 2 ? 'The final' : `${roundName(rd.size)}, ${i} of ${of}`;
  const T = Math.log2(B.rounds[0].size); $('#seg').innerHTML = Array.from({length: T}, (_, k) => `<i style="--w:${k < r ? 100 : k === r ? (i - 1) / of * 100 : 0}%"></i>`).join('');
  mood(palOf(L.n, L.s)[2], palOf(R.n, R.s)[2]);
  $('#pit').className = 'pit';
  $('#pit').innerHTML = [L, R].map((x, k) => `<div class="side">${card(x, `data-pick="${k}" aria-label="${esc(x.n)}"`)}<button class="np" data-pick="${1 - k}" aria-label="I haven’t tried ${esc(x.n)}">Haven’t tried it</button></div>`).join('') + '<span class="vs" aria-hidden="true">VS</span>';
  $('#undo').disabled = !S.cur.hist; $('#live').textContent = `${L.n} against ${R.n}`; busy = false;
  if (sting) { const e = document.createElement('div'); e.className = 'sting'; e.innerHTML = `<b>${roundName(rd.size)}</b><span>${of === 1 ? 'Last pick. Make it count.' : of + ' matches'}</span>`; document.body.append(e); sfx.round(); setTimeout(() => e.remove(), calm ? 500 : 1350) }
}
async function pick(k) {
  if (busy || !S.cur || $('#play').hidden || $('dialog[open]')) return; busy = true;
  const s = $$('#pit .side'), w = s[k], l = s[1 - k], was = B.next.r;
  w.classList.add('win'); l.classList.add('lose'); l.style.setProperty('--r', k ? '-13deg' : '13deg'); $('#pit').classList.add('done'); sfx.pick();
  if (!calm) for (let i = 0; i < 16; i++) { const e = document.createElement('i'), t = i / 16 * 6.28; e.className = 'spark'; e.style.cssText = `--x:${Math.cos(t) * (90 + Math.random() * 130)}px;--y:${Math.sin(t) * (90 + Math.random() * 130)}px;--c:${['#ecca8a', '#e39b80', '#93c4b8'][i % 3]}`; $('#pit').append(e) }
  S.cur.hist += k; save(); await wait(600);
  if (!S.cur || $('#play').hidden) return; const nb = bracket(S.cur); fight(nb.next && nb.next.r !== was);
}
$('#pit').onclick = e => { const b = e.target.closest('[data-pick]'); if (b) pick(+b.dataset.pick) };
$('#undo').onclick = () => { if (busy || !S.cur.hist) return; S.cur.hist = S.cur.hist.slice(0, -1); save(); fight() };
$('#coin').onclick = () => pick(Math.random() < .5 ? 0 : 1);
$('#quit').onclick = () => view('home', 'arenas');
$('#showb').onclick = () => showBracket(byId[S.cur.id], bracket(S.cur));
addEventListener('keydown', e => { if ($('#play').hidden || $('dialog[open]')) return; if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); pick(0) } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); pick(1) } else if (e.key === 'u') $('#undo').click() });
function showBracket(a, b) {
  const nm = k => k ? esc(a.by[k].n) : '…';
  $('#brk').innerHTML = b.rounds.map(r => `<div><h3>${roundName(r.size)}</h3>${r.m.filter(m => m.b !== null).map(m => `<p><span class="${m.w && m.w === m.a ? 'w' : ''}">${nm(m.a)}</span><span class="${m.w && m.w === m.b ? 'w' : ''}">${nm(m.b)}</span></p>`).join('')}</div>`).join('');
  $('#bracket').showModal();
}

/* ---------- champion ---------- */
let last = null;
function crown() {
  const a = byId[S.cur.id]; last = {a, b: B, n: S.cur.order.length}; S.cur = null;
  delete S.champs[a.id]; S.champs[a.id] = B.champ; save(); push(); view('won');
}
function crowdBox() {
  const e = $('#cb'); if (!e || !last) return; const t = tally(last.a);
  e.innerHTML = t.n > 1 ? `<div class="crowd glass" style="margin:0 0 16px;padding:16px 18px"><h3 style="font-size:23px;margin-bottom:4px">Everyone’s champions, ${t.n} players</h3>${t.L.slice(0, 5).map(([k, v]) => `<div class="bar ${k === last.b.champ ? 'me' : ''}"><span>${esc(last.a.by[k].n)}</span><span>${Math.round(v / t.n * 100)}%</span><i style="--w:${v / t.n * 100}%"></i></div>`).join('')}</div>` : '';
}
function showWon() {
  const {a, b} = last, w = a.by[b.champ], beat = b.rounds.flatMap(r => r.m.filter(m => m.b !== null && m.w === b.champ).map(m => [roundName(r.size), a.by[m.a === b.champ ? m.b : m.a].n])).reverse();
  const pl = palOf(w.n, w.s); mood(pl[1], pl[2]);
  const tg = a.year && TGA[a.year], same = tg === w.n;
  const next = shuffle(arenas.filter(x => !S.champs[x.id] && x.id !== a.id && (x.group === a.group || FRONT.includes(x.id)))).slice(0, 4);
  $('#won').innerHTML = `<div class="vic"><div class="king"><span class="crown">${CROWN}</span><div class="card">${show(w)}<span class="plate"><b>${esc(w.n)}</b><small>${esc(w.d)}</small></span></div></div>
  <div><p class="lead">${esc(a.q)}</p><h1 tabindex="-1" id="wh">${esc(w.n)} takes the crown</h1>
  <ul class="path">${beat.map(([r, n], i) => `<li style="animation-delay:${900 + i * 90}ms">Beat ${esc(n)}<span>${r}</span></li>`).join('')}</ul>
  ${tg ? `<p class="note glass">${same ? 'You and The Game Awards agree on this one.' : `The Game Awards went with ${esc(tg.replace(/ \(\d+\)$/, ''))} that year. You went your own way.`}</p>` : ''}<div id="cb"></div>
  <div class="row"><button class="btn main" id="re">Run it back</button><button class="btn" id="vb">See my bracket</button><button class="btn" id="cp">Copy my result</button></div></div></div>
  <div class="next"><h2>Where to next</h2><div class="grid">${next.map(tile).join('')}</div></div>`;
  crowdBox(); $('#re').onclick = () => setup(a.id); $('#vb').onclick = () => showBracket(a, b);
  $('#cp').onclick = async e => { const t = `${a.q}: my champion is ${w.n}. It beat ${beat[0][1]} in the final. What’s yours? #GGOAT`; try { await navigator.clipboard.writeText(t); e.target.textContent = 'Copied' } catch (x) { e.target.textContent = 'Copying is blocked here' } setTimeout(() => { if (e.target) e.target.textContent = 'Copy my result' }, 1800) };
  $('#wh').focus({preventScroll: true}); $('#live').textContent = w.n + ' wins'; sfx.win(); confetti(); showShelf(); showGrid(); showYear();
}
function confetti() {
  if (calm) return; $('#fx')?.remove(); const c = document.createElement('canvas'); c.id = 'fx'; document.body.append(c); const x = c.getContext('2d'), W = c.width = innerWidth, H = c.height = innerHeight, col = ['#ecca8a', '#e39b80', '#93c4b8', '#f7eddd', '#a3798f'];
  const P = Array.from({length: 150}, (_, i) => { const l = i % 2; return {x: l ? -10 : W + 10, y: H * .75, vx: (l ? 1 : -1) * (4 + Math.random() * W / 90), vy: -9 - Math.random() * H / 60, r: Math.random() * 6, s: 6 + Math.random() * 7, c: col[i % 5], d: Math.random() * 25, b: i % 4} });
  let t = 0; const f = () => { x.clearRect(0, 0, W, H); for (const p of P) { if (t < p.d) continue; p.vy += .3; p.vx *= .988; p.vy *= .985; p.x += p.vx; p.y += p.vy; p.r += .12; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; const s = p.s; if (p.b === 0) { x.fillRect(-s * .3, -s, s * .6, s * 2); x.fillRect(-s, -s * .3, s * 2, s * .6) } else if (p.b === 1) { x.beginPath(); x.arc(0, 0, s * .6, 0, 7); x.fill() } else x.fillRect(-s / 2, -s * .5 * Math.cos(t * .1 + p.d), s, s * Math.cos(t * .1 + p.d)); x.restore() } if (++t < 250 && c.isConnected) requestAnimationFrame(f); else c.remove() }; setTimeout(f, 800);
}

/* ---------- moving between views ---------- */
let now = '';
function view(v, at) {
  if (v === 'play' && !S.cur) v = 'home'; if (v === 'won' && !last) v = 'home';
  for (const k of ['home', 'play', 'won']) $('#' + k).hidden = k !== v;
  if (now !== v || v !== 'home') scrollTo({top: 0, behavior: 'instant'}); now = v;
  if (v === 'play') fight(!S.cur.hist); else if (v === 'won') showWon();
  else { $('#fx')?.remove(); mood('#6b4763', '#2f5d63'); showYear(); showGrid(); showShelf(); if (at) $('#' + at).scrollIntoView() }
  const h = v === 'home' ? '' : v; if (location.hash.slice(1) !== h) history.replaceState(null, '', h ? '#' + h : location.pathname + location.search);
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-arena],[data-go],[data-close],[data-first]');
  if (b?.dataset.arena) setup(b.dataset.arena);
  else if (b?.dataset.go) { const g = b.dataset.go; if (g === 'home') { view('home'); scrollTo({top: 0}) } else view('home', g) }
  else if (b?.dataset.first) { const w = +b.dataset.first; sfx.pick(); begin(byId.gta, byId.gta.items.length, {pair: ['grand-theft-auto-vi', 'gta-san-andreas'], pick: String(w)}) }
  else if (b && 'close' in b.dataset) b.closest('dialog').close();
  else if (e.target.tagName === 'DIALOG') e.target.close();
});
const route = () => { const h = location.hash.slice(1); if (h === 'play' && S.cur && byId[S.cur.id] && S.cur.order.every(k => byId[S.cur.id].by[k])) view('play'); else { if (S.cur && !byId[S.cur.id]) S.cur = null; view('home', ['arenas', 'champions', 'years'].includes(h) ? h : ''); if (byId[h]) setup(h) } };
addEventListener('hashchange', () => { if (byId[location.hash.slice(1)]) setup(location.hash.slice(1)) });
route();
window.GG = {keyOf, arenas, games, bracket, byId, S: () => S};
}
