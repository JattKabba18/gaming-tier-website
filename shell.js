/* The header, footer, search and small shared pieces on every page. */
{
const ICON = window.ICON = {
down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
seek: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.300" stroke-linecap="round" aria-hidden="true"><circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21"/></svg>',
x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
burger: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.300" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
star: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.500l2.900 6.100 6.600.900-4.800 4.600 1.200 6.600L12 17.500l-5.900 3.200 1.200-6.600L2.500 9.500l6.600-.900Z"/></svg>'};
const LOGO = '<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="15" fill="#ecca8a"/><path d="M12.500 8C7.500 18.500 11 27.500 19.500 31.500L23 45.500L32 57L41 45.500L44.500 31.500C53 27.500 56.500 18.500 51.500 8C49.500 16 45 21 38 23.500H26C19 21 14.500 16 12.500 8Z" fill="#22303a"/><path d="M19 33.500L9.500 35L17.500 40.500ZM45 33.500L54.500 35L46.500 40.500Z" fill="#22303a"/><path d="M24.200 30.500h2.800v2.800h2.800v2.800H27v2.800h-2.800v-2.800h-2.800v-2.800h2.800Z" fill="#ecca8a"/><circle cx="38" cy="36.600" r="1.900" fill="#ecca8a"/><circle cx="41.300" cy="33" r="1.900" fill="#ecca8a"/></svg>';
const here = document.body.dataset.page, cur = p => here === p ? ' aria-current="page"' : '';
const top = document.createElement('div'); top.innerHTML = `<div class="back" aria-hidden="true"><i></i></div>
<header class="top"><div class="wrap"><div class="bar glass">
  <a class="brand" href="./" aria-label="GGOAT home">${LOGO}<span>GGOAT</span></a>
  <nav class="nav" id="nav" aria-label="Main">
    <a href="games.html">All games</a>
    <div><button aria-expanded="false" data-menu>Browse ${ICON.down}</button><div class="menu two2" hidden>
      <div><section><strong>Sorted by</strong><a href="games.html?sort=rating">Top rated</a><a href="games.html?sort=new">New releases</a><a href="games.html?show=soon">Coming soon</a><a href="games.html?sort=old">Classics first</a></section>
      <section><strong>Platforms</strong>${[['PC', 'PC'], ['PS5', 'PlayStation 5'], ['Xbox Series X|S', 'Xbox Series X|S'], ['Switch 2', 'Switch 2']].map(([v, n]) => `<a href="games.html?platform=${encodeURIComponent(v)}">${n}</a>`).join('')}</section></div>
      <section><strong>Genres</strong>${['Shooter', 'Role-playing', 'Adventure', 'Racing', 'Fighting', 'Sport', 'Platform', 'Strategy', 'Indie', 'Simulator'].map(g => `<a href="games.html?genre=${encodeURIComponent(g)}">${g === 'Sport' ? 'Sports' : g === 'Platform' ? 'Platformers' : g}</a>`).join('')}</section></div></div>
    <div><button aria-expanded="false" data-menu>Arenas ${ICON.down}</button><div class="menu" hidden>
      <section><strong>Play</strong><a href="arenas.html#all">All arenas</a><a href="arenas.html#years">Game of the year</a><a href="arenas.html#quiz">Game quiz</a></section>
      <section><strong>Types of arena</strong><a href="arenas.html#franchises">Franchises</a><a href="arenas.html#genres">Genres</a><a href="arenas.html#characters">Heroes and villains</a><a href="arenas.html#gear">Maps, guns and gear</a><a href="arenas.html#all-time">All time</a></section>
      <section><strong>Yours</strong><a href="arenas.html#champions">My champions</a></section></div></div>
    <div><button aria-expanded="false" data-menu>News and esports ${ICON.down}</button><div class="menu" hidden>
      <section><strong>Read and watch</strong><a href="news.html#news">Latest news</a><a href="news.html#streams">Live streams</a></section>
      <section><strong>Esports</strong><a href="news.html#coming-up">Schedules and results</a><a href="news.html#events">World events</a></section>
      <section><strong>People</strong><a href="news.html#players">Famous players</a></section></div></div>
    <a href="community.html"${cur('community')}>Community</a>
  </nav>
  <div class="seek" id="seekw" role="search"><button id="seekb" aria-label="Search games" aria-expanded="false" aria-controls="seek">${ICON.seek}</button><input id="seek" type="search" placeholder="Search games" autocomplete="off" enterkeyhint="search" aria-label="Search games" tabindex="-1"><button class="seekx" id="seekx" aria-label="Close search">${ICON.x}</button><div class="hits" id="hits" hidden></div></div>
  <span id="who"></span>
  <button class="burger" id="burger" aria-expanded="false" aria-controls="nav" aria-label="Menu">${ICON.burger}</button>
</div></div></header>`;
document.body.prepend(...top.childNodes);
const foot = document.createElement('footer'), COLS = {
  Explore: [['All games', 'games.html'], ['Arenas', 'arenas.html'], ['Game quiz', 'arenas.html#quiz'], ['News and esports', 'news.html'], ['Community', 'community.html'], ['My space', 'profile.html']],
  Discover: [['Top rated', 'games.html?sort=rating'], ['New releases', 'games.html?sort=new'], ['Coming soon', 'games.html?show=soon'], ['Game of the year', 'arenas.html#years'], ['World events', 'news.html#events']],
  'Get involved': [['Feedback', 'feedback.html'], ['Changelog', 'changelog.html'], ['Discord']],
  Legal: [['Terms and conditions', 'terms.html'], ['Privacy policy', 'privacy.html'], ['Copyright and credits', 'credits.html'], ['Cookie settings']]}; /* no address yet = shown as coming soon */
foot.innerHTML = `<div class="wrap"><div class="foot"><div class="fabout"><a class="brand" href="./">${LOGO}<span style="display:inline">GGOAT</span></a><p>Crown the greatest games, two at a time. Keep track of what you play, and find what to play next.</p></div>${Object.entries(COLS).map(([t, L]) => `<nav aria-label="${t}"><h2>${t}</h2>${L.map(([n, u]) => u ? `<a href="${u}">${n}</a>` : `<span>${n} <i>Soon</i></span>`).join('')}</nav>`).join('')}</div><div class="fend"><span>© 2026 GGOAT</span><button id="totop">Back to top</button></div></div>`;
document.body.append(foot);

/* menus */
const shut = but => $$('[data-menu]').forEach(b => { if (b !== but) { b.setAttribute('aria-expanded', false); b.nextElementSibling.hidden = true } });
document.addEventListener('click', e => {
  const b = e.target.closest('[data-menu]'); shut(b);
  if (b && HOVER.matches && e.detail) { b.setAttribute('aria-expanded', true); b.nextElementSibling.hidden = false } /* a mouse has already opened it by pointing */
  else if (b) { const o = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', o); b.nextElementSibling.hidden = !o }
  if (e.target.closest('#burger')) { const o = $('#nav').classList.toggle('open'); $('#burger').setAttribute('aria-expanded', o) }
  else if (!e.target.closest('#nav') || e.target.closest('#nav a')) { $('#nav').classList.remove('open'); $('#burger').setAttribute('aria-expanded', false) }
  if (!e.target.closest('.seek')) { $('#hits').hidden = true; look(false) }
  if (e.target.closest('[data-close]')) e.target.closest('dialog').close(); else if (e.target.tagName === 'DIALOG') e.target.close();
});
addEventListener('keydown', e => { if (e.key === 'Escape') { shut(); $('#nav').classList.remove('open'); $('#hits').hidden = true; if ($('#seekw').contains(document.activeElement)) $('#seekb').focus(); look(false) } });

/* with a mouse on a wide screen, menus open by pointing at them. Touch, small screens and the keyboard still press */
const HOVER = matchMedia('(hover:hover) and (pointer:fine) and (min-width:1081px)');
$$('#nav>div').forEach(d => { const b = $('[data-menu]', d); let t; d.addEventListener('pointerenter', e => { if (!HOVER.matches || e.pointerType !== 'mouse') return; clearTimeout(t); shut(b); b.setAttribute('aria-expanded', true); b.nextElementSibling.hidden = false }); d.addEventListener('pointerleave', e => { if (!HOVER.matches || e.pointerType !== 'mouse') return; clearTimeout(t); t = setTimeout(() => { b.setAttribute('aria-expanded', false); b.nextElementSibling.hidden = true }, 180) }) });

/* grids end on a full row: how many columns a grid has right now, and the next count that fills its rows */
window.cols = (box, cls) => { const e = document.createElement('div'); e.className = cls; box.append(e); const t = getComputedStyle(e).gridTemplateColumns; e.remove(); return !t || /repeat|none/.test(t) ? 4 : t.split(' ').length };
window.fillTo = (n, c) => Math.ceil(n / c) * c;
window.whole = (n, c) => n > c ? n - n % c : n;
window.onCols = (box, cls, f) => { let c = 0; new ResizeObserver(() => { if (!box.clientWidth) return; const n = cols(box, cls); if (c && n !== c) f(); c = n }).observe(box) };

/* go to a section and stay on it while pictures and lists above it are still filling in, unless the visitor takes over */
let landing = 0;
window.land = id => {
  const me = ++landing; if (!id) return; const until = performance.now() + 2500, stop = () => { landing++; ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(k => removeEventListener(k, stop)) };
  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(k => addEventListener(k, stop, {passive: true}));
  const f = () => { if (me !== landing) return; const e = document.getElementById(id); if (e && e.offsetParent) e.scrollIntoView({behavior: 'instant', block: 'start'}); if (performance.now() < until) requestAnimationFrame(f); else stop() }; f();
};

/* the library, fetched once and only when something needs it */
let libP; window.library = () => libP ??= fetch('data/library.json').then(r => { if (!r.ok) throw 0; return r.json() }).then(d => {
  d.games = d.games.map(([s, n, t, c, r, v, g, p, th, h]) => ({s, n, t, c, r, v, g, p, th, h, y: t ? new Date(t * 1000).getUTCFullYear() : 0, k: slug(n).replace(/-/g, ' ')})); d.by = new Map(d.games.map(g => [g.s, g])); return d }).catch(e => { libP = null; throw new Error('The game library didn’t load. Check your connection and reload the page.') });
window.findGames = (d, q, n = 8) => { const w = slug(q).replace(/-/g, ' '); if (!w) return []; const ws = w.split(' '); return d.games.filter(g => ws.every(x => g.k.includes(x))).map(g => [g, (g.k === w ? 60 : g.k.startsWith(w) ? 24 : (' ' + g.k).includes(' ' + w) ? 12 : 0) + Math.log10(g.v + g.h + 1) * 9]).sort((a, b) => b[1] - a[1]).slice(0, n).map(x => x[0]) };
window.hitRow = (g, tag = 'a') => `<${tag} class="hit" ${tag === 'a' ? `href="${gameUrl(g.s)}"` : `type="button" data-pick-game="${g.s}"`}><img src="${igdb(g.c, 'cover_small')}" alt="" loading="lazy"><span><b>${esc(g.n)}</b><small>${g.y || 'No date yet'}</small></span></${tag}>`;
/* the search box is an icon until it is needed: a mouse opens it by pointing, a tap or the keyboard by pressing */
let pinned = false;
function look(on) { const w = $('#seekw'); if (w.classList.contains('open') === on) return; w.classList.toggle('open', on); $('#seekb').setAttribute('aria-expanded', on); $('#seek').tabIndex = on ? 0 : -1; if (on) { $('#nav').classList.remove('open'); $('#burger').setAttribute('aria-expanded', false) } else { pinned = false; $('#hits').hidden = true; if (document.activeElement === $('#seek')) $('#seek').blur() } }
{
const w = $('#seekw'); let t;
w.addEventListener('pointerenter', e => { if (e.pointerType !== 'mouse') return; clearTimeout(t); t = setTimeout(() => { look(true); if (document.activeElement === document.body) $('#seek').focus({preventScroll: true}) }, 60) });
w.addEventListener('pointerleave', e => { if (e.pointerType !== 'mouse') return; clearTimeout(t); t = setTimeout(() => { if (!pinned && !$('#seek').value) look(false) }, 320) });
w.addEventListener('pointerdown', e => { if (e.target === $('#seek')) pinned = true });
w.addEventListener('focusout', e => { if (e.relatedTarget && !w.contains(e.relatedTarget)) look(false) });
$('#seekb').onclick = () => { const i = $('#seek'); if (w.classList.contains('open') && i.value.trim()) return void (location.href = 'games.html?q=' + encodeURIComponent(i.value.trim())); look(true); pinned = true; i.focus() };
$('#seekx').onclick = () => { $('#seek').value = ''; look(false); $('#seekb').focus() };
}
let st; const seek = async () => { const q = $('#seek').value.trim(), h = $('#hits'); if (!q) { h.hidden = true; return } try { const L = findGames(await library(), q); h.innerHTML = L.map(g => hitRow(g)).join('') + `<a class="hit" href="games.html?q=${encodeURIComponent(q)}"><b>${L.length ? 'See all results' : 'Nothing found. Search the full library'}</b></a>` } catch (e) { h.innerHTML = `<p class="hit">${e.message}</p>` } h.hidden = false };
$('#seek').oninput = () => { clearTimeout(st); st = setTimeout(seek, 120) }; $('#seek').onfocus = () => { look(true); library().catch(() => {}); if ($('#seek').value) seek() };
$('#seek').onkeydown = e => { if (e.key === 'Enter' && e.target.value.trim()) location.href = 'games.html?q=' + encodeURIComponent(e.target.value.trim()); if (e.key === 'ArrowDown') { e.preventDefault(); $('#hits a')?.focus() } };

window.score = r => r ? `<span class="sc" title="IGDB score out of 100">${ICON.star}${r}</span>` : '';
window.gameCard = g => `<a class="gc" href="${gameUrl(g.s)}"><span class="pic"><img src="${igdb(g.c)}" alt="${esc(g.n)} cover" loading="lazy" width="264" height="352"></span><span><b>${esc(g.n)}</b><span class="by"><span>${g.y || 'No date yet'}</span>${score(g.r)}</span></span></a>`;
window.toast = t => { $('.toast')?.remove(); const e = document.createElement('div'); e.className = 'toast'; e.setAttribute('role', 'status'); e.textContent = t; document.body.append(e); setTimeout(() => e.remove(), 3600) };
/* one dialog reused for every form; returns it once it is open */
window.sheet = (title, body, width) => { let d = $('#sheet'); if (!d) { d = document.createElement('dialog'); d.id = 'sheet'; document.body.append(d) } if (d.open) d.close(); d.style.setProperty('--dw', width || '640px'); d.innerHTML = `<div class="sheet"><div class="bd"><div class="hd"><h2>${esc(title)}</h2><button class="x" data-close aria-label="Close">${ICON.x}</button></div>${body}</div></div>`; d.showModal(); return d };
$('#totop').onclick = () => scrollTo({top: 0, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'});
/* rows that run off the side have no scroll bar: grab them with the mouse, or swipe on a touch screen */
{
const ROWS = '.strip,.yrs,.tabs,.shots,.brk,.jump'; let g = null, slid = false, glide = 0;
const edge = r => { const max = r.scrollWidth - r.clientWidth, w = r.matches('.strip') ? Math.round(Math.min(120, r.clientWidth * .2)) + 'px' : '44px'; r.style.setProperty('--fl', r.scrollLeft > 4 ? w : '0px'); r.style.setProperty('--fr', r.scrollLeft < max - 4 ? w : '0px'); r.classList.toggle('slides', max > 4) };
window.edges = () => $$(ROWS).forEach(edge);
document.addEventListener('scroll', e => { if (e.target.matches?.(ROWS)) edge(e.target) }, true); addEventListener('resize', edges); addEventListener('load', edges);
new MutationObserver(() => { clearTimeout(edges.t); edges.t = setTimeout(edges, 60) }).observe(document.body, {childList: true, subtree: true});
document.addEventListener('pointerdown', e => { slid = false; cancelAnimationFrame(glide); if (e.pointerType !== 'mouse' || e.button) return; const r = e.target.closest?.(ROWS); if (r && r.scrollWidth > r.clientWidth + 4) g = {r, x: e.clientX, s: r.scrollLeft, lx: e.clientX, t: e.timeStamp, v: 0} });
addEventListener('pointermove', e => { if (!g) return; const dx = e.clientX - g.x; if (!slid && Math.abs(dx) > 6) { slid = true; g.r.classList.add('grab') } if (!slid) return; g.r.scrollLeft = g.s - dx; g.v = g.v * .6 - (e.clientX - g.lx) / Math.max(1, e.timeStamp - g.t) * .4; g.lx = e.clientX; g.t = e.timeStamp });
const drop = e => { if (!g) return; const {r, t} = g; let v = slid && e.timeStamp - t < 90 ? Math.max(-2.6, Math.min(2.6, g.v)) : 0, last = performance.now(); g = null; const f = n => { const dt = Math.min(40, n - last); last = n; r.scrollLeft += v * dt; v *= Math.exp(-dt * .0042); if (Math.abs(v) > .03) glide = requestAnimationFrame(f); else r.classList.remove('grab') }; if (Math.abs(v) > .03) glide = requestAnimationFrame(f); else r.classList.remove('grab') };
addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
document.addEventListener('dragstart', e => { if (e.target.closest?.(ROWS)) e.preventDefault() });
document.addEventListener('click', e => { if (slid) { slid = false; if (e.target.closest?.(ROWS)) { e.preventDefault(); e.stopPropagation() } } }, true);
}
/* a picture that fails to load gives way to whatever is behind it */
document.addEventListener('error', e => { if (e.target.tagName === 'IMG') e.target.style.visibility = 'hidden' }, true);
}
/* browsers keep a page for a few minutes after a new version is published: notice that and reload once, but never in the middle of something */
{
const mine = +(/v=(\d+)/.exec($('script[src*="shell.js"]')?.src) || [])[1], first = Date.now(); let last = 0;
const fresh = async () => {
  if (Date.now() - last < 12e4) return; last = Date.now();
  try { const v = +(/shell\.js\?v=(\d+)/.exec(await (await fetch(location.pathname, {cache: 'no-cache'})).text()) || [])[1]; if (!(v > mine) || sessionStorage.getItem('ggoat-v') === String(v)) return;
    if ($('dialog[open]') || /INPUT|TEXTAREA/.test(document.activeElement?.tagName) || (location.hash === '#play' && Date.now() - first > 5000)) { last = 0; return }
    sessionStorage.setItem('ggoat-v', v); location.reload() } catch {}
};
addEventListener('load', fresh); document.addEventListener('visibilitychange', () => { if (!document.hidden) fresh() });
}
/* light up the part of the menu that matches what is on screen, and the exact link inside it */
{
const here = document.body.dataset.page, nav = $('#nav'), set = u => { const p = new URLSearchParams(u.search); p.delete('page'); p.delete('v'); p.sort(); return p.toString() };
const mark = () => {
  if (here === 'community') return;
  const q = new URLSearchParams(location.search), h = location.hash.slice(1); let top = null, link = null;
  $$('[aria-current]', nav).forEach(e => e.removeAttribute('aria-current'));
  const menu = n => $$('[data-menu]', nav).find(b => b.textContent.trim().startsWith(n)), inside = (b, f) => $$('a', b.nextElementSibling).find(a => f(new URL(a.href)));
  if (here === 'games') { if (['sort', 'genre', 'platform', 'theme', 'year', 'score', 'show'].some(k => q.get(k))) { top = menu('Browse'); link = inside(top, u => set(u) === set(location)) } else top = $('a[href="games.html"]', nav) }
  else if (here === 'news') { top = menu('News'); link = inside(top, u => u.hash.slice(1) === (h || 'news')) }
  else if (here === 'arenas' || here === 'quiz' || here === 'home' && /^(play|won)$/.test(h)) { top = menu('Arenas'); link = inside(top, u => u.hash.slice(1) === (here === 'quiz' ? 'quiz' : h || (here === 'arenas' ? 'all' : ''))) }
  top?.setAttribute('aria-current', link || top.matches('button') ? 'true' : 'page'); link?.setAttribute('aria-current', 'page');
};
for (const k of ['pushState', 'replaceState']) { const f = history[k]; history[k] = function (...a) { f.apply(this, a); mark() } }
addEventListener('popstate', mark); addEventListener('hashchange', mark); mark();
}
