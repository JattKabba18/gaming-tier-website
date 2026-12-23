{
const T = {reviews: ['Reviews', () => ACC.reviews(), r => SOCIAL.review(r, 1), 'No reviews yet. Open any game and write the first one.'], loadouts: ['Loadouts', () => ACC.loadouts(), r => SOCIAL.loadout(r, 1), 'No loadouts yet. Open any game and share how you play.'], lists: ['Lists', async () => (await ACC.lists({limit: 60})).filter(l => l.items.length), r => SOCIAL.list(r), 'No lists yet. Start one from your profile.']};
let tab = T[location.hash.slice(1)] ? location.hash.slice(1) : 'reviews', D = [], run = 0;
async function show() {
  const me = ++run; $('#cn').innerHTML = SOCIAL.note(); $('#ct').innerHTML = Object.entries(T).map(([k, t]) => `<button data-t="${k}" aria-pressed="${k === tab}">${t[0]}</button>`).join('');
  try { const L = await T[tab][1](); if (me !== run) return; D = L; $('#cl').innerHTML = D.map(T[tab][2]).join('') || `<div class="none glass"><p>${T[tab][3]}</p><a class="btn main" href="${tab === 'lists' ? 'profile.html#lists' : 'games.html'}">${tab === 'lists' ? 'Go to my lists' : 'Browse games'}</a></div>` } catch (e) { $('#cl').innerHTML = `<div class="none glass"><p>${esc(e.message)}</p></div>` }
}
$('#ct').onclick = e => { const b = e.target.closest('[data-t]'); if (b) { tab = b.dataset.t; history.replaceState(null, '', '#' + tab); $('#cl').innerHTML = ''; show() } };
$('#ct').style.margin = '20px 0'; SOCIAL.wire(document.body, (k, id) => D.find(r => r.id === id)); ACC.on(show); show();
}
