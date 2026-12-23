{
const s = new URLSearchParams(location.search).get('g') || '', M = $('#game');
const TAG = (L, k) => L?.length ? `<ul class="tags">${L.map(x => `<li style="padding:0;background:none"><a href="games.html?${k}=${encodeURIComponent(x)}">${esc(x)}</a></li>`).join('')}</ul>` : '';
const fact = (t, h) => h ? `<div><dt>${t}</dt><dd>${h}</dd></div>` : '', text = L => (L || []).map(esc).join(', ');
const date = t => t ? new Date(t * 1000).toLocaleDateString(undefined, {year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC'}) : '';
const ring = (v, max, name, sub, c) => `<div><span class="ring" style="--v:${v ? v / max * 100 : 0};--c:${c}">${v || '–'}</span><span><b>${name}</b><small>${sub}</small></span></div>`;
const many = (n, a, b) => n.toLocaleString() + ' ' + (n === 1 ? a : b);
const SITE = u => { const h = new URL(u).hostname.replace(/^www\./, ''); return ({'store.steampowered.com': 'Steam', 'epicgames.com': 'Epic Games', 'store.epicgames.com': 'Epic Games', 'gog.com': 'GOG', 'youtube.com': 'YouTube', 'twitch.tv': 'Twitch', 'x.com': 'X', 'twitter.com': 'X', 'facebook.com': 'Facebook', 'instagram.com': 'Instagram', 'reddit.com': 'Reddit', 'discord.gg': 'Discord', 'discord.com': 'Discord', 'en.wikipedia.org': 'Wikipedia', 'playstation.com': 'PlayStation', 'store.playstation.com': 'PlayStation', 'xbox.com': 'Xbox', 'nintendo.com': 'Nintendo', 'itch.io': 'itch.io', 'play.google.com': 'Google Play', 'apps.apple.com': 'App Store'}[h] || (/fandom|wiki/.test(h) ? 'Wiki' : 'Official site')) };
let G, me, RV = [], LO = [];

async function start() {
  if (!/^[a-z0-9-]{1,200}$/.test(s)) throw new Error('missing');
  const r = await fetch(`data/g/${shard(s)}.json`); if (!r.ok) throw new Error('load'); G = (await r.json())[s]; if (!G) throw new Error('missing');
  me = {game: s, name: G.n, cover: G.c, genres: G.g}; document.title = `${G.n} | GGOAT`;
  const wide = G.art[0] || G.sh[0], soon = G.d * 1000 > Date.now(), in_ = ARENA.list.filter(a => a.items.some(i => i.open === s)).slice(0, 14), ty = G.ty && !/main game/i.test(G.ty) ? G.ty : '';
  M.innerHTML = `<div class="ban ${wide ? '' : 'soft'}"><img src="${igdb(wide || G.c, wide ? '1080p' : 'cover_big')}" alt=""></div>
  <div class="wrap"><div class="top2">
    <div class="cov"><img src="${igdb(G.c, 'cover_big_2x')}" alt="${esc(G.n)} cover"></div>
    <div class="ttl"><h1>${esc(G.n)}</h1><p>${[G.d ? (soon ? 'Coming ' : 'Released ') + date(G.d) : 'No release date yet', G.dev.length ? 'by ' + text(G.dev) : ''].filter(Boolean).join(', ')}${ty ? `. ${esc(ty)}${G.par ? ` of <a href="${gameUrl(G.par[0])}">${esc(G.par[1])}</a>` : ''}` : ''}</p>
      ${stars()}
      <div class="row"><select class="field" id="status" aria-label="Where this game is for you"><option value="">Add to my games</option><option value="want">Want to play</option><option value="playing">Playing</option><option value="played">Played</option><option value="dropped">Dropped</option></select><button class="btn" id="addlist">Add to a list</button><button class="btn" data-do="loadout">Build a loadout</button></div></div>
    <div class="rate"><div id="ours" hidden></div>${ring(G.pl[0], 100, 'Players', G.pl[1] ? many(G.pl[1], 'rating on IGDB', 'ratings on IGDB') : 'Not rated yet', 'var(--gold)')}${ring(G.cr[0], 100, 'Critics', G.cr[1] ? many(G.cr[1], 'critic review', 'critic reviews') : 'No reviews yet', 'var(--sea)')}</div>
  </div>
  <nav class="jump" aria-label="On this page"><a href="#about">About</a>${G.sh.length || G.vid.length ? '<a href="#media">Pictures and trailers</a>' : ''}<a href="#reviews">Reviews</a><a href="#loadouts">Loadouts</a>${in_.length ? '<a href="#arenas">Arenas</a>' : ''}${G.sim.length ? '<a href="#similar">Similar games</a>' : ''}</nav>
  <div class="cols"><div>
    <section id="about"><h2>About</h2><p class="big">${esc(G.a) || 'There is no description yet.'}</p>${G.st && G.st !== G.a ? `<details style="margin-top:14px"><summary class="link">Read the story</summary><p class="big" style="margin-top:8px">${esc(G.st)}</p></details>` : ''}</section>
    ${G.sh.length || G.vid.length ? `<section id="media"><h2>Pictures and trailers</h2><div class="shots" tabindex="0" aria-label="Pictures and trailers">${G.vid.map(([v, n]) => `<button data-video="${esc(v)}" aria-label="Play ${esc(n)}"><img src="https://i.ytimg.com/vi/${esc(v)}/hqdefault.jpg" alt="" loading="lazy"><span class="play"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4l13 8-13 8Z"/></svg></span><small>${esc(n)}</small></button>`).join('')}${G.sh.map((x, i) => `<button data-shot="${i}" aria-label="Open picture ${i + 1}"><img src="${igdb(x, 'screenshot_big')}" alt="${esc(G.n)} screenshot ${i + 1}" loading="lazy"></button>`).join('')}</div></section>` : ''}
    <section id="reviews"><div class="sech"><h2>Reviews</h2><button class="btn small" data-do="review">Write a review</button></div>${SOCIAL.note()}<div class="cards" id="rv" style="margin-top:14px"></div></section>
    <section id="loadouts"><div class="sech"><h2>Loadouts</h2><button class="btn small" data-do="loadout">Build a loadout</button></div><div class="cards" id="lo"></div></section>
    ${in_.length ? `<section id="arenas"><h2>Put it to the test</h2><p class="soft" style="margin-bottom:12px">${esc(G.n)} is a contender in these arenas.</p><ul class="tags">${in_.map(a => `<li style="padding:0;background:none"><a href="./#${a.id}">${esc(a.q)}</a></li>`).join('')}</ul></section>` : ''}
  </div>
  <dl class="facts glass">${fact('Genres', TAG(G.g, 'genre'))}${fact('Platforms', TAG(G.p, 'platform'))}${fact('Themes', TAG(G.t, 'theme'))}${fact('Developer', text(G.dev))}${fact('Publisher', text(G.pub))}${fact(soon ? 'Coming' : 'Release date', date(G.d))}${fact('Ways to play', text(G.m))}${fact('Point of view', text(G.v))}${G.h?.some(Boolean) ? fact('Time to finish', [['Main story', G.h[0]], ['Story and extras', G.h[1]], ['Everything', G.h[2]]].filter(x => x[1]).map(([n, h]) => `<div style="display:flex;justify-content:space-between;gap:12px"><span style="font-weight:400">${n}</span><span>${many(h, 'hour', 'hours')}</span></div>`).join('')) : ''}${fact('Series', text(G.se))}${fact('Engine', text(G.e))}${G.w.length ? fact('Links', `<ul class="tags">${[...new Map(G.w.map(u => [SITE(u), u])).entries()].map(([n, u]) => `<li style="padding:0;background:none"><a href="${esc(u)}" target="_blank" rel="noopener">${n}</a></li>`).join('')}</ul>`) : ''}${fact('Source', `<a href="https://www.igdb.com/games/${s}" target="_blank" rel="noopener">See it on IGDB</a>`)}</dl></div>
  ${G.sim.length ? `<section class="more" id="similar"><h2>Similar games</h2><div class="strip" tabindex="0" aria-label="Similar games">${G.sim.map(([k, n, c, y]) => gameCard({s: k, n, c, y})).join('')}</div></section>` : ''}</div>`;
  $('#status').onchange = async e => { const v = e.target.value; if (!await ACC.need()) { e.target.value = ''; return } try { await ACC.setStatus(me, v); toast(v ? 'Saved to your games.' : 'Removed from your games.') } catch (x) { toast(x.message); refresh() } };
  wireStars();
  $('#addlist').onclick = () => SOCIAL.pickList(me);
  M.addEventListener('click', e => { const b = e.target.closest('[data-do],[data-shot],[data-video]'); if (!b) return; if (b.dataset.do === 'review') SOCIAL.writeReview(me); else if (b.dataset.do === 'loadout') SOCIAL.writeLoadout(me); else if (b.dataset.video) sheet(b.querySelector('small').textContent, `<div class="view"><iframe src="https://www.youtube-nocookie.com/embed/${esc(b.dataset.video)}?autoplay=1" title="Trailer" allow="autoplay; fullscreen; encrypted-media" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`, '1100px').addEventListener('close', e => e.target.replaceChildren(), {once: true}); else shot(+b.dataset.shot) });
  SOCIAL.wire(M, (k, id) => (k === 'review' ? RV : LO).find(r => r.id === id)); ACC.on(refresh); refresh();
}
/* Your rating: five stars in half steps, saved as the score out of 10 of your review, so its words are never touched */
let MINE = null, want = 0, busy = false;
function stars() { return `<div class="rateme"><fieldset class="stars" aria-label="Rate this game out of 10">${[0, 1, 2, 3, 4].map(i => `<span class="st" style="--i:${i}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2.2 3 6.4 7 .9-5.1 4.9 1.3 7L12 18l-6.2 3.4 1.3-7L2 9.5l7-.9Z"/></svg><svg class="on" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2.2 3 6.4 7 .9-5.1 4.9 1.3 7L12 18l-6.2 3.4 1.3-7L2 9.5l7-.9Z"/></svg>${[1, 2].map(h => `<label><input type="radio" name="mystars" value="${i * 2 + h}" aria-label="${i * 2 + h} out of 10"></label>`).join('')}</span>`).join('')}</fieldset><span class="say" id="say">Rate this game</span><button class="link" id="unrate" hidden>Remove</button></div>` }
function paint(v, own) { $('.stars').style.setProperty('--v', v); $('#say').innerHTML = v ? `${own ? 'Your rating ' : ''}<b>${v}/10</b>` : 'Rate this game' }
function showMine() { const v = MINE?.rating || 0; $$('.stars input').forEach(x => x.checked = +x.value === v); $('#unrate').hidden = !v; paint(v, true) }
function wireStars() {
  const F = $('.stars');
  F.onpointerover = e => { const x = e.pointerType === 'mouse' && e.target.closest('label')?.firstChild; if (x) paint(+x.value) };
  F.onpointerleave = () => paint(+($('.stars input:checked')?.value || 0), true);
  F.onchange = async e => {
    want = +e.target.value; paint(want, true); if (busy) return; busy = true;
    try {
      if (!await ACC.need()) return;
      const old = (await ACC.reviews({game: s, user: ACC.user.id}))[0];
      for (let v = 0; v !== want;) { v = want; await ACC.saveReview(me, {rating: v, body: old?.body || '', spoiler: old?.spoiler}) }
      toast('Rating saved.');
    } catch (x) { toast(x.message) } finally { busy = false; refresh() }
  };
  $('#unrate').onclick = async () => {
    if (MINE?.body) return SOCIAL.sure('Remove your rating?', 'Your written review goes with it, and it can’t be brought back.', 'Remove', async () => { await ACC.dropReview(MINE.id); toast('Rating removed.') });
    try { await ACC.dropReview(MINE.id); toast('Rating removed.'); $('.stars input').focus() } catch (x) { toast(x.message) }
  };
}
function shot(i) { const n = G.sh.length; i = (i + n) % n; const d = sheet(`Picture ${i + 1} of ${n}`, `<div class="view"><img src="${igdb(G.sh[i], '1080p')}" alt="${esc(G.n)} screenshot ${i + 1}"></div><div class="row" style="justify-content:center"><button class="btn" data-go="-1">Previous</button><button class="btn" data-go="1">Next</button></div>`, '1400px'); d.onclick = e => { const b = e.target.closest('[data-go]'); if (b) shot(i + +b.dataset.go) }; d.onkeydown = e => { if (e.key === 'ArrowLeft') shot(i - 1); if (e.key === 'ArrowRight') shot(i + 1) } }
const mineNow = async () => { await ACC.ready; /* so we know who is logged in */ return ACC.user ? (await ACC.reviews({game: s, user: ACC.user.id}).catch(() => []))[0] : null };
async function refresh() {
  const fail = id => e => { $(id).innerHTML = `<p class="soft">${esc(e.message)}</p>`; return null };
  const [st, sc, a, b, my] = await Promise.all([ACC.status(s).catch(() => ''), ACC.score(s).catch(() => null), ACC.reviews({game: s}).catch(fail('#rv')), ACC.loadouts({game: s}).catch(fail('#lo')), mineNow()]);
  $('#status').value = st; $('#status').options[0].textContent = st ? 'Remove from my games' : 'Add to my games';
  if (!busy) { MINE = my || null; showMine() }
  const o = $('#ours'); o.hidden = !sc; if (sc) o.outerHTML = ring(sc.score, 10, 'GGOAT players', many(sc.reviews, 'rating here', 'ratings here'), 'var(--coral)').replace('<div>', '<div id="ours">');
  if (a) { RV = a; $('#rv').innerHTML = a.map(r => SOCIAL.review(r)).join('') || '<p class="soft">Nobody has reviewed this yet. Yours could be the first.</p>'; $$('[data-do=review]').forEach(x => x.textContent = my?.body ? 'Edit my review' : 'Write a review') }
  if (b) { LO = b; $('#lo').innerHTML = b.map(r => SOCIAL.loadout(r)).join('') || '<p class="soft">No loadouts yet. Share the setup you play with.</p>' }
}
start().catch(e => { console.error(e); M.innerHTML = `<div class="wrap page"><div class="none glass"><p>${e.message === 'missing' ? 'That game isn’t in the library. It may be spelled differently.' : 'The game didn’t load. Check your connection and try again.'}</p><a class="btn main" href="games.html">Browse all games</a></div></div>` });
}
