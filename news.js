/* The News and esports page. Headlines, streams and schedules come from data/now.json, refreshed every hour. Tournaments and players come from calendar.js. */
{
const M = $('#now'), DAY = 864e5, num = v => v >= 1000 ? (v / 1000).toFixed(v < 1e4 ? 1 : 0).replace('.0', '') + 'K' : String(v), some = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const ago = t => { const m = Math.max(0, Math.round((Date.now() - t) / 6e4)); return m < 2 ? 'just now' : m < 60 ? some(m, 'minute') + ' ago' : m < 1440 ? some(Math.round(m / 60), 'hour') + ' ago' : some(Math.round(m / 1440), 'day') + ' ago' };
const out = 'target="_blank" rel="noopener"', KINDS = {'': 'Everything', esports: 'Esports', pc: 'PC', playstation: 'PlayStation', xbox: 'Xbox', nintendo: 'Nintendo'};
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }, day = s => new Date(s + 'T12:00'), mon = (d, o = 'short') => d.toLocaleDateString('en', {month: o});
const S = {news: '', shown: 13, tv: '', cal: '', all: false, who: ''}; let D = {};
const tabs = (id, L, v) => `<div class="tabs" role="group" aria-label="Show">${Object.entries(L).map(([k, n]) => `<button data-set="${id}" data-v="${k}" aria-pressed="${k === v}">${n}</button>`).join('')}</div>`, none = t => `<div class="none glass"><p>${t}</p></div>`;

function news() {
  const L = (D.news || []).filter(n => !S.news || n.k === S.news), have = new Set((D.news || []).map(n => n.k)), K = Object.fromEntries(Object.entries(KINDS).filter(([k]) => !k || have.has(k)));
  /* the first story is big, so give that place to one with a picture */
  const p = L.findIndex(n => n.i); if (p > 0) L.unshift(...L.splice(p, 1));
  const c = cols($('#news'), 'nl'), lead = c > 1 ? 3 : 0, max = whole(L.length + lead, c) - lead, N = Math.min(fillTo(S.shown + 3, c) - lead, max); /* the big first story takes four places */
  return `<div class="head"><h1>Latest news</h1>${D.at ? `<p class="soft">Updated ${ago(D.at)}</p>` : ''}</div>${tabs('news', K, S.news)}${L.length ? `<div class="nl">${L.slice(0, N).map(n => `<a class="ns${n.i ? '' : ' np'}" href="${esc(n.u)}" ${out}>${n.i ? `<span class="im"><img src="${esc(n.i)}" alt="" loading="lazy"></span>` : ''}<span class="tx"><b>${esc(n.t)}</b><small>${esc(n.s)}, ${ago(n.d)}</small></span></a>`).join('')}</div>${max > N ? '<div class="morec"><button class="btn main" data-more>Show more stories</button></div>' : ''}` : none('No headlines right now. They refresh every hour.')}`;
}
const tv = s => `<div class="tvc"><button data-watch="${esc(s.l)}" data-n="${esc(s.n)}" data-g="${esc(s.g || '')}" data-gn="${esc(s.gn || '')}"><span class="im">${s.i ? `<img src="${esc(s.i)}?${D.at}" alt="" loading="lazy">` : ''}<em${s.r ? ' class="re"' : ''}>${s.r ? 'Rerun, ' : ''}${num(s.v)} watching</em></span><span class="tx"><b>${esc(s.n)}</b><span>${esc(s.t)}</span></span></button>${s.g ? `<a href="${gameUrl(s.g)}">${esc(s.gn)}</a>` : `<small>${esc(s.gn || '')}</small>`}</div>`;
function streams() {
  const pro = D.pro || [], top = D.top || [], v = S.tv || (pro.some(s => !s.r) ? 'pro' : 'top'), L = v === 'pro' ? pro : top, c = cols($('#streams'), 'tvg');
  return `<h2>Live streams</h2><p class="lead">On Twitch as of ${ago(D.at)}. Press one to watch it here.</p>${tabs('tv', {pro: 'Esports and official channels', top: 'Most watched'}, v)}${L.length ? `<div class="tvg">${(v === 'pro' ? L : L.slice(0, whole(L.length, c))).map(tv).join('')}${v === 'pro' && L.length % c ? `<button class="fillr" data-set="tv" data-v="top" style="grid-column:span ${c - L.length % c}"><b>Want more?</b><span>See the most watched streams</span></button>` : ''}</div>` : none(v === 'pro' ? 'None of the big esports channels were live at the last check. See what’s coming up below.' : 'We couldn’t reach Twitch at the last check. Try again in an hour.')}`;
}
function soon() {
  const L = (D.soon || []).filter(x => (x.e || x.d + 3 * 36e5) > Date.now()).slice(0, 24), days = new Map(); for (const x of L) { const k = new Date(x.d).toLocaleDateString('en', {weekday: 'long', month: 'long', day: 'numeric'}); days.set(k, [...(days.get(k) || []), x]) }
  const R = D.dota || [];
  return `<h2>Schedules and results</h2><div class="two${R.length && L.length ? '' : ' one'}"><div>${L.length ? `<p class="lead">What the official channels have scheduled, in your local time.</p>${[...days].map(([k, X]) => `<h3>${k}</h3><ul class="sch">${X.map(x => `<li><time>${new Date(x.d).toLocaleTimeString([], {hour: 'numeric', minute: '2-digit'})}</time><span><b>${esc(x.t)}</b><small>${esc(x.n)}${x.gn ? ', ' + esc(x.gn) : ''}</small></span>${x.d < Date.now() ? '<i>On now</i>' : ''}<a href="https://www.twitch.tv/${esc(x.l)}" ${out} aria-label="Open ${esc(x.n)} on Twitch">Channel</a></li>`).join('')}</ul>`).join('')}` : '<p class="lead">The official channels haven’t published a schedule for the next three weeks. The tournaments below have their dates.</p>'}</div>
  ${R.length ? `<div><h3>Latest Dota 2 results</h3><ul class="res">${R.map(s => { const [[a, x], [b, y]] = s.w; return `<li><a href="https://www.opendota.com/matches/${+s.id}" ${out}><span class="${x > y ? 'w' : ''}"><b>${esc(a)}</b><b>${x}</b></span><span class="${y > x ? 'w' : ''}"><b>${esc(b)}</b><b>${y}</b></span><small>${esc(s.l)}, ${ago(s.d)}</small></a></li>` }).join('')}</ul></div>` : ''}</div>`;
}
function calendar() {
  const t = today(), iso = ms => { const d = new Date(ms); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }, known = new Set(EVENTS.map(e => slug(e.n)));
  const L = [...EVENTS, ...(D.shows || []).filter(e => !known.has(slug(e.n))).map(e => ({a: iso(e.d), b: iso(e.e > e.d ? e.e : e.d), n: e.n, g: 'Showcase', w: 'Online', k: 's', u: e.u}))].filter(e => e.b >= t && (!S.cal || e.k === S.cal)).sort((a, b) => a.a < b.a ? -1 : a.a > b.a ? 1 : 0), X = S.all ? L : L.slice(0, 10);
  const when = e => { const a = day(e.a), b = day(e.b), m = mon(a, 'long'); return e.a === e.b ? `${m} ${a.getDate()}` : a.getMonth() === b.getMonth() ? `${m} ${a.getDate()} to ${b.getDate()}` : `${m} ${a.getDate()} to ${mon(b, 'long')} ${b.getDate()}` };
  return `<h2>Events around the world</h2>${tabs('cal', {'': 'All events', e: 'Esports', s: 'Shows and conventions'}, S.cal)}${X.length ? `<ol class="cal">${X.map(e => { const a = day(e.a), on = e.a <= t, n = Math.round((a - day(t)) / DAY); return `<li${on ? ' class="on"' : ''}><span class="dt"><b>${a.getDate()}</b>${mon(a)}</span><span class="tx"><b>${e.u ? `<a href="${esc(e.u)}" ${out}>${esc(e.n)}</a>` : esc(e.n)}</b><span>${esc(e.g)}. ${esc(e.w)}</span>${e.x ? `<small>${esc(e.x)}</small>` : ''}</span><span class="wh"><b>${on ? 'On now' : n === 1 ? 'Tomorrow' : `In ${n} days`}</b>${when(e)}</span></li>` }).join('')}</ol>${L.length > X.length ? `<div class="morec"><button class="btn main" data-all>Show all ${L.length} events</button></div>` : ''}` : none('Nothing on the calendar yet.')}
  ${S.cal === 's' ? '' : `<p class="lead later"><b>Announced, dates to come:</b> ${LATER.map(esc).join('; ')}.</p>`}<p class="lead">Dates can move. Check the organiser’s own site before you book a trip.</p>`;
}
function players() {
  const live = new Set(D.fame || []), L = PLAYERS.filter(p => !S.who || p.y === S.who), c = cols($('#players'), 'pls');
  return `<h2>Famous players</h2>${tabs('who', {'': 'Everyone', p: 'Pro players', s: 'Streamers'}, S.who)}<div class="pls">${L.map(p => { const own = D.faces?.[slug(p.n)], c = D.covers?.[p.k], on = p.t && live.has(p.t); return `<article class="pl">${own ? `<img src="players/${esc(own)}" alt="${esc(p.n)}" loading="lazy">` : c ? `<img src="${igdb(c)}" alt="" loading="lazy">` : ''}<div><h3>${esc(p.n)}</h3><p class="sub">${p.r === p.n ? '' : esc(p.r) + ', '}${esc(p.c)}</p><p>${esc(p.x)}</p><p class="ln"><span>${esc(p.g)}</span>${on ? `<button data-watch="${p.t}" data-n="${esc(p.n)}">Live now</button>` : ''}${p.l.map(([w, u]) => `<a href="${esc(u)}" ${out} aria-label="${esc(p.n)} on ${w}">${w}</a>`).join('')}</p></div></article>` }).join('')}${L.length % c ? `<a class="fillr" href="feedback.html" style="grid-column:span ${c - L.length % c}"><b>Who’s missing?</b><span>Suggest a player or streamer</span></a>` : ''}</div>`;
}
const PART = {news, streams, soon, calendar, players}, IDS = {news: 'news', streams: 'streams', soon: 'coming-up', calendar: 'events', players: 'players'}, OF = {news: 'news', tv: 'streams', cal: 'calendar', who: 'players'};
const GRID = {news: 'nl', streams: 'tvg', players: 'pls'};
const draw = k => { $('#' + IDS[k]).innerHTML = PART[k](); if (k === 'soon') { const r = $('#coming-up .one .res'); if (r) { const n = r.children.length, c = getComputedStyle(r).gridTemplateColumns.split(' ').length; while (r.children.length > whole(n, c)) r.lastChild.remove() } } };
function watch(b) { const l = b.dataset.watch, h = location.hostname || 'localhost'; sheet(b.dataset.n, `<div class="view"><iframe src="https://player.twitch.tv/?channel=${encodeURIComponent(l)}&parent=${encodeURIComponent(h)}" title="${esc(b.dataset.n)} on Twitch" allow="autoplay; fullscreen" allowfullscreen></iframe></div><div class="row"><a class="btn main" href="https://www.twitch.tv/${encodeURIComponent(l)}" ${out}>Open on Twitch</a>${b.dataset.g ? `<a class="btn" href="${gameUrl(b.dataset.g)}">About ${esc(b.dataset.gn)}</a>` : ''}</div>`, '1100px').addEventListener('close', e => e.target.replaceChildren(), {once: true}) }
async function start() {
  try { const r = await fetch('data/now.json', {cache: 'no-cache'}); if (r.ok) D = await r.json() } catch {}
  M.innerHTML = `${D.at ? '' : none('The live parts of this page didn’t load. Reload to try again. Events and players are below.')}${Object.values(IDS).map(i => `<section id="${i}"></section>`).join('')}`;
  Object.keys(PART).forEach(draw); Object.entries(GRID).forEach(([k, g]) => onCols($('#' + IDS[k]), g, () => draw(k))); if (!D.at) ['news', 'streams', 'coming-up'].forEach(i => { $('#' + i).hidden = true });
  const go = () => { const e = location.hash.length > 1 && document.getElementById(location.hash.slice(1)); if (e) land(e.id) }; go(); addEventListener('hashchange', go);
  M.addEventListener('click', e => {
    const b = e.target.closest('[data-set],[data-more],[data-all],[data-watch]'); if (!b) return; const d = b.dataset;
    if (d.watch) return watch(b);
    if (d.set) { S[d.set] = d.v; if (d.set === 'news') S.shown = 13; draw(OF[d.set]); $(`[data-set="${d.set}"][data-v="${d.v}"]`).focus({preventScroll: true}) }
    else if ('more' in d) { const n = $$('.ns').length; S.shown += 12; draw('news'); $$('.ns')[n]?.focus({preventScroll: true}) }
    else { S.all = true; draw('calendar') }
  });
}
start();
}
