/* Who is signed in, and everything they make. Works two ways with the same calls:
   with Supabase (config.js filled in) things are saved to the person's account and others can see them;
   without it, everything stays in this browser. */
{
const C = window.CONFIG || {}, cloud = /^https:\/\/[\w.-]+$/.test((C.supabaseUrl || '').replace(/\/$/, '')) && !!C.supabaseKey && !/^sb_secret_/.test(C.supabaseKey);
const KEY = 'kaatia-me', now = () => new Date().toISOString(), uid = () => crypto.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2);
/* a message for the next page, when this one is about to be left */
const SAID = 'kaatia-say', later = t => { if (document.body.dataset.page !== 'profile') return toast(t); try { sessionStorage.setItem(SAID, t) } catch (e) {} };
try { const t = sessionStorage.getItem(SAID); if (t && document.body.dataset.page !== 'profile') { sessionStorage.removeItem(SAID); setTimeout(() => toast(t), 400) } } catch (e) {}
const blank = () => ({reviews: {}, shelf: {}, lists: [], loadouts: [], feedback: [], votes: {}});
let D = blank(); try { D = {...D, ...JSON.parse(localStorage.getItem(KEY) || '{}')} } catch (e) {}
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(D)) } catch (e) { throw new Error('Your browser is blocking storage, so this couldn’t be saved.') } };
const bus = new Set(), tell = () => bus.forEach(f => f());
const slim = g => ({game: g.game, name: String(g.name).slice(0, 200), cover: g.cover || ''});
let sb = null, asked = null, me = cloud ? null : {id: 'me', name: 'You', device: true}, providers = {};

const must = async q => { const {data, error} = await q; if (error) throw new Error(/JWT|session/i.test(error.message) ? 'Your login has expired. Log in again.' : error.code === 'P0001' /* the database's own words, see schema.sql */ || /reached the limit/.test(error.message) ? error.message : /duplicate key.*profiles_name/.test(error.message) ? 'That username is taken.' : /Failed to fetch|NetworkError|Load failed/i.test(error.message) ? 'No connection. Try again in a moment.' : 'That didn’t work: ' + error.message); return data };
async function who(s) {
  if (!s?.user) { me = null; return }
  const p = await must(sb.from('profiles').select('username,avatar,named').eq('id', s.user.id).maybeSingle());
  me = {id: s.user.id, name: p?.username || 'player', pic: p?.avatar || '', named: p?.named !== false, mail: (s.user.app_metadata?.providers || ['email']).includes('email')};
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
  asked = fetch(C.supabaseUrl.replace(/\/$/, '') + '/auth/v1/settings', {headers: {apikey: C.supabaseKey}}).then(r => r.json()).then(s => { providers = {...s.external, confirm: !s.mailer_autoconfirm} }).catch(() => { providers = {email: true} });
  const {data} = await sb.auth.getSession(); await who(data.session).catch(() => {});
  sb.auth.onAuthStateChange((ev, s) => { if (ev === 'SIGNED_IN' && s?.user && s.user.id !== me?.id) setTimeout(async () => { await who(s).catch(() => {}); if (me) await moveIn(); tell() }, 0); if (ev === 'SIGNED_OUT' && me) { me = null; tell() } });
  /* new here through Google or Discord: a username comes first, whatever page they land on */
  if (me && !me.named && !/^(welcome|login|signup|terms|privacy)$/.test(document.body.dataset.page)) { A.leaving = true; location.replace('welcome?next=' + encodeURIComponent(location.pathname.split('/').pop().replace(/\.html$/, '') + (/[?&](g|u|list|steam)=/.test(location.search) ? location.search : '') + location.hash)); return }
  if (me) await moveIn();
  /* back from Google or Discord without finishing */
  { const q = new URLSearchParams(location.search), h = new URLSearchParams(location.hash.slice(1)), no = q.get('error') || h.get('error'); if (no && !me) { ['error', 'error_code', 'error_description', 'sb'].forEach(k => q.delete(k)); history.replaceState(null, '', location.pathname + (q.size ? '?' + q : '')); later(no === 'access_denied' && !/expired/i.test(q + h) ? 'Login cancelled.' : 'That login didn’t work. Try again.') } }
  /* back from the link in a "forgot password" email */
  if (new URLSearchParams(location.search).get('reset')) { history.replaceState(null, '', location.pathname); if (me) setTimeout(() => A.newPassword(), 300); else later('That link has expired, or was opened in a different browser. Ask for a new one.') }
})().catch(e => { console.error(e) });

const withName = '*,profiles(username,avatar)', flat = L => L.map(({profiles, ...r}) => ({...r, by: profiles?.username || 'player', pic: profiles?.avatar || ''})), mineRow = r => ({...r, by: 'You', user_id: 'me'});
const byDate = L => L.sort((a, b) => a.updated < b.updated ? 1 : -1);
const plain = e => /invalid login/i.test(e.message) ? 'That email and password don’t match.' : /not confirmed/i.test(e.message) ? 'Open the link in the email we sent you first.' : /already registered/i.test(e.message) ? 'That email already has an account. Log in instead.' : /not.authorized/i.test(e.message + e.code) ? 'New accounts by email aren’t open to everyone yet. Try again soon.' : /rate limit|security purposes/i.test(e.message) ? 'Too many emails were sent just now. Wait a little and try again.' : /different from the old/i.test(e.message) ? 'That’s already your password. Pick a new one.' : /weak|pwned/i.test(e.message + e.code) ? 'That password is too easy to guess. Pick another one.' : /reauthentication|recent/i.test(e.message) ? 'Log out, log in again, and then change your password.' : /Failed to fetch|NetworkError|Load failed/i.test(e.message) ? 'No connection. Try again in a moment.' : e.message;
const EYE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.700 12c1-2 4.300-6 9.300-6s8.300 4 9.300 6c-1 2-4.300 6-9.300 6s-8.300-4-9.300-6Z"/><circle cx="12" cy="12" r="2.800"/></svg>';
const pass = (t, fresh) => `<label class="f">${t}<span class="pw"><input class="field" name="password" type="password" autocomplete="${fresh ? 'new' : 'current'}-password" ${fresh ? 'placeholder="At least 8 characters"' : ''}><button type="button" aria-label="Show password" aria-pressed="false" data-eye>${EYE}</button></span></label>`;
const eye = d => $$('[data-eye]', d).forEach(b => b.onclick = () => { const i = b.previousElementSibling, on = i.type === 'password'; i.type = on ? 'text' : 'password'; b.setAttribute('aria-pressed', on); i.focus() });
/* swear words and slurs stay out of anything others can read. The database checks this too */
const clean = (...L) => { if (L.some(x => WORDS.text(x))) throw new Error('Please take out the swear words or slurs, then save again.') };
/* says while you type whether a username can be yours */
const SAY = {ok: n => `${n} is available.`, yours: () => 'This is your username now.', taken: n => `${n} is taken. Try another one.`, rude: () => 'That username isn’t allowed. Pick another one.', held: () => 'That name is kept for the site. Pick another one.', shape: () => 'Use 3 to 20 letters, numbers or underscores.'};
const looks = n => !/^[A-Za-z0-9_]{3,20}$/.test(n) ? 'shape' : WORDS.name(n) ? 'rude' : '';
const nameState = async n => looks(n) || await must(sb.rpc('name_check', {name: n}));
const NAMEBOX = (k, v = '') => `<label class="f">Username<input class="field" name="${k}" autocomplete="nickname" autocapitalize="none" spellcheck="false" maxlength="20" placeholder="3 to 20 letters, numbers or _" value="${esc(v)}"><span class="ns" role="status"></span></label>`;
const watchName = i => { const o = i.parentElement.querySelector('.ns'); let t, run = 0; const show = (k, n) => { o.textContent = k ? SAY[k](n) : ''; o.className = 'ns ' + (k === 'ok' ? 'yes' : k && k !== 'yours' ? 'no' : '') };
  i.addEventListener('input', () => { const n = i.value.trim(), me = ++run; clearTimeout(t); if (!n) return show(''); if (n.length < 3) { o.className = 'ns'; o.textContent = 'Keep going: at least 3 characters.'; return } const bad = looks(n); if (bad) return show(bad, n); o.className = 'ns'; o.textContent = 'Checking…'; t = setTimeout(async () => { try { const k = await nameState(n); if (me === run) show(k, n) } catch (e) { if (me === run) show('') } }, 350) }) };
const nameOk = async n => { const k = await nameState(n); if (k !== 'ok' && k !== 'yours') throw new Error(SAY[k](n)) };
/* the parts that need a secret key run on Supabase, where the keys are kept */
const ask = async (body, fn = 'steam') => {
  const {data} = await sb.auth.getSession(); let r;
  try { r = await fetch(C.supabaseUrl.replace(/\/$/, '') + '/functions/v1/' + fn, {method: 'POST', headers: {apikey: C.supabaseKey, authorization: 'Bearer ' + data.session?.access_token, 'content-type': 'application/json'}, body: JSON.stringify(body)}) } catch (e) { throw new Error('No connection. Try again in a moment.') }
  const o = await r.json().catch(() => ({})); if (!r.ok) throw new Error(o.error || 'Something went wrong. Try again in a moment.'); return o;
};
const A = window.ACC = {
  cloud, ready, on: f => bus.add(f), get user() { return me }, get providers() { return providers },
  /* true when something can be saved; otherwise goes to the login page */
  async need() { await ready; if (me) return true; if (cloud && !sb) { toast('Accounts aren’t available right now. Try again soon.'); return false } A.login(); return false },
  /* the login and sign up pages come back to where you were: next is a page of this site, never another address */
  login(mode = 'in', swap) { const here = location.pathname.split('/').pop().replace(/\.html$/, ''), q = new URLSearchParams(location.search), keep = /[?&](g|u|list|steam)=/.test(location.search) ? location.search : ''; const next = /^(login|signup)$/.test(here) ? q.get('next') || '' : here + keep + location.hash; location[swap ? 'replace' : 'assign']((mode === 'up' ? 'signup' : 'login') + (next ? '?next=' + encodeURIComponent(next) : '')) },
  async authPage(d, up) {
    const want = new URLSearchParams(location.search).get('next') || '', page = new URL(/^([a-z]+(\.html)?)?([?#][^\\]*)?$/.test(want) && !/^(login|signup)/.test(want) ? want || 'profile' : 'profile', location.href).href, go = () => location.replace(me && !me.named ? 'welcome?next=' + encodeURIComponent(page.slice(new URL('./', location.href).href.length)) : page);
    await ready; if (!cloud || me) return go(); if (!sb) { d.innerHTML = '<p>Accounts aren’t available right now. Try again in a moment.</p>'; return }
    await Promise.race([asked, new Promise(r => setTimeout(r, 1500))]); A.on(() => me && go());
    const P = [['google', 'Google'], ['discord', 'Discord'], ['twitch', 'Twitch']].filter(p => providers[p[0]]), mail = providers.email !== false;
    d.innerHTML = `<h1>${up ? 'Create your account' : 'Log in'}</h1><p class="soft">${up ? 'Free, and it only takes a minute. What you’ve saved on this device comes with you.' : 'Welcome back. Your games are where you left them.'}</p>${P.map(p => `<button class="btn" data-with="${p[0]}">${p[0] === 'twitch' ? '' : `<img src="icons/${p[0]}.svg" alt="" width="20" height="20">`}Continue with ${p[1]}</button>`).join('')}
    ${mail ? `${P.length ? '<p class="soft" style="text-align:center">or use your email</p>' : ''}<form style="display:grid;gap:14px" novalidate>${up ? NAMEBOX('username') : ''}<label class="f">Email<input class="field" name="email" type="email" autocomplete="${up ? 'email' : 'username'}"></label>${pass('Password', up)}<p class="err" role="alert"></p><button class="btn main">${up ? 'Create account' : 'Log in'}</button></form>
    ${up ? '<p class="soft" style="font-size:14px">By creating an account you agree to the <a href="terms">terms</a>. The <a href="privacy">privacy policy</a> says what is saved.</p>' : providers.confirm ? '<p><button class="link" data-forgot>Forgot your password?</button></p>' : ''}
    <p>${up ? 'Already have an account?' : 'New here?'} <button class="link" data-swap>${up ? 'Log in' : 'Create an account'}</button></p>` : ''}`;
    d.onclick = async e => {
      const w = e.target.closest('[data-with]')?.dataset.with; if (w === 'google' && C.googleId) return A.googleStart(page); if (w) { const {error} = await sb.auth.signInWithOAuth({provider: w, options: {redirectTo: page}}); if (error) toast(error.message) }
      if (e.target.closest('[data-swap]')) A.login(up ? 'in' : 'up'); if (e.target.closest('[data-forgot]')) A.forgot($('[name=email]', d)?.value);
    };
    const f = $('form', d); eye(d); if (up && f) watchName(f.username); if (f) f.onsubmit = async e => {
      e.preventDefault(); const v = Object.fromEntries(new FormData(f)), er = $('.err', f), b = $('.btn.main', f); er.textContent = ''; v.email = v.email.trim();
      if (up) { v.username = v.username.trim(); const k = looks(v.username); if (k) return void (er.textContent = SAY[k]()) }
      if (!/^\S+@\S+\.\S+$/.test(v.email)) return void (er.textContent = 'Enter your email address.');
      if (v.password.length < (up ? 8 : 1)) return void (er.textContent = up ? 'Use at least 8 characters for your password.' : 'Enter your password.');
      b.disabled = true;
      try {
        if (up) await nameOk(v.username);
        const {data, error} = up ? await sb.auth.signUp({email: v.email, password: v.password, options: {data: {username: v.username}, emailRedirectTo: page}}) : await sb.auth.signInWithPassword({email: v.email, password: v.password});
        if (error) throw new Error(plain(error));
        if (data.session) { b.textContent = up ? 'Welcome!' : 'Logging you in'; setTimeout(go, 5000) } /* sooner, once what was saved on this device has moved over: see A.on above */
        else { f.outerHTML = `<p>We sent a link to <strong>${esc(v.email)}</strong>. Open it in this browser to finish creating your account. It can take a minute, and sometimes lands in spam.</p><button class="btn" data-again>Send it again</button>`; $('[data-again]', d).onclick = async e => { e.target.disabled = true; const {error} = await sb.auth.resend({type: 'signup', email: v.email, options: {emailRedirectTo: page}}); toast(error ? plain(error) : 'Sent. Check your inbox.') } }
      } catch (x) { er.textContent = x.message; b.disabled = false }
    };
    $('input', d)?.focus();
  },
  forgot(email = '') {
    const d = sheet('Reset your password', `<p class="soft">Enter your email and we’ll send you a link to choose a new one. Open it in this browser.</p><form style="display:grid;gap:14px" novalidate><label class="f">Email<input class="field" name="email" type="email" autocomplete="username" value="${esc(email)}"></label><p class="err" role="alert"></p><button class="btn main">Send the link</button></form>`, '460px'), f = $('form', d);
    f.onsubmit = async e => { e.preventDefault(); const m = f.email.value.trim(), er = $('.err', f), b = $('.btn', f); if (!/^\S+@\S+\.\S+$/.test(m)) return void (er.textContent = 'Enter your email address.'); b.disabled = true; const {error} = await sb.auth.resetPasswordForEmail(m, {redirectTo: new URL('profile?reset=1', location.href).href}); if (error) { er.textContent = plain(error); b.disabled = false } else f.outerHTML = `<p>If <strong>${esc(m)}</strong> has an account, a link is on its way.</p>` };
    $('input', d).focus();
  },
  newPassword() {
    const d = sheet('Choose a new password', `<form style="display:grid;gap:14px" novalidate>${pass('New password', true)}<p class="err" role="alert"></p><button class="btn main">Save password</button></form>`, '440px'), f = $('form', d); eye(d);
    f.onsubmit = async e => { e.preventDefault(); const er = $('.err', f), b = $('.btn.main', f); if (f.password.value.length < 8) return void (er.textContent = 'Use at least 8 characters for your password.'); b.disabled = true; const {error} = await sb.auth.updateUser({password: f.password.value}); if (error) { er.textContent = plain(error); b.disabled = false } else { d.close(); toast('Password saved.') } };
    $('input', d).focus();
  },
  /* Google login through login.html. Google signs a short-lived token for this one login (nonce), and state proves the login began here */
  async googleStart(page) {
    const rnd = () => [...crypto.getRandomValues(new Uint8Array(24))].map(x => x.toString(16).padStart(2, '0')).join(''), state = rnd(), nonce = rnd();
    const sum = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(nonce)))].map(x => x.toString(16).padStart(2, '0')).join('');
    try { sessionStorage.setItem('kaatia-google', JSON.stringify({state, nonce, page})) } catch (e) { return toast('Your browser is blocking storage, which logging in needs.') }
    location.href = 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({client_id: C.googleId, redirect_uri: new URL('login.html', location.href).href /* spelled as it is at Google */, response_type: 'id_token', scope: 'openid email profile', state, nonce: sum, prompt: 'select_account'});
  },
  async googleFinish(text) {
    const q = new URLSearchParams(text), home = new URL('./', location.href).href; let s = {};
    try { s = JSON.parse(sessionStorage.getItem('kaatia-google')) || {}; sessionStorage.removeItem('kaatia-google') } catch (e) {}
    const to = String(s.page || '').startsWith(home) ? s.page : home, fail = why => location.replace(to + (to.includes('?') ? '&' : '?') + 'error=' + why);
    await ready; if (!sb) return location.replace(home);
    if (!s.state || q.get('state') !== s.state || !q.get('id_token')) return me ? location.replace(to) : fail(q.get('error') === 'access_denied' ? 'access_denied' : 'login');
    const {data, error} = await sb.auth.signInWithIdToken({provider: 'google', token: q.get('id_token'), nonce: s.nonce});
    if (error) { console.error(error.message); return fail('login') }
    for (let i = 0; i < 50 && me?.id !== data.user?.id; i++) await new Promise(r => setTimeout(r, 100));
    location.replace(to);
  },
  /* Google and Discord don't give us a username, so the welcome page asks a new player for one (and a picture, if they like) */
  async welcome(d) {
    const want = new URLSearchParams(location.search).get('next') || '', to = /^([a-z]+(\.html)?)?([?#][^\\]*)?$/.test(want) && !/^(login|signup|welcome)/.test(want) ? want || './' : './';
    await ready; if (!me || me.named) return location.replace(me ? to : 'login');
    d.innerHTML = `<h1>Choose your username</h1><p class="soft">You’re almost in. This is the name other players see on your profile and reviews. You can change it later.</p><div class="wpic"><span id="wp"></span><div><button type="button" class="btn small" id="wb">Add a picture</button><small class="soft">If you like. You can do this later too.</small></div></div><form style="display:grid;gap:14px" novalidate>${NAMEBOX('n')}<p class="err" role="alert"></p><button class="btn main">Continue</button></form><p>Wrong account? <button class="link" id="wo">Log out</button></p>`;
    const f = $('form', d), face = () => { $('#wp').innerHTML = avatar(f.n.value.trim() || '?', me.pic); $('#wb').textContent = me.pic ? 'Change picture' : 'Add a picture' }; face(); watchName(f.n); f.n.addEventListener('input', () => { face(); $('.err', f).textContent = '' });
    $('#wb').onclick = () => A.picture(face); $('#wo').onclick = () => A.askLogout();
    f.onsubmit = async e => { e.preventDefault(); const b = $('.btn.main', f), er = $('.err', f); er.textContent = ''; b.disabled = true; try { await A.rename(f.n.value.trim()); location.replace(to) } catch (x) { er.textContent = x.message; b.disabled = false } };
    f.n.focus();
  },
  /* a profile picture: choose it, move and zoom it in a circle, and it is saved small and without the details a camera adds */
  picture(done) {
    const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*';
    i.onchange = async () => {
      const file = i.files[0]; if (!file) return; const im = new Image(), url = URL.createObjectURL(file);
      try { if (file.size > 25e6) throw 0; im.src = url; await im.decode(); if (!im.naturalWidth) throw 0 } catch { URL.revokeObjectURL(url); return toast('That picture didn’t open. Try a JPG or PNG under 25 MB.') }
      const N = 384, d = sheet('Your picture', `<canvas id="crop" width="${N}" height="${N}" tabindex="0" aria-label="Drag to move the picture"></canvas><label class="f">Zoom<input type="range" id="cz" min="1" max="4" step="0.01" value="1"></label><p class="soft" style="font-size:15px">Drag the picture to move it. Everyone can see it, so keep it friendly.</p><p class="err" role="alert"></p><div class="row"><button class="btn main" id="cs">Save picture</button><button class="btn" data-close>Cancel</button></div>`, '400px'), c = $('#crop', d), g = c.getContext('2d'), k0 = N / Math.min(im.naturalWidth, im.naturalHeight); let z = 1, x = 0, y = 0, at = null;
      const paint = () => { const w = im.naturalWidth * k0 * z, h = im.naturalHeight * k0 * z; x = Math.max(-(w - N) / 2, Math.min((w - N) / 2, x)); y = Math.max(-(h - N) / 2, Math.min((h - N) / 2, y)); g.fillStyle = '#2a3444'; g.fillRect(0, 0, N, N); g.imageSmoothingQuality = 'high'; g.drawImage(im, (N - w) / 2 + x, (N - h) / 2 + y, w, h) }; paint();
      $('#cz', d).oninput = e => { const n = +e.target.value; x *= n / z; y *= n / z; z = n; paint() };
      c.onpointerdown = e => { at = [e.clientX, e.clientY]; c.setPointerCapture(e.pointerId) }; c.onpointerup = c.onpointercancel = () => { at = null }; c.onpointermove = e => { if (!at) return; const k = N / c.clientWidth; x += (e.clientX - at[0]) * k; y += (e.clientY - at[1]) * k; at = [e.clientX, e.clientY]; paint() };
      c.onwheel = e => { e.preventDefault(); const s = $('#cz', d); s.value = z - e.deltaY / 400; s.oninput({target: s}) }; c.onkeydown = e => { const m = {ArrowLeft: [-9, 0], ArrowRight: [9, 0], ArrowUp: [0, -9], ArrowDown: [0, 9]}[e.key]; if (m) { e.preventDefault(); x += m[0]; y += m[1]; paint() } };
      d.addEventListener('close', () => URL.revokeObjectURL(url), {once: true});
      $('#cs', d).onclick = async e => { const b = e.currentTarget; b.disabled = true; b.textContent = 'Saving'; try { const as = (t, q) => new Promise(r => c.toBlob(r, t, q)); let f = await as('image/webp', .86); if (f?.type !== 'image/webp') f = await as('image/jpeg', .88); await A.savePicture(f); d.close(); toast('Picture saved.'); done?.() } catch (x) { $('.err', d).textContent = x.message; b.disabled = false; b.textContent = 'Save picture' } };
    };
    i.click();
  },
  async savePicture(file) {
    const old = me.pic, path = `${me.id}/${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}.${file.type === 'image/webp' ? 'webp' : 'jpg'}`, {error} = await sb.storage.from('avatars').upload(path, file, {contentType: file.type, cacheControl: '31536000'}); if (error) throw new Error('The picture wasn’t saved. Try again in a moment.');
    await must(sb.from('profiles').update({avatar: path}).eq('id', me.id)); me.pic = path; if (old) await sb.storage.from('avatars').remove([old]).catch(() => {}); tell();
  },
  async dropPicture() { const old = me.pic; await must(sb.from('profiles').update({avatar: ''}).eq('id', me.id)); me.pic = ''; if (old) await sb.storage.from('avatars').remove([old]).catch(() => {}); tell() },
  /* asks first, then goes to the front page */
  leaving: false,
  askLogout() {
    const d = sheet('Log out?', `<p>Your games, reviews and loadouts stay in your account. You can log back in any time.</p><p class="err" role="alert"></p><div class="row"><button class="btn main" data-yes>Log out</button><button class="btn" data-close>Stay logged in</button></div>`, '440px');
    $('[data-yes]', d).onclick = async e => { e.target.disabled = true; try { A.leaving = true; await A.logout(); later('You’re logged out.'); location.href = './' } catch (x) { A.leaving = false; $('.err', d).textContent = 'That didn’t work. Try again in a moment.'; e.target.disabled = false } };
  },
  async logout() { await sb?.auth.signOut(); me = null; tell() },
  /* the box for changing your username later */
  newName() {
    const d = sheet('Change username', `<form style="display:grid;gap:16px" novalidate>${NAMEBOX('n', me.name)}<p class="soft" style="font-size:15px">Links to your old profile address stop working.</p><p class="err" role="alert"></p><div class="row"><button class="btn main">Save username</button></div></form>`, '440px'), f = $('form', d); watchName(f.n);
    f.onsubmit = async e => { e.preventDefault(); const b = $('.btn.main', f); b.disabled = true; try { await A.rename(f.n.value.trim()); d.close(); toast('Username saved.') } catch (x) { $('.err', f).textContent = x.message; b.disabled = false } };
    f.n.select();
  },
  async rename(n) { await nameOk(n); await must(sb.from('profiles').update({username: n}).eq('id', me.id)); me.name = n; me.named = true; tell() },
  async erase(name) { if (cloud) { if (name.toLowerCase() === me.name.toLowerCase()) { const {data} = await sb.storage.from('avatars').list(me.id).catch(() => ({})); if (data?.length) await sb.storage.from('avatars').remove(data.map(f => me.id + '/' + f.name)).catch(() => {}) } await must(sb.rpc('delete_me', {name})); await sb.auth.signOut({scope: 'local'}).catch(() => {}); me = null } else { D = blank(); keep() } tell() },
  async profile(name) { await ready; if (!cloud || !sb) return null; return await must(sb.from('profiles').select('id,username,created,avatar').ilike('username', name.replace(/[\\%_]/g, '\\$&')).maybeSingle()) },

  /* reviews: {game, user} narrows them down */
  async reviews({game, user, limit = 60} = {}) { await ready; if (!sb) return byDate(Object.values(D.reviews).filter(r => !game || r.game === game).map(mineRow)); let q = sb.from('reviews').select(withName).order('updated', {ascending: false}).limit(limit); if (game) q = q.eq('game', game); if (user) q = q.eq('user_id', user); return flat(await must(q)) },
  async score(game) { await ready; if (!sb) { const r = D.reviews[game]; return r ? {score: r.rating, reviews: 1} : null } return await must(sb.from('game_scores').select('score,reviews').eq('game', game).maybeSingle()) },
  async saveReview(g, {rating, body, spoiler}) { clean(body); const r = {...slim(g), rating, body: body.trim(), spoiler: !!spoiler, updated: now()}; if (sb) await must(sb.from('reviews').upsert({...r, user_id: me.id}, {onConflict: 'user_id,game'})); else { D.reviews[g.game] = {...r, id: D.reviews[g.game]?.id || uid()}; keep() } tell() },
  async dropReview(id) { if (sb) await must(sb.from('reviews').delete().eq('id', id)); else { for (const k in D.reviews) if (D.reviews[k].id === id) delete D.reviews[k]; keep() } tell() },

  /* the shelf: playing, played, want, dropped */
  async shelf(user) { await ready; if (!sb) return byDate(Object.values(D.shelf)); const id = user || me?.id; return id ? await must(sb.from('shelf').select('*').eq('user_id', id).order('updated', {ascending: false}).limit(2000)) : [] },
  async status(game) { await ready; if (!sb) return D.shelf[game]?.status || ''; if (!me) return ''; return (await must(sb.from('shelf').select('status').eq('user_id', me.id).eq('game', game).maybeSingle()))?.status || '' },
  async setStatus(g, status) { if (sb) await must(status ? sb.from('shelf').upsert({...slim(g), status, user_id: me.id, updated: now()}, {onConflict: 'user_id,game'}) : sb.from('shelf').delete().eq('user_id', me.id).eq('game', g.game)); else { if (status) D.shelf[g.game] = {...slim(g), status, updated: now()}; else delete D.shelf[g.game]; keep() } tell() },

  async lists({user, limit = 100} = {}) { await ready; if (!sb) return byDate(D.lists.map(mineRow)); let q = sb.from('lists').select(withName + ',items:list_items(game,name,cover,added)').order('updated', {ascending: false}).limit(limit); if (user) q = q.eq('user_id', user); return flat(await must(q)).map(l => ({...l, items: l.items.sort((a, b) => a.added < b.added ? -1 : 1)})) },
  async saveList({id, title, note = ''}) { clean(title, note); const r = {title: title.trim(), note: note.trim(), updated: now()}; if (sb) { id = id ? (await must(sb.from('lists').update(r).eq('id', id)), id) : (await must(sb.from('lists').insert(r).select('id').single())).id } else { const l = D.lists.find(l => l.id === id); if (l) Object.assign(l, r); else D.lists.push({...r, id: id = uid(), items: []}); keep() } tell(); return id },
  async dropList(id) { if (sb) await must(sb.from('lists').delete().eq('id', id)); else { D.lists = D.lists.filter(l => l.id !== id); keep() } tell() },
  async inList(id, g, on) { if (sb) { await must(on ? sb.from('list_items').upsert({list_id: id, ...slim(g)}, {onConflict: 'list_id,game', ignoreDuplicates: true}) : sb.from('list_items').delete().eq('list_id', id).eq('game', g.game)); await must(sb.from('lists').update({updated: now()}).eq('id', id)) } else { const l = D.lists.find(l => l.id === id); l.items = l.items.filter(i => i.game !== g.game); if (on) l.items.push({...slim(g), added: now()}); l.updated = now(); keep() } tell() },

  async loadouts({game, user, limit = 60} = {}) { await ready; if (!sb) return byDate(D.loadouts.filter(l => !game || l.game === game).map(mineRow)); let q = sb.from('loadouts').select(withName).order('updated', {ascending: false}).limit(limit); if (game) q = q.eq('game', game); if (user) q = q.eq('user_id', user); return flat(await must(q)) },
  async saveLoadout(g, {id, title, slots, note}) { clean(title, note, ...slots.flat()); const r = {...slim(g), title: title.trim(), slots, note: note.trim(), updated: now()}; if (sb) await must(id ? sb.from('loadouts').update(r).eq('id', id) : sb.from('loadouts').insert(r)); else { const l = D.loadouts.find(l => l.id === id); if (l) Object.assign(l, r); else D.loadouts.push({...r, id: uid()}); keep() } tell() },
  async dropLoadout(id) { if (sb) await must(sb.from('loadouts').delete().eq('id', id)); else { D.loadouts = D.loadouts.filter(l => l.id !== id); keep() } tell() },
  /* the feedback board. mine = this person gave it a point */
  async feedback() { await ready; if (cloud && !sb) throw new Error('Feedback didn’t load. Reload the page.'); if (!sb) return D.feedback.map(f => ({...f, by: 'You', user_id: 'me', mine: !!D.votes[f.id], points: D.votes[f.id] ? 1 : 0})); const q = s => sb.from('feedback').select('*,profiles!feedback_user_id_fkey(username),feedback_votes(user_id)').order(s, {ascending: false}).limit(400), [a, b] = await Promise.all([must(q('points')), must(q('created'))]); return [...new Map([...a, ...b].map(f => [f.id, f])).values()].map(({profiles, feedback_votes, ...f}) => ({...f, by: profiles?.username || 'player', mine: feedback_votes.length > 0})) },
  async saveFeedback({id, kind, title, body}) { clean(title, body); const r = {kind, title, body}; if (sb) await must(id ? sb.from('feedback').update(r).eq('id', id) : sb.from('feedback').insert(r)); else { const f = D.feedback.find(f => f.id === id); if (f) Object.assign(f, r); else D.feedback.push({...r, id: uid(), status: 'open', created: now()}); keep() } },
  async dropFeedback(id) { if (sb) await must(sb.from('feedback').delete().eq('id', id)); else { D.feedback = D.feedback.filter(f => f.id !== id); delete D.votes[id]; keep() } },
  async vote(id, on) { if (sb) await must(on ? sb.from('feedback_votes').upsert({post: id, user_id: me.id}, {onConflict: 'post,user_id', ignoreDuplicates: true}) : sb.from('feedback_votes').delete().eq('post', id).eq('user_id', me.id)); else { if (on) D.votes[id] = 1; else delete D.votes[id]; keep() } },
  async report(kind, target, reason) { const {error} = await sb.from('reports').insert({kind, target, reason}); if (error && !/duplicate/.test(error.message)) throw new Error('The report wasn’t sent. Try again.') },

  /* Steam: whose account it is gets confirmed on Steam's own page, then its games are read on the server */
  async steam(user) { await ready; const id = user || me?.id; return sb && id ? await must(sb.from('steam').select('*').eq('user_id', id).maybeSingle()) : null },
  async steamStart() { if (!await A.need()) return; const state = uid(); const {url} = await ask({action: 'start', state}); if (!/^https:\/\/steamcommunity\.com\/openid\/login\?/.test(url)) throw new Error('Try connecting again.'); sessionStorage.setItem('kaatia-steam', state); location.href = url },
  async steamFinish(q) { const state = q.get('state'), mine = sessionStorage.getItem('kaatia-steam'); sessionStorage.removeItem('kaatia-steam'); if (q.get('openid.mode') === 'cancel') throw new Error('Steam wasn’t connected.'); if (!me) throw new Error('Log in first, then connect Steam.'); if (!state || state !== mine) throw new Error('That Steam sign-in didn’t start here. Try connecting again.'); return await ask({action: 'link', state, params: Object.fromEntries([...q].filter(([k]) => k.startsWith('openid.')))}) },
  async steamSync() { return await ask({action: 'sync'}) },
  async steamShow(on) { await must(sb.from('steam').update({shown: on}).eq('user_id', me.id)) },
  async steamDrop() { await must(sb.from('steam').delete().eq('user_id', me.id)) },
  async steamGame(apps) { return await ask({action: 'game', apps}) },
  /* the other platforms: linked ones, hours typed in by hand, and the names people use there */
  async links(user) { await ready; const id = user || me?.id; return sb && id ? await must(sb.from('links').select('*').eq('user_id', id)) : [] },
  async hours(user) { await ready; const id = user || me?.id; return sb && id ? await must(sb.from('hours').select('*').eq('user_id', id).order('updated', {ascending: false}).limit(2000)) : [] },
  async tags(user) { await ready; const id = user || me?.id; return sb && id ? (await must(sb.from('tags').select('tags').eq('user_id', id).maybeSingle()))?.tags || {} : {} },
  async saveTags(tags) { clean(...Object.values(tags)); await must(sb.from('tags').upsert({user_id: me.id, tags}, {onConflict: 'user_id'})) },
  async saveHours(g, platform, minutes) { await must(minutes ? sb.from('hours').upsert({...slim(g), platform, minutes, user_id: me.id, updated: now()}, {onConflict: 'user_id,game,platform'}) : sb.from('hours').delete().eq('user_id', me.id).eq('game', g.game).eq('platform', platform)) },
  async platforms(action, more) { return await ask({action, ...more}, 'platforms') },
  async linkShow(platform, on) { await must(sb.from('links').update({shown: on}).eq('user_id', me.id).eq('platform', platform)) },
  async linkDrop(platform) { await must(sb.from('links').delete().eq('user_id', me.id).eq('platform', platform)) },
  /* adds many games at once and leaves the ones already there as they are */
  async addMany(L) { for (let i = 0; i < L.length; i += 400) await must(sb.from('shelf').upsert(L.slice(i, i + 400).map(g => ({...slim(g), status: g.status, user_id: me.id})), {onConflict: 'user_id,game', ignoreDuplicates: true})); tell() },

  /* arena champions: {arena: pick} */
  async champions(user) { await ready; if (!sb) return null; const id = user || me?.id; if (!id) return null; return Object.fromEntries((await must(sb.from('champions').select('arena,pick').eq('user_id', id).order('updated'))).map(r => [r.arena, r.pick])) },
  async crown(map) { await ready; if (!sb || !me || !Object.keys(map).length) return; await must(sb.from('champions').upsert(Object.entries(map).map(([arena, pick]) => ({user_id: me.id, arena, pick, updated: now()})), {onConflict: 'user_id,arena'})) },
  async counts() { await ready; if (!sb) return null; const c = {}; for (const r of await must(sb.from('arena_counts').select('*').limit(5000))) (c[r.arena] ??= {})[r.pick] = r.votes; return c }
};
const avatar = window.avatar = (n, pic) => `<span class="av" style="--c:${['#93c4b8', '#e39b80', '#ecca8a', '#b99bc0', '#a5bfd6', '#d3a3a3'][shard(n, 6)]}" aria-hidden="true">${esc(n[0] || '?')}${pic && cloud ? `<img src="${esc(C.supabaseUrl.replace(/\/$/, '') + '/storage/v1/object/public/avatars/' + pic)}" alt="" onerror="this.remove()">` : ''}</span>`;
const draw = () => { const w = $('#who'); if (!w) return; w.innerHTML = !cloud ? `<a class="me" href="profile">${avatar('You')}<span>My space</span></a>` : me ? `<a class="me" href="profile" aria-label="My profile">${avatar(me.named ? me.name : '?', me.pic)}<span>${me.named ? esc(me.name) : 'New player'}</span></a>` : '<a class="lin" id="login" href="login">Login</a><a class="sup" id="signup" href="signup">Sign up</a>'; const n = $('#navwho'); if (n) { n.hidden = !cloud || !!me; n.innerHTML = n.hidden ? '' : '<a class="lin" data-in="in" href="login">Login</a><a class="sup" data-in="up" href="signup">Sign up</a>' } /* on phones these two live in the menu */
  for (const [i, m] of [['#login', 'in'], ['#signup', 'up'], ['#navwho [data-in=in]', 'in'], ['#navwho [data-in=up]', 'up']]) { const b = $(i); if (b) b.onclick = e => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); A.login(m) } } };
A.on(draw); if (!cloud) draw(); ready.then(draw);
}
