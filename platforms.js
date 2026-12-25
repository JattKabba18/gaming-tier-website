/* Every platform someone plays on, put together: linked accounts (Steam, Xbox) and hours typed in by hand.
   The same game on two platforms becomes one entry, and each number keeps the name of the platform it came from. */
{
const NAME = {steam: 'Steam', xbox: 'Xbox', playstation: 'PlayStation', nintendo: 'Nintendo', epic: 'Epic Games', gog: 'GOG', battlenet: 'Battle.net', riot: 'Riot Games', ea: 'EA app', ubisoft: 'Ubisoft Connect', mobile: 'Phone or tablet', other: 'Another platform'};
const SHORT = {...NAME, epic: 'Epic', riot: 'Riot', ubisoft: 'Ubisoft', ea: 'EA', mobile: 'Mobile', other: 'Other'};
const XBOX = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4.102 21.033C6.211 22.881 8.977 24 12 24c3.026 0 5.789-1.119 7.902-2.967 1.877-1.912-4.316-8.709-7.902-11.417-3.582 2.708-9.779 9.505-7.898 11.417zm11.16-14.406c2.5 2.961 7.484 10.313 6.076 12.912C23.002 17.48 24 14.861 24 12.004c0-3.34-1.365-6.362-3.57-8.536 0 0-.027-.022-.082-.042-.063-.022-.152-.045-.281-.045-.592 0-1.985.434-4.805 3.246zM3.654 3.426c-.057.02-.082.041-.086.042C1.365 5.642 0 8.664 0 12.004c0 2.854.998 5.473 2.661 7.533-1.401-2.605 3.579-9.951 6.08-12.91-2.82-2.813-4.216-3.245-4.806-3.245-.131 0-.223.021-.281.046v-.002zM12 3.551S9.055 1.828 6.755 1.746c-.903-.033-1.454.295-1.521.339C7.379.646 9.659 0 11.984 0H12c2.334 0 4.605.646 6.766 2.085-.068-.046-.615-.372-1.52-.339C14.946 1.828 12 3.545 12 3.545v.006z"/></svg>', logo = p => p === 'steam' ? STEAM.LOGO : p === 'xbox' ? XBOX : '';
const TAGS = [['playstation', 'PlayStation', 'Online ID'], ['nintendo', 'Nintendo', 'Friend code'], ['epic', 'Epic Games', 'Display name'], ['battlenet', 'Battle.net', 'BattleTag'], ['riot', 'Riot Games', 'Riot ID'], ['xbox', 'Xbox', 'Gamertag'], ['ea', 'EA', 'EA ID'], ['ubisoft', 'Ubisoft Connect', 'Ubisoft username'], ['gog', 'GOG', 'GOG username']];
const ago = d => { const n = Math.floor((Date.now() - Date.parse(d)) / 864e5); return n < 1 ? 'today' : n === 1 ? 'yesterday' : n < 45 ? n + ' days ago' : new Date(d).toLocaleDateString(undefined, {year: 'numeric', month: 'short', day: 'numeric'}) };
const and = L => L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' and ' + L.at(-1), many = (n, a, b) => `${n.toLocaleString()} ${n === 1 ? a : b}`, sum = (L, k) => L.reduce((t, x) => t + (x[k] || 0), 0);

/* names written differently on each platform become the same word: "HALO: Infinite (Xbox Series X|S)" and "Halo Infinite" */
const same = s => { s = String(s).replace(/[™®©]/g, '').replace(/^(.+?), (The|A|An)\b/, '$2 $1').replace(/[([](xbox|windows|pc|game preview|playstation)[^)\]]*[)\]]/gi, ' ').replace(/\s*[-–:]?\s*(for )?(xbox (one|360|series x\s*[|/]\s*s)|xbox|windows( 1[01])?)( edition| version)?\s*$/i, ''); return slug(s).replace(/^the-/, '') };
let ixP; const index = async () => { const lib = await library(); return ixP ??= (() => { const M = new Map(); for (const g of lib.games) { const k = same(g.n); if (k) M.has(k) ? M.get(k).push(g) : M.set(k, [g]) } for (const L of M.values()) L.sort((a, b) => (a.t || 9e9) - (b.t || 9e9)); return M })() };
/* two games can share a name (a remake, say): old consoles get the oldest, the rest the newest that is out */
const byName = (ix, x) => { const L = ix.get(same(x.name)) || ix.get(same(x.name.replace(/[\s:–-]+(the )?(complete|steam|gold|goty|game of the year|ultimate|deluxe) edition$/i, ''))); return !L ? null : x.kind === 'Xbox 360' ? L[0] : L.filter(g => g.t && g.t * 1000 < Date.now()).at(-1) || L.at(-1) };

/* the library can hold a game and its re-release under one name. Within ten years of each other they count as one game, the best known; a later remake stays apart */
/* Steam ids the game database doesn't have */
const FIX = {212910: 'call-of-duty-black-ops-ii'};
const canon = (ix, g) => g && (ix.get(same(g.n)) || []).filter(x => x.t && g.t && Math.abs(x.t - g.t) < 10 * 31557600).sort((a, b) => b.v - a.v)[0] || g;

const P = window.PLAT = {logo, NAME, SHORT, TAGS,
  /* gives the page here for a game on any platform, or nothing */
  async finder() { const [map, lib, ix] = await Promise.all([STEAM.ids(), library(), index()]); return x => STEAM.HUBS[x.app] ? null : canon(ix, lib.by.get(map[x.app] || FIX[x.app]) || byName(ix, x)) },
  async load(user) { const [steam, links, hours, tags] = await Promise.all([ACC.steam(user).catch(() => null), ACC.links(user).catch(() => []), ACC.hours(user).catch(() => []), ACC.tags(user).catch(() => ({}))]); return {steam, xbox: links.find(l => l.platform === 'xbox'), hours, tags} },
  any: S => !!(S && (S.steam?.games?.length || S.xbox?.games?.length || S.hours?.length)),
  /* one entry for each game: {key, slug, name, cover, from: [{p, minutes, recent, earned, possible, last, kind, typed}]} */
  async merge(S) {
    if (S.all) return S.all;
    const [find, lib, ix] = await Promise.all([P.finder(), library(), index()]), M = new Map();
    const put = (x, g) => {
      const key = g ? g.s : STEAM.HUBS[x.app] ? 'hub:' + x.app : 'x:' + (same(x.name) || x.name); let e = M.get(key); if (!e) M.set(key, e = {key, slug: g?.s, name: g?.n || x.name, cover: g?.c, app: x.app, from: []}); e.app ??= x.app;
      const was = e.from.find(f => f.p === x.p); if (!was) return void e.from.push(x); if (x.typed && !was.typed) return; /* what the platform says counts, not what was typed in */
      for (const k of ['minutes', 'recent', 'earned', 'possible']) if (x[k] !== null) was[k] = (was[k] || 0) + x[k]; if (x.last > (was.last || '')) was.last = x.last;
    };
    for (const g of S.steam?.games || []) { const x = {p: 'steam', app: g[0], name: STEAM.HUBS[g[0]]?.name || g[1], minutes: g[2], recent: g[3], earned: null, possible: null, last: ''}; put(x, find(x)) }
    for (const g of S.xbox?.games || []) { const x = {p: 'xbox', name: String(g[1]), minutes: g[2], recent: g[3], earned: g[4], possible: g[5], last: g[6] || '', kind: g[7] || ''}; put(x, find(x)) }
    for (const h of S.hours || []) put({p: h.platform, name: h.name, minutes: h.minutes, recent: null, earned: null, possible: null, last: '', typed: 1}, canon(ix, lib.by.get(h.game)) || {s: h.game, n: h.name, c: h.cover, t: 0});
    const A = [...M.values()]; for (const e of A) { e.minutes = sum(e.from, 'minutes'); e.earned = sum(e.from, 'earned'); e.last = e.from.map(f => f.last || '').sort().at(-1) } A.sort((a, b) => b.minutes - a.minutes || b.earned - a.earned || (a.name < b.name ? -1 : 1)); return S.all = A;
  },
  chip: f => `<i class="pf ${f.p}">${SHORT[f.p]}${f.minutes ? ' ' + STEAM.hours(f.minutes) + ' h' : f.earned ? ` ${f.earned}${f.possible ? '/' + f.possible : ''}` : ''}</i>`,
  card(e) {
    const img = e.cover ? igdb(e.cover) : e.app ? STEAM.art(e.app) : '', href = e.slug ? gameUrl(e.slug) : e.app ? STEAM.page(e.app) : '', t = e.minutes ? STEAM.time(e.minutes) : e.earned ? many(e.earned, 'achievement', 'achievements') : 'Not played';
    return `<${href ? `a href="${esc(href)}"` : 'div'} class="gc"><span class="pic"><em>${esc(e.name)}</em>${img ? `<img src="${esc(img)}" alt="" loading="lazy" onerror="this.remove()">` : ''}</span><span><b>${esc(e.name)}</b><span class="by"><span class="hr">${t}</span></span><span class="pfs">${e.from.map(P.chip).join('')}</span></span></${href ? 'a' : 'div'}>`;
  },

  /* the "All platforms" section, and the one for Xbox (only = that platform) */
  view: {p: '', q: '', rows: 3},
  async draw(B, S, mine, only) {
    const l = only && S[only], V = P.view; if (only && !l) return P.connect(B, S, mine); if (V.only !== only) Object.assign(V, {only, p: '', q: '', rows: 3});
    B.innerHTML = '<p class="soft">Putting your games together</p>'; let A; try { A = await P.merge(S) } catch (e) { B.innerHTML = `<div class="none glass"><p>${esc(e.message)}</p></div>`; return } if (!B.isConnected) return;
    const has = p => A.filter(e => e.from.some(f => f.p === p)), T = [...new Set(A.flatMap(e => e.from.map(f => f.p)))], L = only ? has(only) : A, from = only ? L.flatMap(e => e.from.filter(f => f.p === only)) : L.flatMap(e => e.from), got = sum(from, 'earned'), time = sum(from, 'minutes'), both = A.filter(e => e.from.length > 1).length;
    if (only) L.sort((a, b) => { const x = e => e.from.find(f => f.p === only); return (x(b).minutes || 0) - (x(a).minutes || 0) || (x(b).earned || 0) - (x(a).earned || 0) });
    const nums = [[L.length.toLocaleString(), L.length === 1 ? 'game' : 'games'], ...(time ? [[STEAM.hours(time), 'hours played']] : []), ...(got ? [[got.toLocaleString(), 'achievements' + (only ? '' : ' outside Steam')]] : []), ...(only === 'xbox' && l.points ? [[l.points.toLocaleString(), 'gamerscore']] : []), ...(!only && both ? [[both, both === 1 ? 'game on two or more platforms' : 'games on two or more platforms']] : [])];
    B.innerHTML = `<div class="sthead glass">${only ? (l.avatar ? `<img src="${esc(l.avatar)}" alt="" width="72" height="72">` : avatar(l.name || '?')) + `<div><h2>${esc(l.name)}</h2><p class="soft">${NAME[only]}, updated ${ago(l.synced)}</p></div>` : `<div><h2>Everything in one place</h2><p class="soft">${A.length ? `From ${esc(and(T.map(p => NAME[p])))}. A game you have twice shows once.` : 'Your games from every platform, without duplicates.'}</p></div>`}<dl>${A.length || only ? nums.map(([n, t]) => `<div><dt>${t}</dt><dd>${n}</dd></div>`).join('') : ''}</dl></div>
    ${mine ? `<div class="bar2"><div class="row">${only ? `${L.length ? `<button class="btn main" data-plat="add" data-p="${only}">Add to my games</button>` : ''}<button class="btn" data-plat="sync" data-p="${only}">Refresh</button><button class="btn" data-plat="show" data-p="${only}">${l.shown ? 'Hide from others' : 'Show on my profile'}</button><button class="btn" data-plat="off" data-p="${only}">Disconnect</button>` : `<button class="btn main" data-plat="hand">Add hours by hand</button><a class="btn" href="#connect" data-tab="connect">Connect a platform</a>`}</div>${only && !l.shown ? '<p class="soft">Only you can see this.</p>' : ''}</div>` : ''}
    ${!L.length ? `<div class="none glass"><p>${only && l.hidden ? `${NAME[only]} is keeping these games private.` : mine && !only ? 'Connect Steam or Xbox, or add hours by hand for any other platform.' : 'No games here yet.'}</p></div>` : `<div class="bar2">${only || T.length < 2 ? '<span></span>' : `<div class="tabs" role="group" aria-label="Platform">${[['', 'All', A.length], ...T.map(p => [p, NAME[p], has(p).length])].map(([k, n, c]) => `<button data-plat="p" data-p="${k}" aria-pressed="${k === V.p}">${n} ${c.toLocaleString()}</button>`).join('')}</div>`}<input class="field find" type="search" placeholder="Find one of these games" aria-label="Find one of these games" value="${esc(V.q)}"></div><div id="pl"></div>`}
    ${L.length ? `<p class="from">${(only ? [only] : T).map(logo).join('')}<span>${T.some(p => S[p]) ? `Data retrieved from ${esc(and((only ? [only] : T.filter(p => S[p])).map(p => NAME[p])))}${only === 'xbox' ? ' through OpenXBL' : ''}.` : ''}${!only && S.hours.length ? ' Hours for the other platforms were typed in by ' + (mine ? 'you' : 'this player') + '.' : ''}</span></p>` : ''}`;
    const fill = () => { const box = $('#pl', B); if (!box) return; const w = slug(V.q), R = L.filter(e => (!V.p || e.from.some(f => f.p === V.p)) && (!w || slug(e.name).includes(w))), n = V.rows * cols(box, 'shelf'); box.innerHTML = `<div class="shelf">${R.slice(0, n).map(P.card).join('') || '<p class="soft">Nothing found.</p>'}</div>${R.length > n ? '<div class="morec"><button class="btn main" data-plat="more">Show more</button></div>' : ''}` };
    P.fill = fill; fill(); const f = $('.find', B); if (f) f.oninput = () => { V.q = f.value; V.rows = 3; fill() };
  },

  /* the "Connections" section */
  async connect(B, S, mine) {
    if (!mine) { B.innerHTML = P.tagRow(S) || '<div class="none glass"><p>Nothing here yet.</p></div>'; return }
    const open = P.open ??= await ACC.platforms('open').catch(() => null) || {}; if (!B.isConnected) return;
    const box = (p, about, l, on) => `<article class="cx glass"><h3>${logo(p)}${NAME[p]}</h3><p>${about}</p>${l ? `<p class="ok">Connected as <b>${esc(l.name)}</b></p><div class="row"><button class="btn small" data-tab="${p}">See my games</button><button class="btn small" ${p === 'steam' ? 'data-steam="off"' : `data-plat="off" data-p="${p}"`}>Disconnect</button></div>` : on ? `<div class="row"><button class="btn main small" ${p === 'steam' ? 'data-steam="on"' : `data-plat="on" data-p="${p}"`}>Connect ${NAME[p]}</button></div>` : '<p class="soon">Coming soon</p>'}</article>`;
    B.innerHTML = `<div class="cxs">${box('steam', 'Games, hours, the last two weeks, and achievements on each game’s page. You log in on Steam’s own page.', S.steam, 1)}${box('xbox', 'Games, achievements, gamerscore, and hours where Xbox keeps them. No login: you put a code in your Xbox bio for a minute.', S.xbox, open.xbox)}</div>
    <section class="glass cxb"><h3>PlayStation, Nintendo, Epic, GOG and the rest</h3><p>These don’t have an official way for a website like ours to read your games, and we won’t ask for your password to get around that. You can still add your hours by hand, and they’re counted together with everything else.</p><button class="btn main" data-plat="hand">Add hours by hand</button>${S.hours.length ? `<ul class="hl">${S.hours.slice(0, 60).map((h, i) => `<li><span><b>${esc(h.name)}</b> <i class="pf ${h.platform}">${SHORT[h.platform]}</i> ${STEAM.time(h.minutes)}</span><button class="link" data-plat="unhand" data-i="${i}" aria-label="Remove ${esc(h.name)} on ${NAME[h.platform]}">Remove</button></li>`).join('')}</ul>` : ''}</section>
    <section class="glass cxb"><h3>Your names on other platforms</h3><p>So friends can find you. They show on your profile. Fill in only what you want everyone to see.</p><form id="tagf">${TAGS.map(([k, n, h]) => `<label class="tg" title="${n}"><img src="icons/${k}.svg" alt="${n}" width="28" height="28"><input class="field" name="${k}" maxlength="40" autocomplete="off" spellcheck="false" placeholder="${h}" value="${esc(S.tags[k])}"></label>`).join('')}<p class="err" role="alert"></p><div class="row"><button class="btn main">Save names</button></div></form></section>`;
    const f = $('#tagf', B); f.onsubmit = async e => { e.preventDefault(); const b = $('.btn.main', f), er = $('.err', f); er.textContent = ''; b.disabled = true; try { const t = Object.fromEntries([...new FormData(f)].map(([k, v]) => [k, v.trim()]).filter(x => x[1])); await ACC.saveTags(t); S.tags = t; P.onTags?.(); toast('Names saved.') } catch (x) { er.textContent = x.message } b.disabled = false };
  },
  tagRow: S => { const L = TAGS.filter(([k]) => S.tags?.[k]); return L.length ? `<dl class="tagr">${L.map(([k, n]) => `<div><dt>${n}</dt><dd>${esc(S.tags[k])}</dd></div>`).join('')}</dl>` : '' },

  /* Xbox: a code in your own bio proves the account is yours */
  async link(p, again) {
    const {code} = await ACC.platforms('code', {platform: p}), d = sheet('Connect ' + NAME[p], `<ol class="steps"><li><p>Copy your code.</p><div class="row"><code id="lc">${esc(code)}</code><button type="button" class="btn small" id="cp">Copy</button></div></li><li><p>Open your profile in the Xbox app or on <a href="https://www.xbox.com" target="_blank" rel="noopener">xbox.com</a>, choose to customise it, and paste the code in your bio.</p></li><li><p>Type your gamertag and press Connect. You can take the code out again right after.</p></li></ol><form style="display:grid;gap:14px"><label class="f">Gamertag<input class="field" name="n" maxlength="40" autocomplete="off" autocapitalize="none" spellcheck="false"></label><p class="err" role="alert"></p><button class="btn main">Connect</button></form><p class="soft" style="font-size:14px">We read your public Xbox profile through OpenXBL, an independent service that isn’t part of Microsoft. Your games need to be visible to everyone in your Xbox privacy settings. We never ask for your password.</p>`, '520px'), f = $('form', d);
    $('#cp', d).onclick = async e => { try { await navigator.clipboard.writeText(code); e.target.textContent = 'Copied' } catch { getSelection().selectAllChildren($('#lc', d)) } };
    f.onsubmit = async e => { e.preventDefault(); const b = $('.btn.main', f), er = $('.err', f); er.textContent = ''; if (!f.n.value.trim()) return void (er.textContent = 'Enter your gamertag.'); b.disabled = true; b.textContent = 'Reading your games'; try { const r = await ACC.platforms('link', {platform: p, name: f.n.value.trim()}); d.close(); toast(`${NAME[p]} connected: ${many(r.total, 'game', 'games')}. You can take the code out now.`); again(p) } catch (z) { er.textContent = z.message; b.disabled = false; b.textContent = 'Connect' } };
  },
  /* hours typed in by hand, for one game on one platform */
  hand(g, S, again) {
    if (!g) return SOCIAL.pickGame('Which game did you play?', (g, d) => { d.onclick = null; P.hand(g, S, again) });
    const L = Object.entries(NAME).filter(([k]) => k !== 'steam' && !(k === 'xbox' && S.xbox)), old = p => S.hours.find(h => h.game === g.game && h.platform === p)?.minutes, d = sheet('Add your hours', `<form style="display:grid;gap:14px"><p><strong>${esc(g.name)}</strong></p><label class="f">Platform<select class="field" name="p">${L.map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select></label><label class="f">Hours played<input class="field" name="h" type="number" inputmode="decimal" min="0.1" max="100000" step="any"></label><p class="soft" style="font-size:15px">Your console or launcher shows this on the game’s page.${S.steam ? ' Steam hours are read from Steam, so leave those out.' : ''}</p><p class="err" role="alert"></p><button class="btn main">Save hours</button></form>`, '440px'), f = $('form', d);
    const set = () => { const m = old(f.p.value); f.h.value = m ? +(m / 60).toFixed(1) : '' }; f.p.onchange = set; if (!old(f.p.value)) { const k = L.find(([k]) => old(k)); if (k) f.p.value = k[0] } set();
    f.onsubmit = async e => { e.preventDefault(); const er = $('.err', f), b = $('.btn.main', f), m = Math.round(+f.h.value * 60); if (!(m > 0 && m <= 6e6)) return void (er.textContent = 'Enter the hours you played, such as 12.5.'); b.disabled = true; try { await ACC.saveHours(g, f.p.value, m); d.close(); toast('Hours saved.'); again() } catch (x) { er.textContent = x.message; b.disabled = false } };
  },
  async act(b, S, B, again, mine) {
    const {plat: k, p, i} = b.dataset, V = P.view;
    if (k === 'more') { const n = $$('.shelf .gc', B).length; V.rows += 4; P.fill(); $$('.shelf .gc', B)[n]?.focus({preventScroll: true}); return }
    if (k === 'p') { V.p = p; V.rows = 3; $$('[data-plat=p]', B).forEach(x => x.setAttribute('aria-pressed', x === b)); return P.fill() }
    if (k === 'hand') return P.hand(null, S, again);
    if (k === 'off') return SOCIAL.sure(`Disconnect ${NAME[p]}?`, `Your ${NAME[p]} name, games and numbers are deleted from KaaTia. Games you added to My games stay.`, 'Disconnect', async () => { await ACC.linkDrop(p); toast(`${NAME[p]} disconnected.`); again('connect') });
    b.disabled = true;
    try {
      if (k === 'on') await P.link(p, again);
      if (k === 'unhand') { const h = S.hours[i]; await ACC.saveHours(h, h.platform, 0); toast('Hours removed.'); again() }
      if (k === 'sync') { const r = await ACC.platforms('sync', {platform: p}); toast(r.hidden ? `${NAME[p]} is keeping your games private.` : 'Your games are up to date.'); again() }
      if (k === 'show') { await ACC.linkShow(p, !S[p].shown); toast(S[p].shown ? 'Only you can see this now.' : 'These games show on your profile.'); again() }
      if (k === 'add') {
        const month = new Date(Date.now() - 14 * 864e5).toISOString().slice(0, 10), L = (await P.merge(S)).filter(e => e.slug && e.cover).map(e => [e, e.from.find(f => f.p === p)]).filter(([, f]) => f && (f.minutes || f.earned)).map(([e, f]) => ({game: e.slug, name: e.name, cover: e.cover, status: f.last >= month ? 'playing' : 'played'})); if (!L.length) throw new Error('None of these games have a page here yet.');
        const d = sheet(`Add your ${NAME[p]} games`, `<p>${L.length === 1 ? 'One game you’ve played has' : `<strong>${L.length.toLocaleString()}</strong> games you’ve played have`} a page here. Games you’ve already added stay as they are.</p><div class="row"><button class="btn main" data-ok>Add ${L.length === 1 ? 'it' : 'them'}</button><button class="btn" data-close>Not now</button></div>`, '480px'); $('[data-ok]', d).onclick = async e => { e.target.disabled = true; try { await ACC.addMany(L); d.close(); toast('Added to your games.') } catch (x) { toast(x.message); e.target.disabled = false } };
      }
    } catch (e) { toast(e.message) }
    b.disabled = false;
  },

  /* a game's page: your own numbers for it from every platform, and how many people are playing on Steam */
  async onGame(box, s, G) {
    const me = P.run = (P.run || 0) + 1, u = ACC.user; if (!ACC.cloud || !u) { box.hidden = true; return }
    const S = await P.load(), map = await STEAM.ids(), E = P.any(S) ? await P.merge(S).then(async L => { const lib = await library(), k = canon(await index(), lib.by.get(s))?.s || s; return L.find(e => e.slug === k) }).catch(() => null) : null, mineApps = (S.steam?.games || []).filter(g => map[g[0]] === s || g[0] === E?.app).map(g => g[0]);
    const apps = [...new Set([...mineApps, ...(G.buy || []).map(x => +/store\.steampowered\.com\/app\/(\d+)/.exec(x[1])?.[1]).filter(Boolean), ...Object.keys(map).filter(k => map[k] === s).map(Number)])].slice(0, 4);
    const hub = Object.entries(STEAM.HUBS).map(([a, h]) => h.games.includes(s) && (S.steam?.games || []).find(g => g[0] === +a && g[2])).find(Boolean), shared = hub ? `<div><h3><i class="pf steam">Steam</i><small>shared entry</small></h3><p><b>${STEAM.time(hub[2])}</b><small>Across all the ${esc(STEAM.HUBS[hub[0]].name)} games Steam counts together. It doesn’t say how much was this one.</small></p><a class="link" href="${STEAM.page(hub[0])}">See them together</a></div>` : '';
    const show = live => {
      if (me !== P.run) return; const F = E ? E.from.map(f => f.p === 'steam' && live?.possible ? {...f, earned: live.earned, possible: live.possible} : f) : []; if (!F.length && !shared && !live?.playing) { box.hidden = true; return }
      const src = [...new Set([...F.filter(f => !f.typed).map(f => f.p), ...(live?.playing || shared ? ['steam'] : [])])], old = [...F.map(f => f.p), ...(shared ? ['steam'] : [])].map(p => S[p]?.synced).filter(Boolean).sort()[0];
      box.innerHTML = `${F.length || shared ? `<div class="yt"><h2>Your time with this game</h2>${E?.minutes ? `<p class="tot"><b>${STEAM.hours(E.minutes)}</b> hours${F.filter(f => f.minutes).length > 1 ? ' in total' : ''}</p>` : ''}</div>
      <div class="yf">${F.map(f => `<div><h3><i class="pf ${f.p}">${NAME[f.p]}</i>${f.kind ? `<small>${esc(f.kind)}</small>` : ''}</h3><p>${f.minutes ? `<b>${STEAM.time(f.minutes)}</b>` : f.minutes === 0 ? 'Not played yet' : ''}${f.recent ? `<small>${STEAM.time(f.recent)} in the last two weeks</small>` : ''}${f.last ? `<small>Last played ${ago(f.last)}</small>` : ''}${f.typed ? '<small>You typed this in</small>' : ''}</p>${f.earned || f.possible ? `<div class="ach"><span>${f.possible ? `${f.earned} of ${f.possible}` : f.earned} achievements</span>${f.possible ? `<span class="bar1" role="img" aria-label="${Math.round(f.earned / f.possible * 100)}% done"><i style="width:${Math.min(100, f.earned / f.possible * 100)}%"></i></span>` : ''}</div>` : ''}</div>`).join('')}${shared}${live?.last?.length ? `<div class="lat"><h3>Latest achievements</h3><ul>${live.last.map(a => `<li><b>${esc(a.name)}</b>${a.about ? `<small>${esc(a.about)}</small>` : ''}</li>`).join('')}</ul></div>` : ''}</div>` : ''}
      <div class="yb"><p class="from">${src.map(logo).join('')}<span>${live?.playing ? `<b>${live.playing.toLocaleString()}</b> ${live.playing === 1 ? 'person is' : 'people are'} playing this on Steam right now. ` : ''}${src.length ? `Data retrieved from ${and(src.map(p => NAME[p]))}${old ? `, updated ${ago(old)}` : ''}.` : ''}${!S.steam ? ' Connect Steam to see your own hours here.' : ''}</span></p><div class="row">${!S.steam ? '<button class="btn small" data-y="steam">Connect Steam</button>' : ''}<button class="btn small" data-y="hand">Add hours from another platform</button></div></div>`;
      box.hidden = false; const k = $('[data-y=steam]', box); if (k) k.onclick = () => STEAM.connect(k); $('[data-y=hand]', box).onclick = () => P.hand({game: s, name: G.n, cover: G.c}, S, () => P.onGame(box, s, G));
    };
    show(); if (!apps.length) return;
    const K = 'kaatia-now-' + s; let r; try { const c = JSON.parse(sessionStorage.getItem(K)); if (c?.u === u.id && Date.now() - c.at < 6e5) r = c.r } catch {}
    if (!r) { try { r = await ACC.steamGame(apps) } catch { return } try { sessionStorage.setItem(K, JSON.stringify({u: u.id, at: Date.now(), r})) } catch {} }
    show(r);
  }
};
}
