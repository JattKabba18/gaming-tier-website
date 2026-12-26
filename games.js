{
const F = {q: '#fq', genre: '#fgenre', platform: '#fplat', theme: '#ftheme', year: '#fyear', score: '#fscore', sort: '#fsort'}, P = new URLSearchParams(location.search);
let per, PER = 48, L, page = Math.max(1, +P.get('page') || 1) | 0, soon = P.get('show') === 'soon', fresh = P.get('show') === 'new';
const opt = (all, A) => `<option value="">${all}</option>` + A.map(([v, n]) => `<option value="${esc(v)}">${esc(n ?? v)}</option>`).join('');
const read = () => Object.fromEntries(Object.entries(F).map(([k, s]) => [k, $(s).value]));
function link(p) { const u = new URLSearchParams(); for (const [k, v] of Object.entries(read())) if (v) u.set(k, v); if (soon) u.set('show', 'soon'); if (fresh) u.set('show', 'new'); if (p > 1) u.set('page', p); const s = u.toString(); return s ? '?' + s : location.pathname }
function show(push) {
  PER = per ??= fillTo(48, cols($('#list').parentElement, 'shelf')); /* a page always ends on a full row */
  const v = read(), now = Date.now() / 1000, gi = L.genres.indexOf(v.genre), pi = L.platforms.indexOf(v.platform), ti = L.themes.indexOf(v.theme), dec = /^(\d{4})s$/.exec(v.year), ws = slug(v.q), M = ws && new Map(matchGames(L, v.q));
  let R = L.games.filter(g => (!ws || M.has(g)) && (gi < 0 || g.g.includes(gi)) && (pi < 0 || g.p.includes(pi)) && (ti < 0 || g.th.includes(ti)) && (!v.score || g.r >= +v.score && g.v > 4) && (!v.year || (dec ? g.y >= +dec[1] && g.y < +dec[1] + 10 : v.year === 'old' ? g.y && g.y < 1980 : g.y === +v.year)) && (!soon || g.t > now) && (!fresh || isNew(g, 10)) && (v.sort !== 'new' || soon || g.t && g.t <= now));
  const by = {rating: (a, b) => (b.v >= 25) - (a.v >= 25) || b.r - a.r || b.v - a.v, new: (a, b) => b.t - a.t, old: (a, b) => (a.t || 9e12) - (b.t || 9e12), az: (a, b) => a.n.localeCompare(b.n), za: (a, b) => b.n.localeCompare(a.n)}[v.sort];
  if (by) R.sort(by); else if (ws) R.sort((a, b) => M.get(b) - M.get(a)); else if (soon) R.sort((a, b) => b.h - a.h);
  const n = Math.max(1, Math.ceil(R.length / PER)); page = Math.min(page, n);
  $('#gt').textContent = soon ? 'Coming soon' : fresh ? 'New releases' : v.genre && !v.q ? v.genre + ' games' : v.sort === 'rating' && !v.q ? 'Top rated games' : 'All games';
  $('#gn').textContent = R.length ? `${R.length.toLocaleString()} ${R.length === 1 ? 'game' : 'games'}${fresh ? ' from the last 10 months' : ''}${n > 1 ? `, page ${page} of ${n}` : ''}` : 'No games found';
  $('#list').innerHTML = R.slice((page - 1) * PER, page * PER).map(gameCard).join('') || '<div class="none glass"><p>No game matches all of those filters. Remove one and try again.</p><button class="btn main" id="reset">Clear filters</button></div>';
  const near = [...new Set([1, page - 2, page - 1, page, page + 1, page + 2, n])].filter(p => p >= 1 && p <= n); let last = 0;
  $('#pages').innerHTML = n < 2 ? '' : (page > 1 ? `<a href="${esc(link(page - 1))}" data-p="${page - 1}">Previous</a>` : '') + near.map(p => { const gap = p - last > 1 ? '<span>…</span>' : ''; last = p; return gap + (p === page ? `<span aria-current="page">${p}</span>` : `<a href="${esc(link(p))}" data-p="${p}" aria-label="Page ${p}">${p}</a>`) }).join('') + (page < n ? `<a href="${esc(link(page + 1))}" data-p="${page + 1}">Next</a>` : '');
  if (push) history[push === 1 ? 'pushState' : 'replaceState'](null, '', link(page));
}
const fill = P => { for (const [k, s] of Object.entries(F)) { const e = $(s), v = P.get(k) || ''; e.value = v; if (e.tagName === 'SELECT' && e.selectedIndex < 0) e.value = '' } soon = P.get('show') === 'soon'; fresh = P.get('show') === 'new'; page = Math.max(1, +P.get('page') || 1) | 0 };
const clear = () => { fill(new URLSearchParams()); show(1) };
$('#ff').onsubmit = e => e.preventDefault(); $('#ff').onchange = () => { if (!L) return; page = 1; show(1) };
let t; $('#fq').oninput = () => { clearTimeout(t); t = setTimeout(() => { if (L) { page = 1; show(2) } }, 160) };
$('#fclear').onclick = clear; $('#list').onclick = e => { if (e.target.id === 'reset') clear() };
$('#ftoggle').onclick = e => { const o = $('#ff').classList.toggle('open'); e.target.setAttribute('aria-expanded', o); e.target.textContent = o ? 'Hide filters' : 'Filter and sort' };
$('#pages').onclick = e => { const a = e.target.closest('[data-p]'); if (a && !e.metaKey && !e.ctrlKey) { e.preventDefault(); page = +a.dataset.p; show(1); scrollTo({top: 0}) } };
addEventListener('popstate', () => { fill(new URLSearchParams(location.search)); show() });
library().then(d => {
  L = d; const ys = [...new Set(L.games.map(g => g.y).filter(Boolean))].sort((a, b) => b - a);
  $('#fgenre').innerHTML = opt('All genres', [...L.genres].sort().map(x => [x])); $('#fplat').innerHTML = opt('All platforms', L.platforms.slice(0, 60).map(x => [x])); $('#ftheme').innerHTML = opt('All themes', [...L.themes].sort().map(x => [x]));
  $('#fyear').innerHTML = `<option value="">Any year</option><optgroup label="Decades">${[2020, 2010, 2000, 1990, 1980].map(y => `<option value="${y}s">${y}s</option>`).join('')}<option value="old">Before 1980</option></optgroup><optgroup label="Years">${ys.map(y => `<option>${y}</option>`).join('')}</optgroup>`;
  fill(P); show();
}).catch(e => { $('#gn').textContent = ''; $('#list').innerHTML = `<div class="none glass"><p>${esc(e.message)}</p></div>` });
}
