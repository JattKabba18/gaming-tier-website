{
const s = new URLSearchParams(location.search).get('g') || '', M = $('#game');
const TAG = (L, k) => L?.length ? `<ul class="tags">${L.map(x => `<li style="padding:0;background:none"><a href="games.html?${k}=${encodeURIComponent(x)}">${esc(x)}</a></li>`).join('')}</ul>` : '';
const fact = (t, h) => h ? `<div><dt>${t}</dt><dd>${h}</dd></div>` : '', text = L => (L || []).map(esc).join(', ');
const date = t => t ? new Date(t * 1000).toLocaleDateString(undefined, {year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC'}) : '';
const ring = (v, max, name, sub, c) => `<div><span class="ring" style="--v:${v ? v / max * 100 : 0};--c:${c}">${v || '–'}</span><span><b>${name}</b><small>${sub}</small></span></div>`;
const many = (n, a, b) => n.toLocaleString() + ' ' + (n === 1 ? a : b);
const SITE = u => { const h = new URL(u).hostname.replace(/^www\./, ''); return ({'store.steampowered.com': 'Steam', 'epicgames.com': 'Epic Games', 'store.epicgames.com': 'Epic Games', 'gog.com': 'GOG', 'youtube.com': 'YouTube', 'twitch.tv': 'Twitch', 'x.com': 'X', 'twitter.com': 'X', 'facebook.com': 'Facebook', 'instagram.com': 'Instagram', 'reddit.com': 'Reddit', 'discord.gg': 'Discord', 'discord.com': 'Discord', 'en.wikipedia.org': 'Wikipedia', 'playstation.com': 'PlayStation', 'store.playstation.com': 'PlayStation', 'xbox.com': 'Xbox', 'nintendo.com': 'Nintendo', 'itch.io': 'itch.io', 'play.google.com': 'Google Play', 'apps.apple.com': 'App Store'}[h] || (/fandom|wiki/.test(h) ? 'Wiki' : 'Official site')) };
let G, me, RV = [], LO = [];
/* the day counts from midnight where the visitor is */
const local = t => { const d = new Date(t * 1000); return +new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) };
const isSoon = () => G.d && local(G.d) > Date.now(), when = () => G.dh || date(G.d);
function clock() {
  if (!G.d) return '<div class="count glass"><p><b>No release date yet</b></p></div>';
  if (isSoon()) return G.dh ? `<div class="count glass"><p><b>Expected ${esc(G.dh)}</b><span>The exact day hasn’t been announced.</span></p></div>` : `<div class="count glass" id="count"><p><b>Out on</b><span>${date(G.d)}</span></p><div role="timer" aria-label="Time left until ${date(G.d)}">${['days', 'hours', 'minutes', 'seconds'].map(x => `<span><b data-t="${x}">0</b><small>${x}</small></span>`).join('')}</div></div>`;
  const a = new Date(local(G.d)), n = new Date(), days = Math.floor((n - a) / 864e5), mon = (n.getFullYear() - a.getFullYear()) * 12 + n.getMonth() - a.getMonth() - (n.getDate() < a.getDate()), ago = mon >= 12 ? many(Math.floor(mon / 12), 'year', 'years') : mon >= 1 ? many(mon, 'month', 'months') : many(days, 'day', 'days');
  return `<div class="count glass"><p><b>Out now</b><span>${G.dh ? 'Released ' + esc(G.dh) : days < 1 ? 'Released today' : `Released ${ago} ago`}</span></p></div>`;
}
function tick() { const e = $('#count'); if (!e) return; const s = Math.max(0, Math.ceil((local(G.d) - Date.now()) / 1000)); if (!s) { e.outerHTML = clock(); showAdd(); REMIND.check(); return } for (const [k, v] of Object.entries({days: Math.floor(s / 86400), hours: Math.floor(s / 3600) % 24, minutes: Math.floor(s / 60) % 60, seconds: s % 60})) { const b = $(`[data-t=${k}]`, e), x = k === 'days' ? v.toLocaleString() : String(v).padStart(2, '0'); if (b.textContent !== x) b.textContent = x } setTimeout(tick, 1000 - Date.now() % 1000 + 5) }
/* not out yet: a wishlist button. Out: the my games menu. "Add to my games" is only the closed label, never a choice */
let ST = '';
const adder = () => !G.d || isSoon() ? `<button class="btn ${ST === 'want' ? '' : 'main'}" id="wish" aria-pressed="${ST === 'want'}">${ST === 'want' ? 'On your wishlist' : 'Add to wishlist'}</button><button class="btn${REMIND.has(s) ? ' on' : ''}" id="remind" aria-pressed="${REMIND.has(s)}">${REMIND.has(s) ? 'Reminder on' : 'Remind me'}</button>`
  : `<select class="field" id="status" aria-label="Add to my games">${ST ? '' : '<option value="" hidden disabled selected>Add to my games</option>'}${[['want', 'Wishlist'], ['playing', 'Playing'], ['played', 'Played'], ['dropped', 'Dropped']].map(([k, v]) => `<option value="${k}"${k === ST ? ' selected' : ''}>${v}</option>`).join('')}${ST ? '<option value="-">Remove from my games</option>' : ''}</select>`;
const showAdd = () => { const e = $('#mine'), had = e.contains(document.activeElement); e.innerHTML = adder(); if (had) e.firstElementChild.focus() };
async function put(v) {
  if (!await ACC.need()) return showAdd();
  const old = ST; ST = v; showAdd();
  try { await ACC.setStatus(me, v); toast(v === 'want' ? 'Added to your wishlist.' : v ? 'Saved to your games.' : old === 'want' ? 'Removed from your wishlist.' : 'Removed from your games.') } catch (x) { ST = old; showAdd(); toast(x.message) }
}
/* stores we have a link for, then a search in the other stores this game's consoles use */
function shops() {
  const L = G.buy || [], has = n => L.some(x => x[0] === n), on = re => (G.p || []).some(p => re.test(p)), q = encodeURIComponent(G.n), more = [];
  if (on(/^PC$/) && !L.some(x => /^(Steam|Epic|GOG|Xbox|itch)/.test(x[0]))) more.push(['Steam', 'https://store.steampowered.com/search/?term=' + q]);
  if (on(/^PS[45]$/) && !has('PlayStation Store')) more.push(['PlayStation Store', 'https://store.playstation.com/search/' + q]);
  if (on(/^Xbox (One|Series)/) && !has('Xbox')) more.push(['Xbox', 'https://www.xbox.com/search?q=' + q]);
  if (on(/^Switch/) && !has('Nintendo eShop')) more.push(['Nintendo eShop', 'https://www.nintendo.com/us/search/#q=' + q]);
  const a = ([n, u], t) => `<a class="shop glass" href="${esc(u)}" target="_blank" rel="noopener"><b>${esc(n)}</b><small>${t}</small></a>`;
  return `<section id="buy"><h2>Where to play or buy</h2>${L.length || more.length ? `<div class="shops">${L.map(x => a(x, isSoon() ? 'See its page' : 'Open the store page')).join('')}${more.map(x => a(x, 'Search for it there')).join('')}</div>` : '<p class="soft">We couldn’t find an online store for this one. Older games often turn up second-hand.</p>'}</section>`;
}
const ORG = {ESRB: ['ESRB', 'North America'], PEGI: ['PEGI', 'Europe'], USK: ['USK', 'Germany'], CERO: ['CERO', 'Japan'], ACB: ['ACB', 'Australia'], GRAC: ['GRAC', 'South Korea'], CLASS_IND: ['ClassInd', 'Brazil']};
const MEAN = {ESRB: {EC: 'Early childhood', E: 'Everyone', 'E10+': 'Everyone 10 and up', E10: 'Everyone 10 and up', T: 'Teen, 13 and up', M: 'Mature, 17 and up', AO: 'Adults only', RP: 'Rating pending'}, CERO: {A: 'All ages', B: '12 and up', C: '15 and up', D: '17 and up', Z: '18 and up only'}, ACB: {G: 'General', PG: 'Parental guidance', M: 'Mature', 'MA 15+': '15 and up', 'R 18+': '18 and up', RC: 'Refused classification'}};
const WORD = {Three: 3, Seven: 7, Ten: 10, Twelve: 12, Fourteen: 14, Fifteen: 15, Sixteen: 16, Eighteen: 18};
function ages() {
  if (!G.age) return '';
  return `<section id="ages"><h2>Age ratings</h2><ul class="ages">${G.age.map(([o, v, why]) => { v = String(WORD[v] || v).replace(/^(ACB|CERO|USK|GRAC|PEGI|ESRB)[ _]/i, '').replace(/_/g, ' '); const m = MEAN[o]?.[v] || MEAN[o]?.[v.toUpperCase()] || (/^\d+$/.test(v) ? (v === '0' ? 'All ages' : v + ' and up') : ''); return `<li class="glass"><span class="agev">${esc(v)}</span><span><b>${ORG[o][0]}</b><small>${ORG[o][1]}${m ? ', ' + m.replace(/^[A-Z](?=[a-z])/, c => c.toLowerCase()) : ''}</small>${why?.length ? `<small>${esc(why.join(', '))}</small>` : ''}</span></li>` }).join('')}</ul></section>`;
}
function langs() {
  if (!G.lang) return '';
  const y = (n, b, t) => `<td>${n & b ? `<span class="yes" aria-label="Yes">✓</span>` : `<span class="no" aria-label="No">–</span>`}</td>`, any = G.lang.some(x => x[1]);
  return `<section id="langs"><h2>Languages</h2>${any ? `<div class="ltab glass"><table><thead><tr><th scope="col">Language</th><th scope="col">Menus</th><th scope="col">Voices</th><th scope="col">Subtitles</th></tr></thead><tbody>${G.lang.map(([n, b]) => `<tr><th scope="row">${esc(n)}</th>${y(b, 1)}${y(b, 2)}${y(b, 4)}</tr>`).join('')}</tbody></table></div>` : `<ul class="tags">${G.lang.map(x => `<li>${esc(x[0])}</li>`).join('')}</ul>`}</section>`;
}
const SHOP = /steampowered|epicgames|gog\.com|store\.playstation|microsoft\.com|apps\.apple|itunes|play\.google|itch\.io/;

/* a game someone has on Steam that we have no page for: a page made from Steam's own numbers */
async function fromSteam(id, who) {
  await ACC.ready; const u = who && ACC.cloud ? await ACC.profile(who) : null, hub = STEAM.HUBS[id], S = who ? u && await ACC.steam(u.id).catch(() => null) : ACC.user && await ACC.steam().catch(() => null), g = (S?.games || []).find(x => x[0] === id), mine = !who || u?.id === ACC.user?.id; if (!g && !hub) throw new Error('missing');
  const n = hub?.name || g[1], lib = hub ? await library().catch(() => null) : null, L = lib ? hub.games.map(k => lib.by.get(k)).filter((x, i, a) => x && a.findIndex(y => y?.n === x.n) === i) : []; document.title = `${n} | KaaTia`;
  const draw = r => { M.innerHTML = `<div class="ban"><img src="${STEAM.art(id, 'library_hero')}" alt="" onerror="this.src='${STEAM.art(id)}'"></div><div class="wrap"><div class="top2 st2"><div class="cov"><img src="${STEAM.art(id)}" alt="${esc(n)} cover" onerror="this.remove()"></div><div class="ttl"><h1>${esc(n)}</h1><p>${hub ? 'Steam keeps these games under one entry, so your hours in them are added together.' : 'This one isn’t in our library yet, so what you see here comes from Steam.'}</p><div class="row">${g && mine ? '<a class="btn main" href="profile.html#steam">Back to my Steam games</a>' : who ? `<a class="btn main" href="profile.html?u=${encodeURIComponent(who)}#steam">Back to ${esc(u?.username || who)}</a>` : ''}<a class="btn" href="https://store.steampowered.com/app/${id}" target="_blank" rel="noopener">See it on Steam</a></div></div></div>
  <section id="yours" class="glass">${g ? `<div class="yt"><h2>${mine ? 'Your time' : esc(u.username) + '’s time'}</h2><p class="tot"><b>${g[2] ? STEAM.hours(g[2]) : 0}</b> hours</p></div><div class="yf"><div><h3><i class="pf steam">Steam</i></h3><p><b>${g[2] ? STEAM.time(g[2]) : 'Not played yet'}</b><small>${g[3] ? STEAM.time(g[3]) + ' in the last two weeks' : 'Not played in the last two weeks'}</small></p>${mine && r?.possible ? `<div class="ach"><span>${r.earned} of ${r.possible} achievements</span><span class="bar1" role="img" aria-label="${Math.round(r.earned / r.possible * 100)}% done"><i style="width:${r.earned / r.possible * 100}%"></i></span></div>` : ''}</div>${mine && r?.last?.length ? `<div class="lat"><h3>Latest achievements</h3><ul>${r.last.map(a => `<li><b>${esc(a.name)}</b>${a.about ? `<small>${esc(a.about)}</small>` : ''}</li>`).join('')}</ul></div>` : ''}</div>` : ''}<p class="from" style="margin:0">${STEAM.LOGO}<span>${r?.playing ? `<b>${r.playing.toLocaleString()}</b> people are playing this on Steam right now. ` : ''}Data retrieved from Steam${g ? ', updated ' + new Date(S.synced).toLocaleDateString(undefined, {month: 'long', day: 'numeric'}) : ''}.</span></p></section>
  ${L.length ? `<section class="more"><h2>The games inside</h2><div class="shelf">${L.map(x => gameCard(x)).join('')}</div></section>` : ''}</div>` };
  draw(); if (ACC.user) ACC.steamGame([id]).then(draw).catch(() => {});
}
async function start() {
  const app = new URLSearchParams(location.search).get('steam'); if (/^\d{1,8}$/.test(app || '')) return fromSteam(+app, new URLSearchParams(location.search).get('u'));
  if (!/^[a-z0-9-]{1,200}$/.test(s)) throw new Error('missing');
  const r = await fetch(`data/g/${shard(s)}.json`); if (!r.ok) throw new Error('load'); G = (await r.json())[s]; if (!G) throw new Error('missing');
  me = {game: s, name: G.n, cover: G.c, genres: G.g}; document.title = `${G.n} | KaaTia`;
  const KW = kitsFor({...me, themes: G.t || []}).word, build = KW === 'setup' ? 'Share your setup' : 'Build a loadout', wide = G.art[0] || G.sh[0], soon = isSoon(), in_ = ARENA.list.filter(a => a.items.some(i => i.open === s)).slice(0, 14), ty = G.ty && !/main game/i.test(G.ty) ? G.ty : '';
  M.innerHTML = `<div class="ban ${wide ? '' : 'soft'}"><img src="${igdb(wide || G.c, wide ? '1080p' : 'cover_big')}" alt=""></div>
  <div class="wrap">${clock()}<div class="top2">
    <div class="cov"><img src="${igdb(G.c, 'cover_big_2x')}" alt="${esc(G.n)} cover"></div>
    <div class="ttl"><h1>${esc(G.n)}</h1><p>${[G.d ? (soon ? 'Coming ' : 'Released ') + esc(when()) : 'No release date yet', G.dev.length ? 'by ' + text(G.dev) : ''].filter(Boolean).join(', ')}${ty ? `. ${esc(ty)}${G.par ? ` of <a href="${gameUrl(G.par[0])}">${esc(G.par[1])}</a>` : ''}` : ''}</p>
      ${stars()}
      <div class="row"><span id="mine" style="display:contents">${adder()}</span><button class="btn" id="addlist">Add to a list</button><button class="btn" data-do="loadout">${build}</button>${soon ? '' : `<a class="btn" href="quiz.html?g=${encodeURIComponent(s)}">Take the quiz</a>`}</div></div>
    <div class="rate"><div id="ours" hidden></div>${ring(G.pl[0], 100, 'Players', G.pl[1] ? many(G.pl[1], 'rating on IGDB', 'ratings on IGDB') : 'Not rated yet', 'var(--gold)')}${ring(G.cr[0], 100, 'Critics', G.cr[1] ? many(G.cr[1], 'critic review', 'critic reviews') : 'No reviews yet', 'var(--sea)')}</div>
  </div>
  <section id="yours" class="glass" hidden></section>
  <nav class="jump" aria-label="On this page"><a href="#about">About</a><a href="#buy">Where to buy</a>${G.sh.length || G.vid.length ? '<a href="#media">Pictures and trailers</a>' : ''}${G.age ? '<a href="#ages">Age ratings</a>' : ''}${G.lang ? '<a href="#langs">Languages</a>' : ''}<a href="#reviews">Reviews</a><a href="#loadouts">${KW === 'setup' ? 'Setups' : 'Loadouts'}</a>${in_.length ? '<a href="#arenas">Arenas</a>' : ''}${G.sim.length ? '<a href="#similar">Similar games</a>' : ''}</nav>
  <div class="cols"><div>
    <section id="about"><h2>About</h2><p class="big">${esc(G.a) || 'There is no description yet.'}</p>${G.st && G.st !== G.a ? `<p class="big" id="story" style="margin-top:14px" tabindex="-1" hidden>${esc(G.st)}</p><button class="link" id="tell" aria-expanded="false" aria-controls="story" style="margin-top:14px">Read the story</button>` : ''}</section>
    ${shops()}
    ${G.sh.length || G.vid.length ? `<section id="media"><h2>Pictures and trailers</h2><div class="shots" tabindex="0" aria-label="Pictures and trailers">${G.vid.map(([v, n]) => `<button data-video="${esc(v)}" aria-label="Play ${esc(n)}"><img src="https://i.ytimg.com/vi/${esc(v)}/hqdefault.jpg" alt="" loading="lazy"><span class="play"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4l13 8-13 8Z"/></svg></span><small>${esc(n)}</small></button>`).join('')}${G.sh.map((x, i) => `<button data-shot="${i}" aria-label="Open picture ${i + 1}"><img src="${igdb(x, 'screenshot_big')}" alt="${esc(G.n)} screenshot ${i + 1}" loading="lazy"></button>`).join('')}</div></section>` : ''}
    ${ages()}${langs()}
    <section id="reviews"><div class="sech"><h2>Reviews</h2><button class="btn small" data-do="review">Write a review</button></div>${SOCIAL.note()}<div class="cards" id="rv" style="margin-top:14px"></div></section>
    <section id="loadouts"><div class="sech"><h2>${KW === 'setup' ? 'Setups' : 'Loadouts'}</h2><button class="btn small" data-do="loadout">${build}</button></div><div class="cards" id="lo"></div></section>
    ${in_.length ? `<section id="arenas"><h2>Put it to the test</h2><p class="soft" style="margin-bottom:12px">${esc(G.n)} is a contender in these arenas.</p><ul class="tags">${in_.map(a => `<li style="padding:0;background:none"><a href="arenas.html#${a.id}">${esc(a.q)}</a></li>`).join('')}</ul></section>` : ''}
  </div>
  <dl class="facts glass">${fact('Genres', TAG(G.g, 'genre'))}${fact('Platforms', TAG(G.p, 'platform'))}${fact('Themes', TAG(G.t, 'theme'))}${fact('Developer', text(G.dev))}${fact('Publisher', text(G.pub))}${fact(soon ? 'Coming' : 'Release date', esc(when()))}${fact('Ways to play', text(G.m))}${fact('Point of view', text(G.v))}${G.h?.some(Boolean) ? fact('Time to finish', [['Main story', G.h[0]], ['Story and extras', G.h[1]], ['Everything', G.h[2]]].filter(x => x[1]).map(([n, h]) => `<div style="display:flex;justify-content:space-between;gap:12px"><span style="font-weight:400">${n}</span><span>${many(h, 'hour', 'hours')}</span></div>`).join('')) : ''}${fact('Series', text(G.se))}${fact('Engine', text(G.e))}${G.w.some(u => !SHOP.test(u)) ? fact('Links', `<ul class="tags">${[...new Map(G.w.filter(u => !SHOP.test(u)).map(u => [SITE(u), u])).entries()].map(([n, u]) => `<li style="padding:0;background:none"><a href="${esc(u)}" target="_blank" rel="noopener">${n}</a></li>`).join('')}</ul>`) : ''}${fact('Source', `<a href="https://www.igdb.com/games/${s}" target="_blank" rel="noopener">See it on IGDB</a>`)}</dl></div>
  ${G.sim.length ? `<section class="more" id="similar"><h2>Similar games</h2><div class="strip" tabindex="0" aria-label="Similar games">${G.sim.map(([k, n, c, y]) => gameCard({s: k, n, c, y})).join('')}</div></section>` : ''}</div>`;
  $('#mine').onchange = e => put(e.target.value === '-' ? '' : e.target.value); $('#mine').onclick = e => { if (e.target.closest('#wish')) put(ST === 'want' ? '' : 'want'); if (e.target.closest('#remind')) { if (REMIND.has(s)) { REMIND.off(s); toast('Reminder turned off.') } else REMIND.on(s, G).then(showAdd); showAdd() } };
  tick(); wireStars();
  const T = $('#tell'); if (T) T.onclick = () => { const p = $('#story'), open = p.hidden; p.hidden = !open; T.textContent = open ? 'Show less' : 'Read the story'; T.setAttribute('aria-expanded', open); if (!open && $('#about').getBoundingClientRect().top < 0) $('#about').scrollIntoView({block: 'start'}) };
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
  ACC.ready.then(() => PLAT.onGame($('#yours'), s, G)).catch(e => console.error(e));
  const fail = id => e => { $(id).innerHTML = `<p class="soft">${esc(e.message)}</p>`; return null };
  const [st, sc, a, b, my] = await Promise.all([ACC.status(s).catch(() => ''), ACC.score(s).catch(() => null), ACC.reviews({game: s}).catch(fail('#rv')), ACC.loadouts({game: s}).catch(fail('#lo')), mineNow()]);
  ST = st || ''; showAdd();
  if (!busy) { MINE = my || null; showMine() }
  const o = $('#ours'); o.hidden = !sc; if (sc) o.outerHTML = ring(sc.score, 10, 'KaaTia players', many(sc.reviews, 'rating here', 'ratings here'), 'var(--coral)').replace('<div>', '<div id="ours">');
  if (a) { RV = a; $('#rv').innerHTML = a.map(r => SOCIAL.review(r)).join('') || '<p class="soft">Nobody has reviewed this yet. Yours could be the first.</p>'; $$('[data-do=review]').forEach(x => x.textContent = my?.body ? 'Edit my review' : 'Write a review') }
  if (b) { LO = b; $('#lo').innerHTML = b.map(r => SOCIAL.loadout(r)).join('') || '<p class="soft">Nobody has shared how they play this yet. Yours could be the first.</p>' }
}
start().catch(e => { console.error(e); M.innerHTML = `<div class="wrap page"><div class="none glass"><p>${e.message === 'missing' ? 'That game isn’t in the library. It may be spelled differently.' : 'The game didn’t load. Check your connection and try again.'}</p><a class="btn main" href="games.html">Browse all games</a></div></div>` });
}
