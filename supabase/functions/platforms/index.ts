// Links Xbox and RetroAchievements accounts to a KaaTia account and reads their games. Runs on Supabase, because the keys must stay secret:
// Supabase > Edge Functions > Secrets > OPENXBL_API_KEY and RETRO_API_KEY. A platform without a key shows as "coming soon" on the site.
// Nobody signs in here: people put a short code on their own Xbox bio or RetroAchievements motto, which only the owner can do.
// @ts-nocheck
const SITES = ['https://kaatia.com/', 'https://sidhucoding.github.io/kaatia/'];
const DB = Deno.env.get('SUPABASE_URL');
const named = (list, old) => { try { const k = JSON.parse(Deno.env.get(list) || '{}'); if (k.default) return k.default } catch { /* older projects */ } return Deno.env.get(old) || '' };
const PUBLIC = named('SUPABASE_PUBLISHABLE_KEYS', 'SUPABASE_ANON_KEY'), SECRET = named('SUPABASE_SECRET_KEYS', 'SUPABASE_SERVICE_ROLE_KEY');
const KEY = {xbox: 'OPENXBL_API_KEY', retro: 'RETRO_API_KEY'}, NAME = {xbox: 'Xbox', retro: 'RetroAchievements'}, SPOT = {xbox: 'bio', retro: 'motto'};
const cors = site => ({'access-control-allow-origin': new URL(site).origin, 'access-control-allow-headers': 'authorization, apikey, content-type, x-client-info', 'access-control-allow-methods': 'POST, OPTIONS', 'content-type': 'application/json', vary: 'origin'});
class Say extends Error { constructor(text, status = 400) { super(text); this.status = status } }
const db = async (path, init = {}) => {
  const r = await fetch(`${DB}/rest/v1/${path}`, {...init, headers: {apikey: SECRET, ...(SECRET.startsWith('ey') ? {authorization: 'Bearer ' + SECRET} : {}), 'content-type': 'application/json', ...init.headers}});
  if (!r.ok) throw new Error(`database ${r.status} ${await r.text()}`);
  const t = await r.text(); return t ? JSON.parse(t) : null;
};
async function caller(req) {
  const authorization = req.headers.get('authorization') || '';
  const r = await fetch(DB + '/auth/v1/user', {headers: {apikey: PUBLIC, authorization}}), u = r.ok ? await r.json() : null;
  if (!u?.id) throw new Say('Log in first.', 401);
  return u.id;
}
/* a fair share each: at most n of this kind of question an hour */
async function share(user, kind, n) {
  const at = new Date(Date.now() - 36e5).toISOString(), mine = `asks?user_id=eq.${user}&kind=eq.${kind}`;
  await db(`${mine}&at=lt.${at}`, {method: 'DELETE'});
  if ((await db(`${mine}&select=at&limit=${n}`)).length >= n) throw new Say('That’s a lot of tries. Wait an hour, then try again.', 429);
  await db('asks', {method: 'POST', headers: {prefer: 'return=minimal'}, body: JSON.stringify({user_id: user, kind})});
}
/* the code belongs to one person and one platform, and can't be worked out without the secret */
async function code(user, platform) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(SECRET), {name: 'HMAC', hash: 'SHA-256'}, false, ['sign']);
  const b = new Uint8Array(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(`kaatia-link:${platform}:${user}`)));
  return 'KAATIA-' + [...b.slice(0, 8)].map(x => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[x % 31]).join('');
}
const get = async (url, init, who) => {
  let r; try { r = await fetch(url, {...init, signal: AbortSignal.timeout(20000)}) } catch { throw new Say(`${who} didn’t answer. Try again in a moment.`, 502) } // never log the address: it can hold the key
  if (r.status === 404) return null;
  if (!r.ok) { console.error(who, 'answered', r.status); throw new Say(r.status === 429 ? `${who} is busy. Try again in an hour.` : `${who} didn’t answer. Try again in a moment.`, 502) }
  return await r.json().catch(() => null);
};
const text = (s, n) => String(s ?? '').slice(0, n), num = v => Number.isFinite(+v) ? Math.max(0, Math.round(+v)) : 0, day = d => { const t = Date.parse(d); return t > 0 ? new Date(t).toISOString().slice(0, 10) : '' };

/* Xbox, through OpenXBL (xbl.io). Its answers can come wrapped as {content, code} */
const xbl = async (path, body) => {
  const o = await get('https://api.xbl.io/v2/' + path, {method: body ? 'POST' : 'GET', headers: {'x-authorization': Deno.env.get(KEY.xbox), accept: 'application/json', 'accept-language': 'en-US', ...(body ? {'content-type': 'application/json'} : {})}, ...(body ? {body: JSON.stringify(body)} : {})}, 'Xbox');
  if (o && 'content' in o) { if (+o.code === 404) return null; if (+o.code >= 400) { console.error('Xbox answered', o.code); throw new Say('Xbox didn’t answer. Try again in a moment.', 502) } return o.content }
  return o;
};
const xbox = {
  async who(name, id) {
    const o = await xbl(id ? 'account/' + id : 'search/' + encodeURIComponent(name)), same = s => s.toLowerCase().replace(/[\s#]/g, '');
    let xuid = id; if (!id) { const p = (o?.people || []).find(p => [p.gamertag, p.modernGamertag, p.uniqueModernGamertag].some(g => g && same(g) === same(name))); if (!p) return null; xuid = String(p.xuid) }
    const u = (id ? o : await xbl('account/' + xuid))?.profileUsers?.[0]; if (!u || !/^\d{10,20}$/.test(xuid)) return null;
    const s = k => u.settings?.find(x => x.id === k)?.value || '', pic = s('GameDisplayPicRaw').replace(/^http:/, 'https:').replace('//images-eds.xboxlive', '//images-eds-ssl.xboxlive');
    return {ext_id: xuid, name: text(s('Gamertag') || name, 64), proof: s('Bio'), points: num(s('Gamerscore')), avatar: /^https:\/\/images-eds-ssl\.xboxlive\.com\/image\?[\w=&.%-]+$/.test(pic) ? pic : ''};
  },
  async games(p) {
    const o = await xbl('player/titleHistory/' + p.ext_id), L = (o?.titles || []).filter(t => t.name && (!t.type || t.type === 'Game')).slice(0, 2000), T = new Map();
    /* time played is asked for 40 games at a time, newest first, so one person can't use the whole hourly share */
    for (let i = 0; i < Math.min(L.length, 200); i += 40) { const r = await xbl('player/stats', {xuids: [p.ext_id], groups: [], stats: L.slice(i, i + 40).map(t => ({name: 'MinutesPlayed', titleId: String(t.titleId)}))}).catch(() => null); if (!r) break; for (const c of r.statlistscollection || []) for (const s of c.stats || []) if (s.value) T.set(String(s.titleid ?? s.titleId), num(s.value)) }
    return {hidden: !o?.titles, games: L.map(t => { const a = t.achievement || {}, id = String(t.titleId); return [id, text(t.name, 160), T.get(id) ?? null, null, num(a.currentAchievements), num(a.totalAchievements), day(t.titleHistory?.lastTimePlayed), (t.devices || []).includes('Xbox360') && !(t.devices || []).some(d => /One|Series/.test(d)) ? 'Xbox 360' : ''] })};
  }
};
/* RetroAchievements has its own official API */
const ra = (page, q) => get(`https://retroachievements.org/API/API_${page}.php?${new URLSearchParams({y: Deno.env.get(KEY.retro), ...q})}`, {headers: {'user-agent': 'KaaTia/1.0 (support@kaatia.com)'}}, 'RetroAchievements');
const retro = {
  async who(name, id) {
    const u = await ra('GetUserProfile', {u: id || name}); if (!u?.User || !u.ULID) return null;
    return {ext_id: text(u.ULID, 64), name: text(u.User, 64), proof: u.Motto || '', points: num(u.TotalPoints) || num(u.TotalSoftcorePoints), avatar: /^\/UserPic\/[\w.-]+$/.test(u.UserPic || '') ? 'https://media.retroachievements.org' + u.UserPic : ''};
  },
  async games(p) {
    const L = []; for (let o = 0; o < 2000; o += 500) { const r = await ra('GetUserCompletionProgress', {u: p.ext_id, c: '500', o: String(o)}); L.push(...(r?.Results || [])); if (!r || L.length >= r.Total || !r.Results?.length) break }
    return {hidden: false, games: L.map(g => [String(g.GameID), text(g.Title, 160), null, null, num(g.NumAwarded), num(g.MaxPossible), day(g.MostRecentAwardedDate), text(g.ConsoleName, 40)])};
  }
};
const P = {xbox, retro};
const row = (p, g) => { const T = g.games.map(x => x[2]).filter(x => x !== null); return {ext_id: p.ext_id, name: p.name, avatar: p.avatar, points: p.points, total: g.games.length, minutes: T.length ? T.reduce((a, b) => a + b, 0) : null, games: g.games, hidden: g.hidden, synced: new Date().toISOString()} };

Deno.serve(async req => {
  const site = SITES.find(s => new URL(s).origin === req.headers.get('origin')) || SITES[0], headers = cors(site);
  const answer = (o, status = 200) => new Response(JSON.stringify(o), {status, headers});
  if (req.method === 'OPTIONS') return new Response(null, {status: 204, headers});
  try {
    if (req.method !== 'POST') throw new Say('Not found', 404);
    const user = await caller(req), {action, platform, name = ''} = await req.json().catch(() => ({}));
    if (action === 'open') return answer(Object.fromEntries(Object.entries(KEY).map(([p, k]) => [p, !!Deno.env.get(k)])));
    if (!Object.hasOwn(P, platform)) throw new Say('Not found', 404);
    if (!Deno.env.get(KEY[platform])) throw new Say(`Connecting ${NAME[platform]} isn’t switched on yet. Check back soon.`, 503);
    const my = await code(user, platform);
    if (action === 'code') return answer({code: my});
    if (action === 'link') {
      const n = String(name).trim(); if (!/^[\p{L}\p{N} _#-]{2,40}$/u.test(n)) throw new Say(platform === 'xbox' ? 'Enter your gamertag.' : 'Enter your RetroAchievements username.');
      await share(user, 'link-' + platform, 8);
      const p = await P[platform].who(n); if (!p) throw new Say(`There’s no ${NAME[platform]} account called ${n}. Check the spelling.`);
      if (!p.proof.toUpperCase().includes(my)) throw new Say(`The code isn’t in the ${SPOT[platform]} of ${p.name} yet. Save it there, wait a minute, then try again.`);
      const r = row(p, await P[platform].games(p));
      await db(`links?platform=eq.${platform}&ext_id=eq.${encodeURIComponent(p.ext_id)}&user_id=neq.${user}`, {method: 'DELETE'}); // whoever proves the account is theirs gets the link
      await db('links?on_conflict=user_id,platform', {method: 'POST', headers: {prefer: 'resolution=merge-duplicates,return=minimal'}, body: JSON.stringify({user_id: user, platform, ...r})});
      return answer({ok: true, hidden: r.hidden, total: r.total});
    }
    if (action === 'sync') {
      const [old] = await db(`links?user_id=eq.${user}&platform=eq.${platform}&select=ext_id,synced`); if (!old) throw new Say(`Connect ${NAME[platform]} first.`);
      if (Date.now() - Date.parse(old.synced) < 60 * 6e4) throw new Say('Your games were refreshed less than an hour ago. Try again later.', 429);
      await share(user, 'sync-' + platform, 4);
      const p = await P[platform].who('', old.ext_id); if (!p) throw new Say(`${NAME[platform]} can’t find that account any more.`);
      const r = row(p, await P[platform].games(p));
      await db(`links?user_id=eq.${user}&platform=eq.${platform}`, {method: 'PATCH', headers: {prefer: 'return=minimal'}, body: JSON.stringify(r)});
      return answer({ok: true, hidden: r.hidden, total: r.total});
    }
    throw new Say('Not found', 404);
  } catch (e) {
    if (e instanceof Say) return answer({error: e.message}, e.status);
    console.error(e.message); return answer({error: 'Something went wrong. Try again in a moment.'}, 500);
  }
});
