/* The player card on the front page: an example for visitors, your own once you're logged in. */
{
const box = $('#card'), G = (s, n) => `<img data-cov="${s}" alt="${esc(n)}">`, CR = '<svg viewBox="0 0 24 18" fill="#ecca8a" aria-hidden="true"><path d="M1 4l6 4.500L12 1l5 7.500L23 4l-2.500 13h-17Z"/></svg>';
const fill = r => library().then(L => $$('[data-cov]', r).forEach(e => { const g = L.by.get(e.dataset.cov); g ? e.src = igdb(g.c) : e.remove(); e.removeAttribute('data-cov') })).catch(() => {});
const face = ({name, sub, tag, stats, crowns, open = [], now, foot}) => `<div class="pc1">${avatar(name)}<div><b>${esc(name)}</b><small>${sub}</small></div>${tag ? `<em>${tag}</em>` : ''}</div><dl>${stats.map(([n, t]) => `<div><dt>${t}</dt><dd>${n}</dd></div>`).join('')}</dl>
  <h3>Crowned</h3><ul class="pc2">${crowns.map(c => `<li><span class="pic">${c.html}</span>${CR}<small>${esc(c.t)}</small></li>`).join('')}${open.map(a => `<li class="free"><button data-arena="${a.id}"><span class="pic">Pick</span><small>${esc(a.q)}</small></button></li>`).join('')}</ul>
  <h3>Playing now</h3>${now.length ? `<ul class="pc3">${now.map(g => `<li>${g.html}<span><b>${esc(g.n)}</b>${g.t ? `<small>${esc(g.t)}</small>` : ''}</span></li>`).join('')}</ul>` : '<p class="soft">Open any game and mark it as Playing.</p>'}<div class="row">${foot}</div>`;
const sample = () => face({name: 'YourName', sub: 'This could be you', tag: 'Example', stats: [['128', 'games'], ['1,940', 'hours on Steam'], ['36', 'reviews']],
  crowns: [['grand-theft-auto-vice-city', 'Best GTA'], ['elden-ring', 'Best of 2022'], ['red-dead-redemption-2', 'Best of 2018'], ['hades--1', 'Best indie']].map(([s, t]) => ({html: G(s, ''), t})),
  now: [['baldurs-gate-iii', 'Baldur’s Gate III', '86 hours on Steam'], ['counter-strike-2', 'Counter-Strike 2', '412 hours on Steam']].map(([s, n, t]) => ({html: G(s, ''), n, t})), foot: '<button class="btn main" data-join="up">Create my card</button><button class="btn" data-join="in">Log in</button>'});
let run = 0;
async function draw() {
  const me = ++run; await ACC.ready; const u = ACC.user; $('#you').classList.toggle('in', !!u && !u.device);
  if (!u || u.device) { if (me === run) { box.innerHTML = u ? sample().replace(/<button class="btn main" data-join.*$/, '<a class="btn main" href="profile.html">Open my space</a></div>') : sample(); fill(box) } return }
  const [shelf, reviews, champs, steam] = await Promise.all([ACC.shelf(), ACC.reviews({user: u.id, limit: 300}), ACC.champions(), ACC.steam().catch(() => null)]); if (me !== run) return; const go = $('#steam .btn'); if (steam && go.dataset.join) go.outerHTML = '<a class="btn main" href="profile.html#steam">See my Steam games</a>';
  const C = Object.entries(champs || {}).filter(([a, k]) => ARENA.byId[a]?.by[k]).reverse(), P = shelf.filter(g => g.status === 'playing');
  box.innerHTML = face({name: u.name, sub: 'Your player card', stats: [[shelf.length.toLocaleString(), shelf.length === 1 ? 'game' : 'games'], steam ? [STEAM.hours(steam.minutes), 'hours on Steam'] : [C.length, C.length === 1 ? 'champion' : 'champions'], [reviews.length, reviews.length === 1 ? 'review' : 'reviews']],
    crowns: C.slice(0, 4).map(([a, k]) => ({html: ARENA.art(ARENA.byId[a].by[k], 1), t: ARENA.byId[a].q})), open: ['gta', 'all-time', 'protagonists', 'genre-s', 'cod', 'consoles', 'villains', 'genre-r'].filter(i => ARENA.byId[i] && !champs?.[i]).slice(0, Math.max(0, 4 - C.length)).map(i => ARENA.byId[i]), now: P.slice(0, 2).map(g => ({html: `<img src="${igdb(g.cover)}" alt="">`, n: g.name})),
    foot: `<a class="btn main" href="profile.html">Open my profile</a>${steam ? '' : '<button class="btn" data-join="steam">Connect Steam</button>'}`});
}
$('#you').addEventListener('click', async e => { const b = e.target.closest('[data-join]'); if (!b) return; await ACC.ready; const k = b.dataset.join; if (k === 'steam' && ACC.user && !ACC.user.device) return STEAM.connect(b); if (ACC.user) return void (location.href = 'profile.html' + (k === 'steam' ? '#steam' : '')); ACC.login(k === 'in' ? 'in' : 'up') });
$('#flow .fs').innerHTML = STEAM.LOGO; $('#steam [data-join]').insertAdjacentHTML('afterbegin', STEAM.LOGO); fill($('.you2')); ACC.on(() => draw().catch(() => {})); draw().catch(() => { box.innerHTML = sample(); fill(box) });
}
