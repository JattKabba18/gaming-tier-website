/* A linked Steam account: what a profile shows, and the buttons its owner gets. */
{
let mapP; const ids = () => mapP ??= fetch('data/steam.json').then(r => r.ok ? r.json() : {}).catch(() => ({}));
const hours = m => m >= 600 ? Math.round(m / 60).toLocaleString() : (m / 60).toFixed(1).replace(/\.0$/, ''), time = m => m < 60 ? `${m} min` : `${hours(m)} hour${hours(m) === '1' ? '' : 's'}`;
const PAD = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.500 7h9a5 5 0 0 1 4.900 4.100l.8 4.300a2.600 2.600 0 0 1-4.600 2L15.800 15H8.200l-1.800 2.400a2.600 2.600 0 0 1-4.600-2l.8-4.300A5 5 0 0 1 7.500 7Z"/><path d="M8 9.500v3M6.500 11h3M15.500 10h.01M17.500 12h.01"/></svg>';
let rows = 3;
const connect = async b => { b.disabled = true; try { await ACC.steamStart() } catch (e) { toast(e.message) } b.disabled = false };
const S = window.STEAM = {PAD, time, hours, ids, connect,
  offer: `<div class="stm none glass"><span class="big">${PAD}</span><h2>Bring your Steam games</h2><p>See your hours here, show them on your profile, and add the games you’ve played in one go. You log in on Steam’s own page, so GGOAT never sees your password.</p><button class="btn main" data-steam="on">Connect Steam</button><p class="soft">In Steam, your profile and <strong>Game details</strong> need to be set to Public. You’ll find both under Edit profile, then Privacy settings.</p></div>`,
  async draw(B, s, mine) {
    if (!s) { B.innerHTML = mine ? S.offer : '<div class="none glass"><p>Steam isn’t connected here.</p></div>'; return }
    const [map, lib] = await Promise.all([ids(), library().catch(() => null)]); if (!B.isConnected) return;
    const look = g => { const slug = map[g[0]], l = slug && lib?.by.get(slug); return l ? {href: gameUrl(l.s), img: igdb(l.c), n: l.n} : {href: 'https://store.steampowered.com/app/' + +g[0], img: `https://shared.cloudflare.steamstatic.com/store_item_assets/steam/apps/${+g[0]}/library_600x900.jpg`, n: g[1], out: 1} };
    const played = s.games.filter(g => g[2] > 0), c = cols(B, 'shelf'), L = played.slice(0, rows * c), ago = Math.round((Date.now() - Date.parse(s.synced)) / 864e5);
    B.innerHTML = `<div class="sthead glass">${s.avatar ? `<img src="${esc(s.avatar)}" alt="" width="72" height="72">` : avatar(s.name || '?')}<div><h2>${esc(s.name)}</h2><p class="soft"><a href="https://steamcommunity.com/profiles/${esc(s.steam_id)}" target="_blank" rel="noopener">Steam profile</a>, updated ${ago < 1 ? 'today' : ago === 1 ? 'yesterday' : ago + ' days ago'}</p></div>
      <dl>${[[s.total.toLocaleString(), 'games'], [hours(s.minutes), 'hours played'], [hours(s.recent), 'hours in the last two weeks'], ...(s.level === null ? [] : [[s.level, 'Steam level']])].map(([n, t]) => `<div><dt>${t}</dt><dd>${n}</dd></div>`).join('')}</dl></div>
    ${mine ? `<div class="bar2"><div class="row">${played.length ? '<button class="btn main" data-steam="add">Add to my games</button>' : ''}<button class="btn" data-steam="sync">Refresh</button><button class="btn" data-steam="show">${s.shown ? 'Hide from others' : 'Show on my profile'}</button><button class="btn" data-steam="off">Disconnect</button></div>${s.shown ? '' : '<p class="soft">Only you can see this.</p>'}</div>` : ''}
    ${s.hidden ? `<div class="none glass"><p>${mine ? 'Steam is keeping your games private. In Steam, open Edit profile, then Privacy settings, and set <strong>Game details</strong> to Public. Then press Refresh here.' : 'This player’s Steam games are private.'}</p></div>` : played.length ? `<h2 class="sth">Most played</h2><div class="shelf">${L.map(g => { const x = look(g); return `<a class="gc" href="${esc(x.href)}"${x.out ? ' target="_blank" rel="noopener"' : ''}><span class="pic"><em>${esc(x.n)}</em><img src="${esc(x.img)}" alt="" loading="lazy" onerror="this.remove()"></span><span><b>${esc(x.n)}</b><span class="by"><span class="hr">${time(g[2])}</span></span></span></a>` }).join('')}</div>${played.length > L.length ? '<div class="morec"><button class="btn main" data-steam="more">Show more</button></div>' : ''}` : '<div class="none glass"><p>No playtime on Steam yet.</p></div>'}`;
  },
  /* every played game we have a page for; two Steam entries can be the same game here, so each is added once */
  async matches(s) { const [map, lib] = await Promise.all([ids(), library()]), M = new Map(); for (const g of s.games) { const l = lib.by.get(map[g[0]]); if (l && g[2] > 0) { const was = M.get(l.s); M.set(l.s, {game: l.s, name: l.n, cover: l.c, status: g[3] > 0 || was?.status === 'playing' ? 'playing' : 'played'}) } } return [...M.values()] },
  async act(k, b, s, B, again) {
    if (k === 'on') return connect(b); if (k === 'more') { const n = $$('.shelf .gc', B).length; rows += 4; await S.draw(B, s, again.mine); $$('.shelf .gc', B)[n]?.focus({preventScroll: true}); return }
    if (k === 'off') return SOCIAL.sure('Disconnect Steam?', 'Your Steam name, games and hours are deleted from GGOAT. Games you added to My games stay.', 'Disconnect', async () => { await ACC.steamDrop(); toast('Steam disconnected.'); again() });
    b.disabled = true;
    try {
      if (k === 'sync') { const r = await ACC.steamSync(); toast(r.hidden ? 'Steam is still keeping your games private.' : 'Your Steam games are up to date.'); again() }
      if (k === 'show') { await ACC.steamShow(!s.shown); toast(s.shown ? 'Only you can see your Steam games now.' : 'Your Steam games show on your profile.'); again() }
      if (k === 'add') { const L = await S.matches(s); if (!L.length) throw new Error('None of these games have a page here yet.'); const d = sheet('Add your Steam games', `<p>${L.length === 1 ? 'One game you’ve played has' : `<strong>${L.length.toLocaleString()}</strong> games you’ve played have`} a page here. Anything you played in the last two weeks goes to Playing, and the rest to Played. Games you’ve already added stay as they are.</p><div class="row"><button class="btn main" data-ok>Add ${L.length === 1 ? 'it' : 'them'}</button><button class="btn" data-close>Not now</button></div>`, '480px'); $('[data-ok]', d).onclick = async e => { e.target.disabled = true; try { await ACC.addMany(L); d.close(); toast('Added to your games.') } catch (x) { toast(x.message); e.target.disabled = false } } }
    } catch (e) { toast(e.message) }
    b.disabled = false;
  }
};
}
