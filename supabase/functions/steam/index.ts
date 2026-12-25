// Links a Steam account to a KaaTia account and reads its games. Runs on Supabase, because the Steam key must stay secret:
// Supabase > Edge Functions > Secrets > STEAM_API_KEY. People sign in on Steam's own page, so their password never reaches us.
// @ts-nocheck
// the only addresses this answers: the site's own, and the GitHub one it started on
const SITES = ['https://kaatia.com/', 'https://sidhucoding.github.io/kaatia/'];
const OPENID = 'https://steamcommunity.com/openid/login', API = 'https://api.steampowered.com/';
// a Steam key is 32 letters and digits. Spaces, quotes or a line break picked up while pasting are dropped
const KEY = /(?<![0-9a-f])[0-9a-f]{32}(?![0-9a-f])/i.exec(Deno.env.get('STEAM_API_KEY') || '')?.[0] || '';
if (!KEY) console.error('STEAM_API_KEY', Deno.env.get('STEAM_API_KEY') ? 'is saved, but it is not a Steam key (32 letters and digits)' : 'is missing');
const DB = Deno.env.get('SUPABASE_URL');
const named = (list, old) => { try { const k = JSON.parse(Deno.env.get(list) || '{}'); if (k.default) return k.default } catch { /* older projects */ } return Deno.env.get(old) || '' };
const PUBLIC = named('SUPABASE_PUBLISHABLE_KEYS', 'SUPABASE_ANON_KEY'), SECRET = named('SUPABASE_SECRET_KEYS', 'SUPABASE_SERVICE_ROLE_KEY');
const cors = site => ({'access-control-allow-origin': new URL(site).origin, 'access-control-allow-headers': 'authorization, apikey, content-type, x-client-info', 'access-control-allow-methods': 'POST, OPTIONS', 'content-type': 'application/json', vary: 'origin'});
class Say extends Error { constructor(text, status = 400) { super(text); this.status = status } }

const db = async (path, init = {}) => {
  const r = await fetch(`${DB}/rest/v1/${path}`, {...init, headers: {apikey: SECRET, ...(SECRET.startsWith('ey') ? {authorization: 'Bearer ' + SECRET} : {}), 'content-type': 'application/json', ...init.headers}});
  if (!r.ok) throw new Error(`database ${r.status} ${await r.text()}`);
  const t = await r.text(); return t ? JSON.parse(t) : null;
};
const steam = async (path, q) => {
  const r = await fetch(`${API}${path}/?${new URLSearchParams({key: KEY, format: 'json', ...q})}`, {signal: AbortSignal.timeout(12000)});
  if (!r.ok) console.error('Steam answered', r.status, 'to', path); // never log the address: it holds the key
  if (r.status === 401 || r.status === 403) throw Object.assign(new Say('Steam didn’t accept KaaTia’s key. The site’s owner needs to save a new one.', 502), {refused: true});
  if (!r.ok) throw new Say(r.status === 429 ? 'Steam is busy. Try again in a few minutes.' : 'Steam didn’t answer. Try again in a moment.', 502);
  const o = await r.json(); return o.response || o;
};
/* a fair share each: at most n of this kind of question an hour */
async function share(user, kind, n) {
  const at = new Date(Date.now() - 36e5).toISOString(), mine = `asks?user_id=eq.${user}&kind=eq.${kind}`;
  await db(`${mine}&at=lt.${at}`, {method: 'DELETE'});
  if ((await db(`${mine}&select=at&limit=${n}`)).length >= n) throw new Say('That’s a lot at once. Try again in a little while.', 429);
  await db('asks', {method: 'POST', headers: {prefer: 'return=minimal'}, body: JSON.stringify({user_id: user, kind})});
}
/* one game page: how many people are playing now, and this person's achievements if the game is theirs */
async function game(user, apps) {
  const ids = [...new Set((Array.isArray(apps) ? apps : []).map(Number).filter(a => Number.isInteger(a) && a > 0 && a < 1e8))].slice(0, 4); if (!ids.length) throw new Say('Not found', 404);
  await share(user, 'steam-game', 200);
  const [me] = await db(`steam?user_id=eq.${user}&select=steam_id,games`), own = (me?.games || []).filter(g => ids.includes(g[0])).sort((a, b) => b[2] - a[2])[0];
  const [now, got] = await Promise.all([
    Promise.all(ids.map(appid => steam('ISteamUserStats/GetNumberOfCurrentPlayers/v1', {appid}).then(r => r.player_count || 0).catch(() => 0))),
    own ? steam('ISteamUserStats/GetPlayerAchievements/v1', {steamid: me.steam_id, appid: own[0], l: 'english'}).then(r => r.playerstats?.achievements || []).catch(() => []) : [] // games without achievements answer with an error
  ]);
  const done = got.filter(a => a.achieved).sort((a, b) => b.unlocktime - a.unlocktime);
  return {playing: Math.max(...now), app: own?.[0] || ids[0], earned: done.length, possible: got.length, last: done.slice(0, 3).map(a => ({name: String(a.name || a.apiname).slice(0, 120), about: String(a.description || '').slice(0, 240), at: a.unlocktime || 0}))};
}
async function caller(req) {
  const authorization = req.headers.get('authorization') || '';
  const r = await fetch(DB + '/auth/v1/user', {headers: {apikey: PUBLIC, authorization}}), u = r.ok ? await r.json() : null;
  if (!u?.id) throw new Say('Log in first.', 401);
  return u.id;
}
/* the answer Steam sent back with the visitor. Only Steam itself can say whether it is real */
async function proven(p, state) {
  const g = k => String(p?.['openid.' + k] ?? ''), id = /^https:\/\/steamcommunity\.com\/openid\/id\/(\d{17})$/.exec(g('claimed_id'))?.[1], bad = new Say('Steam couldn’t confirm that sign-in. Try connecting again.');
  let back; try { back = new URL(g('return_to')) } catch { throw bad }
  const signed = g('signed').split(','), need = ['op_endpoint', 'claimed_id', 'identity', 'return_to', 'response_nonce', 'assoc_handle'];
  if (!id || g('mode') !== 'id_res' || g('identity') !== g('claimed_id') || g('op_endpoint') !== OPENID || !need.every(k => signed.includes(k))) throw bad;
  if (!SITES.some(s => back.origin + back.pathname === s + 'profile.html') || !/^[\w-]{20,60}$/.test(state) || back.searchParams.get('state') !== state) throw bad;
  if (!(Math.abs(Date.now() - Date.parse(g('response_nonce').slice(0, 20))) < 10 * 6e4)) throw new Say('That Steam sign-in took too long. Try connecting again.');
  const body = new URLSearchParams(); for (const [k, v] of Object.entries(p)) if (/^openid\.[\w.]{1,60}$/.test(k) && String(v).length < 3000) body.set(k, String(v));
  body.set('openid.mode', 'check_authentication');
  const t = await (await fetch(OPENID, {method: 'POST', body, signal: AbortSignal.timeout(12000)})).text();
  if (!/(^|\n)is_valid:true(\n|$)/.test(t)) throw bad;
  return id;
}
async function read(id) {
  const [who, own, lvl] = await Promise.all([steam('ISteamUser/GetPlayerSummaries/v2', {steamids: id}), steam('IPlayerService/GetOwnedGames/v1', {steamid: id, include_appinfo: '1', include_played_free_games: '1'}).catch(e => { if (e.refused) return {}; throw e }), steam('IPlayerService/GetSteamLevel/v1', {steamid: id}).catch(() => ({}))]);
  const p = who.players?.[0] || {}, L = (own.games || []).filter(g => g.appid && g.name).sort((a, b) => b.playtime_forever - a.playtime_forever), sum = k => L.reduce((t, g) => t + (g[k] || 0), 0);
  return {steam_id: id, name: String(p.personaname || 'Steam player').slice(0, 64), avatar: /^https:\/\/avatars\.[\w.]+\/[\w./-]+$/.test(p.avatarfull || '') ? p.avatarfull : '', level: Number.isInteger(lvl.player_level) ? lvl.player_level : null,
    total: L.length, minutes: sum('playtime_forever'), recent: sum('playtime_2weeks'), hidden: !own.games, synced: new Date().toISOString(),
    games: L.slice(0, 4000).map(g => [g.appid, String(g.name).slice(0, 120), g.playtime_forever || 0, g.playtime_2weeks || 0])}; // [app, name, minutes, minutes in the last two weeks]
}

Deno.serve(async req => {
  const site = SITES.find(s => new URL(s).origin === req.headers.get('origin')) || SITES[0], headers = cors(site);
  const answer = (o, status = 200) => new Response(JSON.stringify(o), {status, headers});
  if (req.method === 'OPTIONS') return new Response(null, {status: 204, headers});
  try {
    if (req.method !== 'POST') throw new Say('Not found', 404);
    const user = await caller(req), {action, state = '', params, apps} = await req.json().catch(() => ({}));
    if (!KEY) throw new Say('KaaTia’s Steam key is missing or incomplete. The site’s owner needs to save it again.', 503);
    if (action === 'start') {
      if (!/^[\w-]{20,60}$/.test(state)) throw new Say('Try connecting again.');
      const NS = 'http://specs.openid.net/auth/2.0', pick = NS + '/identifier_select';
      return answer({url: OPENID + '?' + new URLSearchParams({'openid.ns': NS, 'openid.mode': 'checkid_setup', 'openid.return_to': `${site}profile.html?steam=1&state=${state}`, 'openid.realm': site, 'openid.identity': pick, 'openid.claimed_id': pick})});
    }
    if (action === 'link') {
      const id = await proven(params, String(state)), row = await read(id);
      await db(`steam?steam_id=eq.${id}&user_id=neq.${user}`, {method: 'DELETE'}); // whoever proves the Steam account is theirs gets the link
      await db('steam?on_conflict=user_id', {method: 'POST', headers: {prefer: 'resolution=merge-duplicates,return=minimal'}, body: JSON.stringify({user_id: user, ...row})});
      return answer({ok: true, hidden: row.hidden, total: row.total});
    }
    if (action === 'game') return answer(await game(user, apps));
    if (action === 'sync') {
      const [old] = await db(`steam?user_id=eq.${user}&select=steam_id,synced`); if (!old) throw new Say('Connect Steam first.');
      if (Date.now() - Date.parse(old.synced) < 5 * 6e4) throw new Say('Your games were just refreshed. Try again in a few minutes.', 429);
      const row = await read(old.steam_id);
      await db(`steam?user_id=eq.${user}`, {method: 'PATCH', headers: {prefer: 'return=minimal'}, body: JSON.stringify(row)});
      return answer({ok: true, hidden: row.hidden, total: row.total});
    }
    throw new Say('Not found', 404);
  } catch (e) {
    if (e instanceof Say) return answer({error: e.message}, e.status);
    console.error(e.message); return answer({error: 'Something went wrong with Steam. Try again in a moment.'}, 500);
  }
});
