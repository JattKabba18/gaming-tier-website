{
const Q = new URLSearchParams(location.search), who = Q.get('u'), one = Q.get('list'), M = $('#me');
const NAMES = {playing: 'Playing', played: 'Played', want: 'Wishlist', dropped: 'Dropped'}, many = (n, a, b) => `<span><b>${n}</b> ${n === 1 ? a : b}</span>`;
let tab = location.hash.slice(1) || (one ? 'lists' : 'games'), st = '', P, mine, D = {}, run = 0;
async function load() {
  await ACC.ready; const me = ++run;
  if (who && ACC.cloud) { P = await ACC.profile(who); if (!P) return void (M.innerHTML = `<div class="none glass"><p>There is no player called ${esc(who)}.</p><a class="btn main" href="community.html">Meet the community</a></div>`) } else P = ACC.user ? {id: ACC.user.id, username: ACC.user.name} : null;
  if (!P) { M.innerHTML = `<div class="none glass"><p>Log in to keep track of your games, build lists and loadouts, and write reviews that show on each game’s page.</p><button class="btn main" id="in">Log in</button><button class="btn" id="up">Create an account</button></div>`; $('#in').onclick = () => ACC.need(); $('#up').onclick = () => ACC.user || ACC.login('up'); return }
  mine = ACC.user?.id === P.id;
  const [shelf, lists, loadouts, reviews, champs] = await Promise.all([ACC.shelf(P.id), ACC.lists({user: P.id}), ACC.loadouts({user: P.id, limit: 300}), ACC.reviews({user: P.id, limit: 300}), ACC.champions(P.id)]);
  if (me !== run) return; let c = champs; if (mine && !c) try { c = JSON.parse(localStorage.getItem('ggoat1') || '{}').champs } catch (e) {}
  D = {shelf, lists, loadouts, reviews, champs: Object.entries(c || {}).filter(([a, k]) => ARENA.byId[a]?.by[k]).reverse()}; draw();
}
function draw() {
  document.title = `${mine ? 'My games' : P.username} | GGOAT`;
  M.innerHTML = `<div class="id">${avatar(P.username)}<div><h1>${mine && ACC.user.device ? 'My games' : esc(P.username)}</h1><p class="stat">${many(D.shelf.length, 'game', 'games')}${many(D.reviews.length, 'review', 'reviews')}${many(D.loadouts.length, 'loadout', 'loadouts')}${many(D.lists.length, 'list', 'lists')}</p></div>${mine ? `<div class="row">${ACC.cloud ? '<button class="btn small" id="name">Change username</button><button class="btn small" id="out">Log out</button><button class="btn small" id="gone">Delete account</button>' : ''}</div>` : ''}</div>${mine ? SOCIAL.note() : ''}
  <div class="tabs" role="group" aria-label="Show" style="margin-top:16px">${[['games', 'Games'], ['lists', 'Lists'], ['loadouts', 'Loadouts'], ['reviews', 'Reviews'], ['champions', 'Champions']].map(([k, n]) => `<button data-tab="${k}" aria-pressed="${k === tab}">${n}</button>`).join('')}</div><div id="body"></div>`;
  if (mine && ACC.cloud) {
    $('#out').onclick = () => ACC.logout();
    $('#name').onclick = () => { const d = sheet('Change username', `<form style="display:grid;gap:16px"><label class="f">Username<input class="field" name="n" maxlength="20" value="${esc(P.username)}"></label><p class="err" role="alert"></p><div class="row"><button class="btn main">Save username</button></div></form>`, '440px'); $('form', d).onsubmit = async e => { e.preventDefault(); try { await ACC.rename(e.target.n.value.trim()); d.close(); toast('Username saved.') } catch (x) { $('.err', d).textContent = x.message } } };
    $('#gone').onclick = () => SOCIAL.sure('Delete your account?', 'Your games, lists, loadouts, reviews and champions are deleted with it. This can’t be undone.', 'Delete my account', () => ACC.erase());
  }
  body();
}
const empty = (t, b, id) => `<div class="none glass"><p>${t}</p>${mine && b ? `<button class="btn main" id="${id}">${b}</button>` : ''}</div>`;
function body() {
  const B = $('#body'), pick = (t, f) => SOCIAL.pickGame(t, f);
  if (tab === 'games') {
    const L = D.shelf.filter(g => !st || g.status === st), n = k => D.shelf.filter(g => g.status === k).length;
    B.innerHTML = D.shelf.length ? `<div class="bar2"><div class="tabs">${[['', 'All ' + D.shelf.length], ...Object.entries(NAMES).map(([k, v]) => [k, `${v} ${n(k)}`])].map(([k, v]) => `<button data-st="${k}" aria-pressed="${k === st}">${v}</button>`).join('')}</div>${mine ? '<button class="btn" id="addg">Add a game</button>' : ''}</div><div class="shelf">${L.map(g => `<a class="gc" href="${gameUrl(g.game)}"><span class="pic"><img src="${igdb(g.cover)}" alt="${esc(g.name)} cover" loading="lazy"></span><span><b>${esc(g.name)}</b><span class="by"><span class="st">${NAMES[g.status]}</span></span></span></a>`).join('') || '<p class="soft">Nothing here yet.</p>'}</div>` : empty(mine ? 'Your games go here. Add what you’re playing, what you’ve finished and what’s next.' : 'No games here yet.', 'Add a game', 'addg');
    const b = $('#addg'); if (b) b.onclick = () => pick('Add a game', (g, d) => { $('.bd', d).innerHTML = `<div class="hd"><h2>${esc(g.name)}</h2><button class="x" data-close aria-label="Close">${ICON.x}</button></div>${Object.entries(NAMES).filter(([k]) => k === 'want' || g.out).map(([k, v]) => `<button class="btn" data-s="${k}">${v}</button>`).join('')}`; d.onclick = async e => { const k = e.target.closest('[data-s]')?.dataset.s; if (k) try { await ACC.setStatus(g, k); d.close(); toast('Saved to your games.') } catch (x) { toast(x.message) } } });
  } else if (tab === 'lists') {
    const l = one && D.lists.find(l => l.id === one);
    if (l) B.innerHTML = `<p><a class="link" href="profile.html${who ? '?u=' + encodeURIComponent(who) : ''}#lists">All lists</a></p><div class="bar2"><div><h2 style="font-size:42px">${esc(l.title)}</h2>${l.note ? `<p class="soft" style="margin-top:8px">${esc(l.note)}</p>` : ''}</div>${mine ? `<div class="row"><button class="btn main" id="addl">Add a game</button><button class="btn" data-edit="list" data-id="${l.id}">Edit list</button></div>` : ''}</div><div class="shelf">${l.items.map(i => `<div class="gc"><a class="gc" href="${gameUrl(i.game)}"><span class="pic"><img src="${igdb(i.cover)}" alt="${esc(i.name)} cover" loading="lazy"></span><b>${esc(i.name)}</b></a>${mine ? `<button class="link" data-out="${esc(i.game)}" style="font-size:14px">Remove</button>` : ''}</div>`).join('') || '<p class="soft">This list is empty.</p>'}</div>`;
    else B.innerHTML = D.lists.length ? `${mine ? '<div class="bar2"><span></span><button class="btn" id="newl">New list</button></div>' : ''}<div class="cards">${D.lists.map(SOCIAL.list).join('')}</div>` : empty(mine ? 'Make a list of anything: favourites, co-op nights, games to finish this year.' : 'No lists yet.', 'New list', 'newl');
    if ($('#newl')) $('#newl').onclick = () => SOCIAL.writeList();
    if ($('#addl')) $('#addl').onclick = () => pick('Add to ' + l.title, async (g, d) => { try { await ACC.inList(l.id, g, true); d.close(); toast('Added to your list.') } catch (x) { toast(x.message) } });
    $$('[data-out]', B).forEach(b => b.onclick = async () => { try { await ACC.inList(l.id, l.items.find(i => i.game === b.dataset.out), false) } catch (x) { toast(x.message) } });
  } else if (tab === 'loadouts') { B.innerHTML = D.loadouts.length ? `${mine ? '<div class="bar2"><span></span><button class="btn" id="newo">New loadout</button></div>' : ''}<div class="cards">${D.loadouts.map(r => SOCIAL.loadout(r, 1)).join('')}</div>` : empty(mine ? 'Save the setup you play with, for any game.' : 'No loadouts yet.', 'New loadout', 'newo'); if ($('#newo')) $('#newo').onclick = () => pick('Which game is it for?', (g, d) => { d.onclick = null; SOCIAL.writeLoadout(g) }) }
  else if (tab === 'reviews') { B.innerHTML = D.reviews.length ? `<div class="cards">${D.reviews.map(r => SOCIAL.review(r, 1)).join('')}</div>` : empty(mine ? 'You haven’t reviewed a game yet.' : 'No reviews yet.', 'Review a game', 'newr'); if ($('#newr')) $('#newr').onclick = () => pick('Which game did you play?', (g, d) => { d.onclick = null; SOCIAL.writeReview(g) }) }
  else B.innerHTML = D.champs.length ? `<div class="cards" style="grid-template-columns:repeat(auto-fill,minmax(180px,1fr))">${D.champs.map(([a, k]) => { const A = ARENA.byId[a], i = A.by[k]; return `<a class="gc" href="${i.open ? gameUrl(i.open) : 'arenas.html#' + a}"><span class="pic">${ARENA.art(i, 1)}</span><span><b>${esc(i.n)}</b><span class="by">${esc(A.q)}</span></span></a>` }).join('')}</div>` : `<div class="none glass"><p>${mine ? 'Finish an arena and your winner shows up here.' : 'No champions yet.'}</p>${mine ? '<a class="btn main" href="arenas.html#arenas">Choose an arena</a>' : ''}</div>`;
}
M.addEventListener('click', e => { const b = e.target.closest('[data-tab],[data-st]'); if (!b) return; if (b.dataset.tab) { if (one) return void (location.href = `profile.html${who ? '?u=' + encodeURIComponent(who) : ''}#${b.dataset.tab}`); tab = b.dataset.tab; history.replaceState(null, '', '#' + tab); $$('[data-tab]').forEach(x => x.setAttribute('aria-pressed', x === b)) } else st = b.dataset.st; body() });
SOCIAL.wire(M, (k, id) => D[k + 's']?.find(r => r.id === id));
const go = () => load().catch(e => { M.innerHTML = `<div class="none glass"><p>${esc(e.message)}</p><button class="btn main" onclick="location.reload()">Try again</button></div>` }); ACC.on(go); go();
}
