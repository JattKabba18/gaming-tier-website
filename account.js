/* Who is signed in, and everything they make. Works two ways with the same calls:
   with Supabase (config.js filled in) things are saved to the person's account and others can see them;
   without it, everything stays in this browser. */
{
const C = window.CONFIG || {}, cloud = /^https:\/\/[\w.-]+$/.test((C.supabaseUrl || '').replace(/\/$/, '')) && !!C.supabaseKey && !/^sb_secret_/.test(C.supabaseKey);
const KEY = 'ggoat-me', now = () => new Date().toISOString(), uid = () => crypto.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2);
const blank = () => ({reviews: {}, shelf: {}, lists: [], loadouts: [], feedback: [], votes: {}});
let D = blank(); try { D = {...D, ...JSON.parse(localStorage.getItem(KEY) || '{}')} } catch (e) {}
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(D)) } catch (e) { throw new Error('Your browser is blocking storage, so this couldn’t be saved.') } };
const bus = new Set(), tell = () => bus.forEach(f => f());
const slim = g => ({game: g.game, name: String(g.name).slice(0, 200), cover: g.cover || ''});
let sb = null, me = cloud ? null : {id: 'me', name: 'You', device: true}, providers = {};

const must = async q => { const {data, error} = await q; if (error) throw new Error(/JWT|session/i.test(error.message) ? 'Your login has expired. Log in again.' : /reached the limit/.test(error.message) ? error.message : /duplicate key.*profiles_name/.test(error.message) ? 'That username is taken.' : /Failed to fetch|NetworkError|Load failed/i.test(error.message) ? 'No connection. Try again in a moment.' : 'That didn’t work: ' + error.message); return data };
async function who(s) {
  if (!s?.user) { me = null; return }
  const p = await must(sb.from('profiles').select('username').eq('id', s.user.id).maybeSingle());
  me = {id: s.user.id, name: p?.username || 'player'};
}
/* what someone made before signing in moves into their account */
async function moveIn() {
  const L = {r: Object.values(D.reviews), s: Object.values(D.shelf), l: D.lists, o: D.loadouts, f: D.feedback}; if (!L.r.length && !L.s.length && !L.l.length && !L.o.length && !L.f.length) return;
  try {
    if (L.r.length) await must(sb.from('reviews').upsert(L.r.map(({game, name, cover, rating, body, spoiler}) => ({user_id: me.id, game, name, cover, rating, body, spoiler})), {onConflict: 'user_id,game', ignoreDuplicates: true}));
    if (L.s.length) await must(sb.from('shelf').upsert(L.s.map(({game, name, cover, status}) => ({user_id: me.id, game, name, cover, status})), {onConflict: 'user_id,game', ignoreDuplicates: true}));
    D.reviews = {}; D.shelf = {}; keep();
    while (D.lists.length) { const l = D.lists[0], n = await must(sb.from('lists').insert({title: l.title, note: l.note}).select('id').single()); if (l.items.length) await must(sb.from('list_items').insert(l.items.map(i => ({list_id: n.id, ...slim(i)})))); D.lists.shift(); keep() }
    if (L.o.length) await must(sb.from('loadouts').insert(L.o.map(({game, name, cover, title, slots, note}) => ({game, name, cover, title, slots, note})))); D.loadouts = []; keep();
    if (L.f.length) await must(sb.from('feedback').insert(L.f.map(({kind, title, body}) => ({kind, title, body})))); D.feedback = []; D.votes = {}; keep();
    toast('What you saved on this device is now in your account.');
  } catch (e) { toast('Some things saved on this device haven’t moved to your account yet.') }
}
const ready = (async () => {
  if (!cloud) return;
  await new Promise((y, n) => { const s = document.createElement('script'); s.src = 'vendor/supabase.js'; s.onload = y; s.onerror = () => n(new Error('Accounts didn’t load. Reload the page.')); document.head.append(s) });
  sb = window.supabase.createClient(C.supabaseUrl.replace(/\/$/, ''), C.supabaseKey, {auth: {flowType: 'pkce'}});
  fetch(C.supabaseUrl.replace(/\/$/, '') + '/auth/v1/settings', {headers: {apikey: C.supabaseKey}}).then(r => r.json()).then(s => { providers = {...s.external, confirm: !s.mailer_autoconfirm} }).catch(() => { providers = {email: true} });
  const {data} = await sb.auth.getSession(); await who(data.session).catch(() => {});
  sb.auth.onAuthStateChange((ev, s) => { if (ev === 'SIGNED_IN' && s?.user && s.user.id !== me?.id) setTimeout(async () => { await who(s).catch(() => {}); if (me) await moveIn(); tell() }, 0); if (ev === 'SIGNED_OUT' && me) { me = null; tell() } });
  if (me) await moveIn();
})().catch(e => { console.error(e) });

const withName = '*,profiles(username)', flat = L => L.map(({profiles, ...r}) => ({...r, by: profiles?.username || 'player'})), mineRow = r => ({...r, by: 'You', user_id: 'me'});
const byDate = L => L.sort((a, b) => a.updated < b.updated ? 1 : -1);
const A = window.ACC = {
  cloud, ready, on: f => bus.add(f), get user() { return me }, get providers() { return providers },
  /* true when something can be saved; otherwise opens the login box */
  async need() { await ready; if (me) return true; if (cloud && !sb) { toast('Accounts aren’t available right now. Try again soon.'); return false } A.login(); return false },
  login(mode = 'in') {
    const P = [['twitch', 'Twitch'], ['google', 'Google'], ['discord', 'Discord']].filter(p => providers[p[0]]), mail = providers.email !== false, up = mode === 'up';
    const d = sheet(up ? 'Create your account' : 'Log in', `<p class="soft">Save your games, write reviews and share loadouts.</p>${P.map(p => `<button class="btn" data-with="${p[0]}">Continue with ${p[1]}</button>`).join('')}
    ${mail ? `${P.length ? '<p class="soft" style="text-align:center">or use your email</p>' : ''}<form style="display:grid;gap:14px" novalidate>${up ? '<label class="f">Username<input class="field" name="username" autocomplete="username" maxlength="20" placeholder="3 to 20 letters, numbers or _"></label>' : ''}<label class="f">Email<input class="field" name="email" type="email" autocomplete="email"></label><label class="f">Password<input class="field" name="password" type="password" autocomplete="${up ? 'new' : 'current'}-password" ${up ? 'placeholder="At least 8 characters"' : ''}></label><p class="err" role="alert"></p><button class="btn main">${up ? 'Create account' : 'Log in'}</button></form>
    <p>${up ? 'Already have an account?' : 'New here?'} <button class="link" data-swap>${up ? 'Log in' : 'Create an account'}</button></p>` : ''}`, '460px');
    d.onclick = async e => { const w = e.target.closest('[data-with]')?.dataset.with; if (w) { const {error} = await sb.auth.signInWithOAuth({provider: w, options: {redirectTo: location.href.split('#')[0]}}); if (error) toast(error.message) } if (e.target.closest('[data-swap]')) A.login(up ? 'in' : 'up') };
    const f = $('form', d); if (f) f.onsubmit = async e => {
      e.preventDefault(); const v = Object.fromEntries(new FormData(f)), er = $('.err', f), b = $('.btn.main', f); er.textContent = '';
      if (up && !/^[A-Za-z0-9_]{3,20}$/.test(v.username)) return void (er.textContent = 'Pick a username with 3 to 20 letters, numbers or underscores.');
      if (!/^\S+@\S+\.\S+$/.test(v.email)) return void (er.textContent = 'Enter your email address.');
      if (v.password.length < (up ? 8 : 1)) return void (er.textContent = up ? 'Use at least 8 characters for your password.' : 'Enter your password.');
      b.disabled = true;
      try {
        if (up) { const t = await must(sb.from('profiles').select('id').ilike('username', v.username.replace(/_/g, '\\_')).limit(1)); if (t.length) throw new Error('That username is taken.') }
        const {data, error} = up ? await sb.auth.signUp({email: v.email, password: v.password, options: {data: {username: v.username}, emailRedirectTo: location.href.split('#')[0]}}) : await sb.auth.signInWithPassword({email: v.email, password: v.password});
        if (error) throw new Error(/invalid login/i.test(error.message) ? 'That email and password don’t match.' : /not confirmed/i.test(error.message) ? 'Open the link in the email we sent you first.' : error.message);
        if (data.session) { d.close(); toast(up ? 'Account created. Welcome!' : 'Logged in.') } else { f.innerHTML = '<p>Check your inbox and open the link to finish creating your account.</p>' }
      } catch (x) { er.textContent = x.message; b.disabled = false }
    };
    $('input', d)?.focus();
  },
  async logout() { await sb?.auth.signOut(); me = null; tell() },
  async rename(n) { if (!/^[A-Za-z0-9_]{3,20}$/.test(n)) throw new Error('Use 3 to 20 letters, numbers or underscores.'); await must(sb.from('profiles').update({username: n}).eq('id', me.id)); me.name = n; tell() },
  async erase() { if (cloud) { await must(sb.rpc('delete_me')); await sb.auth.signOut({scope: 'local'}).catch(() => {}); me = null } else { D = blank(); keep() } tell() },
  async profile(name) { await ready; if (!cloud || !sb) return null; return await must(sb.from('profiles').select('id,username,created').ilike('username', name.replace(/[\\%_]/g, '\\$&')).maybeSingle()) },

  /* reviews: {game, user} narrows them down */
  async reviews({game, user, limit = 60} = {}) { await ready; if (!sb) return byDate(Object.values(D.reviews).filter(r => !game || r.game === game).map(mineRow)); let q = sb.from('reviews').select(withName).order('updated', {ascending: false}).limit(limit); if (game) q = q.eq('game', game); if (user) q = q.eq('user_id', user); return flat(await must(q)) },
  async score(game) { await ready; if (!sb) { const r = D.reviews[game]; return r ? {score: r.rating, reviews: 1} : null } return await must(sb.from('game_scores').select('score,reviews').eq('game', game).maybeSingle()) },
  async saveReview(g, {rating, body, spoiler}) { const r = {...slim(g), rating, body: body.trim(), spoiler: !!spoiler, updated: now()}; if (sb) await must(sb.from('reviews').upsert({...r, user_id: me.id}, {onConflict: 'user_id,game'})); else { D.reviews[g.game] = {...r, id: D.reviews[g.game]?.id || uid()}; keep() } tell() },
  async dropReview(id) { if (sb) await must(sb.from('reviews').delete().eq('id', id)); else { for (const k in D.reviews) if (D.reviews[k].id === id) delete D.reviews[k]; keep() } tell() },

  /* the shelf: playing, played, want, dropped */
  async shelf(user) { await ready; if (!sb) return byDate(Object.values(D.shelf)); const id = user || me?.id; return id ? await must(sb.from('shelf').select('*').eq('user_id', id).order('updated', {ascending: false}).limit(2000)) : [] },
  async status(game) { await ready; if (!sb) return D.shelf[game]?.status || ''; if (!me) return ''; return (await must(sb.from('shelf').select('status').eq('user_id', me.id).eq('game', game).maybeSingle()))?.status || '' },
  async setStatus(g, status) { if (sb) await must(status ? sb.from('shelf').upsert({...slim(g), status, user_id: me.id, updated: now()}, {onConflict: 'user_id,game'}) : sb.from('shelf').delete().eq('user_id', me.id).eq('game', g.game)); else { if (status) D.shelf[g.game] = {...slim(g), status, updated: now()}; else delete D.shelf[g.game]; keep() } tell() },

  async lists({user, limit = 100} = {}) { await ready; if (!sb) return byDate(D.lists.map(mineRow)); let q = sb.from('lists').select(withName + ',items:list_items(game,name,cover,added)').order('updated', {ascending: false}).limit(limit); if (user) q = q.eq('user_id', user); return flat(await must(q)).map(l => ({...l, items: l.items.sort((a, b) => a.added < b.added ? -1 : 1)})) },
  async saveList({id, title, note = ''}) { const r = {title: title.trim(), note: note.trim(), updated: now()}; if (sb) { id = id ? (await must(sb.from('lists').update(r).eq('id', id)), id) : (await must(sb.from('lists').insert(r).select('id').single())).id } else { const l = D.lists.find(l => l.id === id); if (l) Object.assign(l, r); else D.lists.push({...r, id: id = uid(), items: []}); keep() } tell(); return id },
  async dropList(id) { if (sb) await must(sb.from('lists').delete().eq('id', id)); else { D.lists = D.lists.filter(l => l.id !== id); keep() } tell() },
  async inList(id, g, on) { if (sb) { await must(on ? sb.from('list_items').upsert({list_id: id, ...slim(g)}, {onConflict: 'list_id,game', ignoreDuplicates: true}) : sb.from('list_items').delete().eq('list_id', id).eq('game', g.game)); await must(sb.from('lists').update({updated: now()}).eq('id', id)) } else { const l = D.lists.find(l => l.id === id); l.items = l.items.filter(i => i.game !== g.game); if (on) l.items.push({...slim(g), added: now()}); l.updated = now(); keep() } tell() },

  async loadouts({game, user, limit = 60} = {}) { await ready; if (!sb) return byDate(D.loadouts.filter(l => !game || l.game === game).map(mineRow)); let q = sb.from('loadouts').select(withName).order('updated', {ascending: false}).limit(limit); if (game) q = q.eq('game', game); if (user) q = q.eq('user_id', user); return flat(await must(q)) },
  async saveLoadout(g, {id, title, slots, note}) { const r = {...slim(g), title: title.trim(), slots, note: note.trim(), updated: now()}; if (sb) await must(id ? sb.from('loadouts').update(r).eq('id', id) : sb.from('loadouts').insert(r)); else { const l = D.loadouts.find(l => l.id === id); if (l) Object.assign(l, r); else D.loadouts.push({...r, id: uid()}); keep() } tell() },
  async dropLoadout(id) { if (sb) await must(sb.from('loadouts').delete().eq('id', id)); else { D.loadouts = D.loadouts.filter(l => l.id !== id); keep() } tell() },
  /* the feedback board. mine = this person gave it a point */
  async feedback() { await ready; if (cloud && !sb) throw new Error('Feedback didn’t load. Reload the page.'); if (!sb) return D.feedback.map(f => ({...f, by: 'You', user_id: 'me', mine: !!D.votes[f.id], points: D.votes[f.id] ? 1 : 0})); const q = s => sb.from('feedback').select('*,profiles!feedback_user_id_fkey(username),feedback_votes(user_id)').order(s, {ascending: false}).limit(400), [a, b] = await Promise.all([must(q('points')), must(q('created'))]); return [...new Map([...a, ...b].map(f => [f.id, f])).values()].map(({profiles, feedback_votes, ...f}) => ({...f, by: profiles?.username || 'player', mine: feedback_votes.length > 0})) },
  async saveFeedback({id, kind, title, body}) { const r = {kind, title, body}; if (sb) await must(id ? sb.from('feedback').update(r).eq('id', id) : sb.from('feedback').insert(r)); else { const f = D.feedback.find(f => f.id === id); if (f) Object.assign(f, r); else D.feedback.push({...r, id: uid(), status: 'open', created: now()}); keep() } },
  async dropFeedback(id) { if (sb) await must(sb.from('feedback').delete().eq('id', id)); else { D.feedback = D.feedback.filter(f => f.id !== id); delete D.votes[id]; keep() } },
  async vote(id, on) { if (sb) await must(on ? sb.from('feedback_votes').upsert({post: id, user_id: me.id}, {onConflict: 'post,user_id', ignoreDuplicates: true}) : sb.from('feedback_votes').delete().eq('post', id).eq('user_id', me.id)); else { if (on) D.votes[id] = 1; else delete D.votes[id]; keep() } },
  async report(kind, target, reason) { const {error} = await sb.from('reports').insert({kind, target, reason}); if (error && !/duplicate/.test(error.message)) throw new Error('The report wasn’t sent. Try again.') },

  /* arena champions: {arena: pick} */
  async champions(user) { await ready; if (!sb) return null; const id = user || me?.id; if (!id) return null; return Object.fromEntries((await must(sb.from('champions').select('arena,pick').eq('user_id', id).order('updated'))).map(r => [r.arena, r.pick])) },
  async crown(map) { await ready; if (!sb || !me || !Object.keys(map).length) return; await must(sb.from('champions').upsert(Object.entries(map).map(([arena, pick]) => ({user_id: me.id, arena, pick, updated: now()})), {onConflict: 'user_id,arena'})) },
  async counts() { await ready; if (!sb) return null; const c = {}; for (const r of await must(sb.from('arena_counts').select('*').limit(5000))) (c[r.arena] ??= {})[r.pick] = r.votes; return c }
};
const avatar = window.avatar = n => `<span class="av" style="--c:${['#93c4b8', '#e39b80', '#ecca8a', '#b99bc0', '#a5bfd6', '#d3a3a3'][shard(n, 6)]}" aria-hidden="true">${esc(n[0] || '?')}</span>`;
const draw = () => { const w = $('#who'); if (!w) return; w.innerHTML = !cloud ? `<a class="me" href="profile.html">${avatar('You')}<span>My space</span></a>` : me ? `<a class="me" href="profile.html" aria-label="My profile">${avatar(me.name)}<span>${esc(me.name)}</span></a>` : '<button class="btn main small me out" id="login"><span>Log in</span></button>'; const b = $('#login'); if (b) b.onclick = async () => { await ready; if (sb) A.login(); else toast('Accounts aren’t available right now. Try again soon.') } };
A.on(draw); if (!cloud) draw(); ready.then(draw);
}
