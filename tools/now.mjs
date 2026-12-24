/* Collects what changes all day for the News and esports page: headlines, live streams, broadcast schedules, showcases, results.
   Runs every hour. Writes data/now.json. A source that doesn't answer is skipped, and the last good copy of it is kept.
   Uses the same Twitch keys as the library. Headlines link to the outlets; their articles are never copied. */
import fs from 'node:fs';
import path from 'node:path';
const file = path.join(path.resolve(process.argv[2] || '_site'), 'data/now.json'), {IGDB_CLIENT_ID: ID, IGDB_CLIENT_SECRET: SECRET} = process.env;
const old = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {}, out = {...old, at: Date.now()}, log = [];
const UA = 'GGOAT/1.0 (+https://sidhucoding.github.io/gaming-tier-website/)', now = Date.now(), sec = Math.floor(now / 1000);
const get = async (u, o = {}) => { const r = await fetch(u, {...o, headers: {'User-Agent': UA, ...o.headers}, signal: AbortSignal.timeout(20000)}); if (!r.ok) throw new Error(`${new URL(u).host} answered ${r.status}`); return r };
const step = async (k, f) => { try { const x = await f(); if (x?.length || (x && !Array.isArray(x))) { out[k] = x; log.push(`${k}: ${x.length ?? Object.keys(x).length}`) } else log.push(`${k}: nothing, kept the last copy`) } catch (e) { log.push(`${k} skipped: ${e.message}`) } };
const web = u => /^https:\/\/[^\s"'<>]+$/.test(u || '') ? u : '';

/* ---------- headlines ---------- */
const FEEDS = [
  ['PC Gamer', 'https://www.pcgamer.com/rss/', 'pc'], ['Rock Paper Shotgun', 'https://www.rockpapershotgun.com/feed', 'pc'],
  ['Eurogamer', 'https://www.eurogamer.net/feed'], ['GameSpot', 'https://www.gamespot.com/feeds/game-news/'], ['IGN', 'https://feeds.feedburner.com/ign/games-all'], ['Polygon', 'https://www.polygon.com/feed/'], ['Game Informer', 'https://gameinformer.com/rss.xml'], ['GamesRadar', 'https://www.gamesradar.com/rss/'],
  ['Push Square', 'https://www.pushsquare.com/feeds/latest', 'playstation'], ['Pure Xbox', 'https://www.purexbox.com/feeds/latest', 'xbox'], ['Nintendo Life', 'https://www.nintendolife.com/feeds/latest', 'nintendo'],
  ['Esports Insider', 'https://esportsinsider.com/feed', 'esports'], ['esports.gg', 'https://esports.gg/feed/', 'esports'], ['HLTV', 'https://www.hltv.org/rss/news', 'esports'], ['Esports News UK', 'https://esports-news.co.uk/feed/', 'esports'], ['Dexerto', 'https://www.dexerto.com/feed/']];
const JUNK = /\b(deals?|sale|discount|coupon|promo codes?|wordle|connections (hint|answer)|strands|crossword|hints? and answers?|codes \(|best (gaming )?(laptops?|monitors?|chairs?|headsets?|tvs?|vpns?|mouse|keyboards?)|cheapest|% off|\$\d+ off|where to buy|casinos?|betting|sportsbooks?|odds|slots?|gambl\w+|poll:|review:? the|tv series|box office|netflix|movies?|films?|avengers|marvel moments|disney|pixar|nba|nfl|nhl|celebrity|k-?pop|tiktok)\b/i;
/* some outlets also cover films, celebrities and gadgets: go by the story's own section */
const OFF = /^(movies?|films?|tv|tv shows?|tv & movies|entertainment|streaming|comics|anime|celebrit\w+|music|tech|science|sports|tiktok|youtube|k-pop|books|culture|deals|hardware)$/i, OFFURL = /dexerto\.com\/(entertainment|tech|tiktok|youtube|tv-movies|movies|sports|nba|nfl|kpop|anime|music|cricket|football)\/|\/(movies?|tv|entertainment|deals)\//i;
const ENT = {amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…', ndash: '–', mdash: '—', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', eacute: 'é'};
const un = s => String(s || '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, e) => { if (e[0] === '#') { const n = /^#x/i.test(e) ? parseInt(e.slice(2), 16) : +e.slice(1); return n > 31 && n < 0x110000 ? String.fromCodePoint(n) : ' ' } return ENT[e.toLowerCase()] ?? m });
const tag = (x, n) => (new RegExp(`<${n}(?:\\s[^>]*)?>([\\s\\S]*?)</${n}>`, 'i').exec(x) || [])[1] || '', att = (x, re) => web(un((re.exec(x) || [])[1]));
const read = (xml, src, kind) => (xml.match(/<(item|entry)[\s>][\s\S]*?<\/\1>/g) || []).map(x => {
  const body = un(tag(x, 'content:encoded') || tag(x, 'description') || tag(x, 'content') || tag(x, 'summary'));
  const u = web(un(tag(x, 'link')).trim()) || att(x, /<link[^>]*href="([^"]+)"/i), d = Date.parse(un(tag(x, 'pubDate') || tag(x, 'published') || tag(x, 'updated') || tag(x, 'dc:date')).trim());
  const i = att(x, /<media:content[^>]*url="([^"]+\.(?:jpe?g|png|webp)[^"]*)"/i) || att(x, /<media:content[^>]*url="([^"]+)"[^>]*(?:image|medium="image")/i) || att(x, /<media:thumbnail[^>]*url="([^"]+)"/i) || att(x, /<enclosure[^>]*url="([^"]+\.(?:jpe?g|png|webp)[^"]*)"/i) || att(body, /<img[^>]*src="([^"]+)"/i);
  const off = (x.match(/<category[^>]*>[\s\S]*?<\/category>/gi) || []).some(c => OFF.test(un(c.replace(/<\/?category[^>]*>/gi, '')).trim())) && !/video ?games?|gaming/i.test((x.match(/<category[\s\S]*<\/category>/i) || [''])[0]);
  return {off: off || OFFURL.test(u), t: un(un(tag(x, 'title'))).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().slice(0, 200), u, d, i, s: src, k: kind || ''};
}).filter(n => !n.off && n.t && n.u && n.d > now - 6 * 864e5 && n.d < now + 36e5 && !JUNK.test(n.t)).sort((a, b) => b.d - a.d).slice(0, kind ? 14 : 10).map(({off, ...n}) => n);
await step('news', async () => {
  const got = await Promise.all(FEEDS.map(async ([s, u, k]) => { try { const L = read(await (await get(u)).text(), s, k); log.push(`  ${s}: ${L.length} (${L.filter(n => n.i).length} with a picture)`); return L.length ? L : (old.news || []).filter(n => n.s === s && n.d > now - 6 * 864e5) } catch (e) { log.push(`  ${s}: ${e.message}`); return (old.news || []).filter(n => n.s === s && n.d > now - 6 * 864e5) } }));
  const seen = new Set(); return got.flat().sort((a, b) => b.d - a.d).filter(n => { const k = n.t.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 46); return !seen.has(k) && !seen.has(n.u) && seen.add(k) && seen.add(n.u) });
});

/* ---------- Dota 2 results, from OpenDota's open data ---------- */
await step('dota', async () => {
  const S = new Map(); for (const m of await (await get('https://api.opendota.com/api/proMatches')).json()) { if (!m.radiant_name || !m.dire_name) continue; const id = m.series_id || m.match_id, s = S.get(id) || {l: m.league_name, d: m.start_time * 1000, id: m.match_id, w: {[m.radiant_name]: 0, [m.dire_name]: 0}}; const win = m.radiant_win ? m.radiant_name : m.dire_name; s.w[win] = (s.w[win] || 0) + 1; S.set(id, s) }
  return [...S.values()].filter(s => Object.keys(s.w).length === 2).slice(0, 10).map(s => ({...s, w: Object.entries(s.w)}));
});

/* ---------- Twitch and IGDB ---------- */
if (ID && SECRET) {
  const H = await (async () => { try { return {'Client-ID': ID, Authorization: 'Bearer ' + (await (await get('https://id.twitch.tv/oauth2/token', {method: 'POST', body: new URLSearchParams({client_id: ID, client_secret: SECRET, grant_type: 'client_credentials'})})).json()).access_token} } catch (e) { log.push('Twitch sign-in failed: ' + e.message) } })();
  if (H) {
    const tw = async p => (await (await get('https://api.twitch.tv/helix/' + p, {headers: H})).json()).data, ig = async (w, body) => { await new Promise(r => setTimeout(r, 280)); return (await get('https://api.igdb.com/v4/' + w, {method: 'POST', headers: {...H, 'Content-Type': 'text/plain'}, body})).json() };
    const PRO = 'riotgames lck lec lcs cblol valorant valorant_americas valorant_emea valorant_pacific eslcs esl_csgo blastpremier blast pgl pgl_dota2 esl_dota2 dota2ti rocketleague callofduty playapex rainbow6 fortnite capcomfighters tekken evo ewc esportsworldcup overwatch_esports ow_esports pubg_battlegrounds easportsfc nba2kleague gamesdonequick thegameawards xbox playstation nintendo'.split(' ');
    const FAME = 'cs_zywoo s1mple donk1437 niko gafallen caps tenz bigdaddy sumayyl daigothebeastv mena_rdonline arslanash95 sonicfox serral bugha scump imperialhal__ hungrybox ninja shroud kaicenat ibai pokimane valkyrae summit1g xqc'.split(' ');
    const q = L => L.map(x => 'login=' + x).join('&'), g2 = new Map();
    /* Twitch category -> our game page. Chatting, music and the like have no game, so they are left out */
    const link = async ids => { ids = [...new Set(ids)].filter(x => x && !g2.has(x)); for (let i = 0; i < ids.length; i += 100) { const T = await tw('games?' + ids.slice(i, i + 100).map(x => 'id=' + x).join('&')), P = T.filter(g => +g.igdb_id), R = P.length ? await ig('games', `fields slug,name,cover.image_id; where id = (${P.map(g => +g.igdb_id).join(',')}); limit 500;`) : []; for (const g of T) { const r = R.find(x => x.id === +g.igdb_id); g2.set(g.id, r ? {n: g.name, g: r.slug, c: r.cover?.image_id} : null) } } };
    const card = s => ({l: s.user_login, n: s.user_name, t: s.title.slice(0, 160), v: s.viewer_count, i: web(s.thumbnail_url.replace('{width}', 640).replace('{height}', 360)), ...(g2.get(s.game_id) || {n2: s.game_name}), n: s.user_name, gn: s.game_name, r: +/\b(re-?run|highlights?|replay|rebroadcast)\b/i.test(s.title)});
    await step('top', async () => { const L = (await tw('streams?first=100')).filter(s => !s.is_mature && !/bingo|slots|casino|poker|gambl|roulette/i.test(s.game_name + s.title)); await link(L.map(s => s.game_id)); const c = {}; return L.filter(s => g2.get(s.game_id) && (c[s.game_id] = (c[s.game_id] || 0) + 1) <= 3).slice(0, 24).map(card) });
    let users = [];
    await step('pro', async () => { users = await tw('users?' + q(PRO)); log.push('  channels found: ' + users.map(u => `${u.login} (${u.broadcaster_type || 'plain'})`).join(', ')); const L = await tw('streams?first=100&' + PRO.map(x => 'user_login=' + x).join('&')); await link(L.map(s => s.game_id)); out.pro = L.map(card).sort((a, b) => a.r - b.r || b.v - a.v); return out.pro });
    if (!log.some(l => /^pro skipped/.test(l)) && !log.some(l => /^pro: \d/.test(l))) out.pro = []; /* nobody on air is a real answer */
    try { out.fame = (await tw('streams?first=100&' + FAME.map(x => 'user_login=' + x).join('&'))).map(s => s.user_login) } catch { out.fame = [] }
    await step('soon', async () => { const R = []; for (const u of users.filter(u => u.broadcaster_type === 'partner')) try { const s = await tw(`schedule?broadcaster_id=${u.id}&first=8`); for (const x of s.segments || []) if (!x.canceled_until && x.title && Date.parse(x.start_time) < now + 21 * 864e5) R.push({l: u.login, n: u.display_name, t: x.title.slice(0, 160), d: Date.parse(x.start_time), e: Date.parse(x.end_time) || 0, gn: x.category?.name || ''}) } catch (e) { if (!/404/.test(e.message)) log.push(`  ${u.login} schedule: ${e.message}`) } return R.sort((a, b) => a.d - b.d).slice(0, 60) });
    await step('shows', async () => (await ig('events', `fields name,start_time,end_time,live_stream_url,event_logo.image_id; where start_time > ${sec - 3 * 86400}; sort start_time asc; limit 60;`)).map(e => ({n: e.name, d: e.start_time * 1000, e: (e.end_time || 0) * 1000, u: web(e.live_stream_url), i: e.event_logo?.image_id})));
    const SL = 'league-of-legends counter-strike-2 street-fighter-6 dota-2 fortnite valorant call-of-duty-warzone apex-legends mortal-kombat-1 tekken-8 starcraft-ii-wings-of-liberty super-smash-bros-melee overwatch grand-theft-auto-v pubg-mobile mobile-legends-bang-bang counter-strike-global-offensive minecraft-java-edition among-us rocket-league sea-of-thieves'.split(' ');
    await step('covers', async () => Object.fromEntries((await ig('games', `fields slug,cover.image_id; where slug = (${SL.map(s => `"${s}"`).join(',')}); limit 100;`)).filter(g => g.cover).map(g => [g.slug, g.cover.image_id])));
  }
}
/* photos the owner has put in the players folder: faker.jpg goes on Faker's card */
out.faces = Object.fromEntries((fs.existsSync('players') ? fs.readdirSync('players') : []).filter(f => /^[a-z0-9-]+\.(jpe?g|png|webp)$/i.test(f)).map(f => [f.replace(/\.\w+$/, '').toLowerCase(), f]));
fs.mkdirSync(path.dirname(file), {recursive: true}); fs.writeFileSync(file, JSON.stringify(out));
const t = '### News and esports\n\n' + log.join('\n'); console.log(t); if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, '\n' + t.replace(/\n/g, '\n\n') + '\n');
