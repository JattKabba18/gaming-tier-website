/* Builds everything that comes from IGDB (and Riot's own public art) when GitHub publishes the site:
     covers.js            pictures for every arena entry, and which game page each one opens
     data/library.json    the All games grid
     data/g/*.json        details for the game pages
   Needs IGDB_CLIENT_ID and IGDB_CLIENT_SECRET. Pictures are not copied: they load from IGDB's and Riot's image servers. */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), site = path.resolve(process.argv[2] || path.join(root, '_site'));
const SIZE = +(process.env.LIBRARY_SIZE || 10000), PAGE = 250, SHARDS = 256;
const {IGDB_CLIENT_ID: ID, IGDB_CLIENT_SECRET: SECRET} = process.env;
const summary = t => { console.log(t); if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, t + '\n') };
if (!ID || !SECRET) { summary('No IGDB keys yet, so the site is published without covers or the game library. See README.md, parts 1 and 2.'); process.exit(0) }

const box = {window: {}}; vm.createContext(box);
for (const f of ['util.js', 'data.js', 'keys.js', 'photos.js', 'pictures.js']) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), box);
const {LIBRARY, ARENAS, GUNS, PHOTOS, PICTURES, slug, keyOf, shard} = box.window;
const fixes = JSON.parse(fs.readFileSync(path.join(root, 'tools/fixes.json'), 'utf8'));

/* our short names, written the way IGDB writes them */
const ALIAS = {
'Pokémon Red & Blue': 'Pokémon Red Version', 'Pokémon Gold & Silver': 'Pokémon Gold Version', 'Pokémon Ruby & Sapphire': 'Pokémon Ruby Version', 'Pokémon Diamond & Pearl': 'Pokémon Diamond Version', 'Pokémon X & Y': 'Pokémon X', 'Pokémon Sun & Moon': 'Pokémon Sun', 'Pokémon: Let\'s Go': 'Pokémon: Let\'s Go, Pikachu!', 'Pokémon Sword & Shield': 'Pokémon Sword', 'Pokémon Scarlet & Violet': 'Pokémon Scarlet',
'Red, Blue & Yellow': 'Pokémon Red Version', 'Gold, Silver & Crystal': 'Pokémon Gold Version', 'Ruby, Sapphire & Emerald': 'Pokémon Ruby Version', 'FireRed & LeafGreen': 'Pokémon FireRed Version', 'Diamond, Pearl & Platinum': 'Pokémon Diamond Version', 'HeartGold & SoulSilver': 'Pokémon HeartGold Version', 'Black & White': 'Pokémon Black Version', 'Black 2 & White 2': 'Pokémon Black Version 2', 'Omega Ruby & Alpha Sapphire': 'Pokémon Omega Ruby',
'Morrowind': 'The Elder Scrolls III: Morrowind', 'Oblivion': 'The Elder Scrolls IV: Oblivion', 'Skyrim': 'The Elder Scrolls V: Skyrim', 'Daggerfall': 'The Elder Scrolls II: Daggerfall', 'Elder Scrolls Online': 'The Elder Scrolls Online', 'Oblivion Remastered': 'The Elder Scrolls IV: Oblivion Remastered',
'Punch-Out!!': 'Mike Tyson\'s Punch-Out!!', 'Skate': 'Skate.', 'Ōkami': 'Okami', 'PUBG: Battlegrounds': 'PlayerUnknown\'s Battlegrounds', 'Resident Evil 7': 'Resident Evil 7: Biohazard', 'NiGHTS into Dreams': 'NiGHTS into Dreams...', 'Splinter Cell': 'Tom Clancy\'s Splinter Cell', 'Metal Gear Solid 2': 'Metal Gear Solid 2: Sons of Liberty', 'Metal Gear Solid 4': 'Metal Gear Solid 4: Guns of the Patriots', 'Sons of Liberty': 'Metal Gear Solid 2: Sons of Liberty', 'Guns of the Patriots': 'Metal Gear Solid 4: Guns of the Patriots', 'Delta: Snake Eater': 'Metal Gear Solid Delta: Snake Eater',
'Final Fantasy XIV: A Realm Reborn': 'Final Fantasy XIV Online', 'Resident Evil (2002 remake)': 'Resident Evil', 'Resident Evil 0': 'Resident Evil Zero', 'Code: Veronica': 'Resident Evil Code: Veronica', 'Super Mario Land 2': 'Super Mario Land 2: 6 Golden Coins', 'Let\'s Go, Pikachu & Eevee': 'Pokémon: Let\'s Go, Pikachu!', 'Ultra Sun & Ultra Moon': 'Pokémon Ultra Sun', 'Brilliant Diamond & Shining Pearl': 'Pokémon Brilliant Diamond', 'Four Swords Adventures': 'The Legend of Zelda: Four Swords Adventures', 'Portable Ops': 'Metal Gear Solid: Portable Ops', 'Ground Zeroes': 'Metal Gear Solid V: Ground Zeroes', 'Knights of the Old Republic': 'Star Wars: Knights of the Old Republic', 'The Last Revelation': 'Tomb Raider: The Last Revelation', 'The Angel of Darkness': 'Tomb Raider: The Angel of Darkness', 'Marvel vs. Capcom 3': 'Marvel vs. Capcom 3: Fate of Two Worlds', 'Campaign Evolved': 'Halo: Campaign Evolved', 'Oracle of Seasons and Ages': 'The Legend of Zelda: Oracle of Seasons', 'Zelda II': 'Zelda II: The Adventure of Link', 'The Lost and Damned': 'Grand Theft Auto IV: The Lost and Damned', 'The Ballad of Gay Tony': 'Grand Theft Auto: The Ballad of Gay Tony', 'GTA Online': 'Grand Theft Auto Online', 'Trilogy': 'Mortal Kombat Trilogy', 'Reach': 'Halo: Reach', 'ODST': 'Halo 3: ODST', 'Sonic 3 & Knuckles': 'Sonic 3 & Knuckles', 'Heat': 'Need for Speed Heat', 'Shift': 'Need for Speed: Shift', 'FIFA 07': 'FIFA Soccer 07', 'FIFA 10': 'FIFA Soccer 10', 'FIFA 11': 'FIFA Soccer 11', 'FIFA 12': 'FIFA Soccer 12', 'PES 2013': 'Pro Evolution Soccer 2013'
};
const SERIES = {gta: ['Grand Theft Auto'], cod: ['Call of Duty'], battlefield: ['Battlefield'], ac: ['Assassin\'s Creed'], zelda: ['The Legend of Zelda'], pokemon: ['Pokémon'], 'resident-evil': ['Resident Evil'], 'final-fantasy': ['Final Fantasy'], halo: ['Halo'], 'god-of-war': ['God of War'], 'metal-gear': ['Metal Gear Solid', 'Metal Gear'], 'far-cry': ['Far Cry', 'Far Cry 3'], nfs: ['Need for Speed'], 'mortal-kombat': ['Mortal Kombat'], 'uncharted-tr': ['Tomb Raider', 'Uncharted', 'Uncharted 3'], 'batman-spider': ['Batman', 'Marvel\'s'], 'bioware-cdpr': ['Mass Effect', 'Dragon Age']};
const longer = n => n.replace(/^GTA: /, 'Grand Theft Auto: ').replace(/^GTA (?=[IV]+$)/, 'Grand Theft Auto ').replace(/^COD 4: /, 'Call of Duty 4: ');
const bare = n => longer(n).replace(/ \((\d{4}|Remake|\d{4} remake)\)$/i, '');
const plain = s => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
const norm = s => plain(s).toLowerCase().replace(/&/g, ' and ').replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const okImg = s => /^[a-z0-9_-]+$/i.test(s || '');

/* ---------- what the arenas need ---------- */
const games = new Map(), people = new Map(), from = new Map();
const want = (key, n, year, series = []) => {
  if (games.has(key) || PHOTOS[key] || fixes[key] === false) return;
  const b = typeof fixes[key] === 'string' ? fixes[key] : ALIAS[n] || bare(n), names = new Set([b, plain(b), b.replace(/'/g, '’'), b.replace(/:/g, '')]);
  if (!fixes[key]) for (const s of series) { names.add(`${s}: ${b}`); names.add(`${s} ${b}`) }
  games.set(key, {key, n, year, core: b, names: [...names], sure: !!fixes[key]});
};
/* the game a map, gun, car or character comes from: its cover stands in when there is no picture of the thing itself */
const HOME = {'wz-maps': 'Call of Duty: Warzone', 'wz-guns': 'Call of Duty: Warzone', 'gta-cars': 'Grand Theft Auto V', 'fn-guns': 'Fortnite', 'fn-drops': 'Fortnite', 'cs-maps': 'Counter-Strike 2', 'cs-guns': 'Counter-Strike 2', 'val-maps': 'Valorant', 'val-guns': 'Valorant', 'val-agents': 'Valorant', 'apex-maps': 'Apex Legends', 'apex-legends': 'Apex Legends', 'pubg-maps': 'PlayerUnknown\'s Battlegrounds', 'rl-cars': 'Rocket League', 'mc-biomes': 'Minecraft', 'ow-heroes': 'Overwatch', 'lol-champs': 'League of Legends'};
const SAID = {'Black Ops': 'Call of Duty: Black Ops', 'Black Ops II': 'Call of Duty: Black Ops II', 'Black Ops III': 'Call of Duty: Black Ops III', 'Black Ops 6': 'Call of Duty: Black Ops 6', 'Cold War': 'Call of Duty: Black Ops Cold War', 'World at War': 'Call of Duty: World at War', 'COD 4': 'Call of Duty 4: Modern Warfare', 'Modern Warfare 2': 'Call of Duty: Modern Warfare 2', 'Modern Warfare 3': 'Call of Duty: Modern Warfare 3', 'Modern Warfare (2019)': 'Call of Duty: Modern Warfare', 'Call of Duty': 'Call of Duty: Modern Warfare III', 'Black Ops 4': 'Call of Duty: Black Ops 4', 'Black Ops 7': 'Call of Duty: Black Ops 7', 'Advanced Warfare': 'Call of Duty: Advanced Warfare', 'Mortal Kombat 3': 'Mortal Kombat 3', 'Deadly Alliance': 'Mortal Kombat: Deadly Alliance', 'Unova': 'Pokémon Black Version',
'San Andreas': 'Grand Theft Auto: San Andreas', 'San Andreas and V': 'Grand Theft Auto: San Andreas', 'Vice City': 'Grand Theft Auto: Vice City', 'GTA III': 'Grand Theft Auto III', 'GTA IV': 'Grand Theft Auto IV', 'GTA V': 'Grand Theft Auto V', 'GTA VI': 'Grand Theft Auto VI', 'Liberty City Stories': 'Grand Theft Auto: Liberty City Stories', 'Vice City Stories': 'Grand Theft Auto: Vice City Stories', 'The Lost and Damned': 'Grand Theft Auto IV: The Lost and Damned', 'The Ballad of Gay Tony': 'Grand Theft Auto: The Ballad of Gay Tony', 'Chinatown Wars': 'Grand Theft Auto: Chinatown Wars',
'Kanto': 'Pokémon Red Version', 'Johto': 'Pokémon Gold Version', 'Hoenn': 'Pokémon Ruby Version', 'Sinnoh': 'Pokémon Diamond Version', 'Kalos': 'Pokémon X', 'Alola': 'Pokémon Sun', 'Galar': 'Pokémon Sword', 'Paldea': 'Pokémon Scarlet',
'Uncharted': 'Uncharted 4: A Thief\'s End', 'Horizon': 'Horizon Zero Dawn', 'Metroid': 'Metroid Dread', 'Super Mario': 'Super Mario Odyssey', 'The Legend of Zelda': 'The Legend of Zelda: Breath of the Wild', 'Assassin\'s Creed': 'Assassin\'s Creed II', 'Black Flag': 'Assassin\'s Creed IV: Black Flag', 'Hellblade': 'Hellblade: Senua\'s Sacrifice', 'The Witcher': 'The Witcher 3: Wild Hunt', 'God of War': 'God of War', 'Halo': 'Halo: Combat Evolved', 'Metal Gear': 'Metal Gear Solid', 'Mass Effect': 'Mass Effect 2', 'Batman: Arkham': 'Batman: Arkham Asylum', 'Sekiro': 'Sekiro: Shadows Die Twice', 'Mortal Kombat': 'Mortal Kombat 11', 'Mortal Kombat II': 'Mortal Kombat II', 'Shadow of the Erdtree': 'Elden Ring: Shadow of the Erdtree', 'Doom': 'Doom Eternal', 'The Last of Us': 'The Last of Us', 'Half-Life': 'Half-Life 2', 'Resident Evil': 'Resident Evil 4', 'Devil May Cry': 'Devil May Cry 5'};
const items = [];
for (const g of LIBRARY) want('g_' + g.k, g.n, g.y);
for (const [id, group, q, sub, scenes, list] of ARENAS) for (const [at, e] of list.split('|').entries()) {
  /* same defaults as arenas.js, or the keys would not match */
  const [n, d0, s0] = e.split(';'), d = d0 || sub, s = s0 || scenes.split(',')[at % scenes.split(',').length], i = {k: slug(n), n, d, s}, key = keyOf({id, group}, i);
  items.push({id, group, key, n, d});
  if (group === 'fr') { want(key, n, /^\d{4}$/.test(d) ? +d : 0, SERIES[id]); continue }
  if (id === 'consoles') continue;
  const inName = /\((GTA [IV]+|San Andreas)\)/.exec(n)?.[1] || (/^(San Fierro|Las Venturas)$/.test(n) ? 'San Andreas' : /^Vice City \(/.test(n) ? 'Vice City' : '');
  const game = HOME[id] || SAID[inName] || SAID[d] || SAID[i.n] || d, k = 'src_' + slug(game);
  if (!from.has(key)) from.set(key, {k, game}); if (!games.has(k)) games.set(k, {key: k, n: game, year: 0, core: game, names: [...new Set([game, plain(game), game.replace(/'/g, '’')])], sure: false});
  if (group === 'he' && fixes[key] !== false) people.set(key, {key, n, names: [...new Set([fixes[key] || n, plain(fixes[key] || n), n.replace(/ \(.*\)$/, ''), n.split(',')[0]])], from: [d, sub, game], sure: !!fixes[key]});
}

/* ---------- IGDB: at most 4 requests a second ---------- */
const nap = ms => new Promise(r => setTimeout(r, ms));
async function get(url, opt = {}, tries = 5) {
  for (let t = 1; ; t++) {
    let r, why;
    try { r = await fetch(url, {...opt, signal: AbortSignal.timeout(60000)}) } catch (e) { why = e.name }
    if (r?.ok) return r.json();
    if (r && r.status !== 429 && r.status < 500) throw new Error(`${new URL(url).host} answered ${r.status}: ${(await r.text()).slice(0, 300)}`);
    if (t >= tries) throw new Error(`${new URL(url).host} kept failing (${r?.status || why}).`);
    await nap(1500 * t);
  }
}
let token;
const ask = async (what, body) => { await nap(270); return get('https://api.igdb.com/v4/' + what, {method: 'POST', headers: {'Client-ID': ID, Authorization: 'Bearer ' + token, Accept: 'application/json', 'Content-Type': 'text/plain'}, body}) };
const str = s => '"' + s.replace(/["\\]/g, '') + '"';
async function run(list, question, choose) {
  const found = {};
  for (let i = 0; i < list.length; i += 10) {
    const part = list.slice(i, i + 10), res = await ask('multiquery', part.map((w, j) => question(w, 'q' + j)).join('\n'));
    part.forEach((w, j) => { const x = choose(w, res.find(x => x.name === 'q' + j)?.result || []); if (x) found[w.key] = x });
  }
  return found;
}
const FIELDS = 'fields name,slug,first_release_date,cover.image_id,total_rating_count;', loose = {}, near = {};
const yearOf = c => c?.first_release_date ? new Date(c.first_release_date * 1000).getUTCFullYear() : 0;
const EXTRA = /\b(edition|season|bundle|deluxe|pack|enhanced|anniversary)\b/;
const pickGame = (w, L) => {
  const T = w.names.map(norm), core = norm(w.core); let best = null, top = 0;
  for (const c of L) {
    if (!okImg(c.cover?.image_id) || !c.slug) continue;
    const n = norm(c.name); let s = T.includes(n) ? 100 : c.aka && T.includes(norm(c.aka)) ? 88 : n.endsWith(' ' + core) ? 70 : n.startsWith(core + ' ') ? 45 : n.includes(core) ? 25 : 0;
    if (w.year) { const y = yearOf(c), d = y ? Math.abs(y - w.year) : 2; s += d === 0 ? 30 : d === 1 ? 14 : d === 2 ? -10 : w.sure ? 0 : -70 }
    if (EXTRA.test(n) && !EXTRA.test(core)) s -= 25;
    s += Math.min(28, Math.log10((c.total_rating_count || 0) + 1) * 8);
    if (s > top) { top = s; best = c }
  }
  if (top >= 70) { if (!T.includes(norm(best.name)) || (w.year && yearOf(best) !== w.year)) loose[w.key] = `${w.n} (${w.year || 'any year'}) uses ${best.name} (${yearOf(best) || '?'})`; else delete loose[w.key]; return best }
  near[w.key] = [...new Set([...(near[w.key] || []), ...L.slice(0, 5).map(c => `${c.name} (${yearOf(c) || '?'})`)])].slice(0, 8);
};
const gameQ = (w, id) => { const wide = w.core.includes(' ') || w.core.length > 8, any = [...w.names.map(n => `name ~ ${str(n)}`), ...(wide && !w.sure ? [`name ~ *${str(w.core)}*`] : [])]; return `query games "${id}" { ${FIELDS} where (${any.join(' | ')}) & cover != null; sort total_rating_count desc; limit 50; };` };
const step = async (name, f) => { const t = Date.now(); try { const x = await f(); console.log(`${name}: ${Math.round((Date.now() - t) / 1000)}s`); return x } catch (e) { console.log(`${name} skipped: ${e.message}`); return null } };

token = (await get('https://id.twitch.tv/oauth2/token', {method: 'POST', body: new URLSearchParams({client_id: ID, client_secret: SECRET, grant_type: 'client_credentials'})}).catch(e => { throw new Error('Twitch did not accept the IGDB keys. Check the two secrets in the repository settings. ' + e.message) })).access_token;
const G = [...games.values()], left = () => G.filter(w => !hit[w.key]);
const hit = await run(G, gameQ, pickGame);
console.log('first pass', Object.keys(hit).length, 'of', G.length);
/* games IGDB files under another title */
await step('Other titles', async () => Object.assign(hit, await run(left(), (w, id) => `query alternative_names "${id}" { fields name,game.name,game.slug,game.first_release_date,game.cover.image_id,game.total_rating_count; where (${w.names.slice(0, 2).map(n => `name ~ ${str(n)}`).join(' | ')}) & game.cover != null; limit 30; };`, (w, L) => pickGame(w, L.filter(a => a.game?.name).map(a => ({...a.game, aka: a.name}))))));
await step('Loose search', async () => Object.assign(hit, await run(left(), (w, id) => `query games "${id}" { search ${str(w.core)}; ${FIELDS} where cover != null; limit 30; };`, pickGame)));
if (Object.keys(hit).length < G.length * .3) throw new Error(`Only ${Object.keys(hit).length} of ${G.length} covers were found, so something is wrong. The site that is already online stays as it is.`);

/* ---------- characters ---------- */
const nearFace = {}, faces = {};
const pickPerson = (w, L) => {
  const fit = c => (c.games || []).some(g => w.from.some(f => { const a = norm(f).replace(/ series$/, '').replace(/^gta/, 'grand theft auto'), b = norm(g.name || ''); return a.length > 3 && (b.includes(a) || a.includes(b)) }));
  const c = L.find(c => okImg(c.mug_shot?.image_id) && (w.sure || fit(c))); if (!c && L.length) nearFace[w.key] = L.slice(0, 4).map(c => `${c.name}${c.mug_shot ? '' : ' (no picture)'} in ${(c.games || []).slice(0, 2).map(g => g.name).join('/') || 'no game listed'}`); return c?.mug_shot.image_id;
};
const PF = 'fields name,mug_shot.image_id,games.name;', C = [...people.values()];
await step('Characters', async () => Object.assign(faces, await run(C, (w, id) => `query characters "${id}" { ${PF} where (${w.names.map(n => `name ~ ${str(n)}`).join(' | ')}); limit 30; };`, pickPerson)));
await step('Characters, loose', async () => Object.assign(faces, await run(C.filter(w => !faces[w.key]), (w, id) => `query characters "${id}" { search ${str(w.names[0])}; ${PF} where mug_shot != null; limit 20; };`, pickPerson)));

/* Riot allows its art in free fan projects ("Legal Jibber Jabber"), and serves it publicly */
const riot = {};
await step('League of Legends art', async () => {
  const v = (await get('https://ddragon.leagueoflegends.com/api/versions.json'))[0], D = Object.values((await get(`https://ddragon.leagueoflegends.com/cdn/${v}/data/en_US/champion.json`)).data);
  for (const i of items.filter(i => i.id === 'lol-champs')) { const c = D.find(c => norm(c.name) === norm(i.n)); if (c && /^\w+$/.test(c.id)) riot[i.key] = `t:https://ddragon.leagueoflegends.com/cdn/img/champion/loading/${c.id}_0.jpg` }
});
await step('Valorant art', async () => {
  const ok = u => /^https:\/\/media\.valorant-api\.com\/[\w./-]+\.png$/.test(u || '');
  for (const [id, what, pre, img] of [['val-agents', 'agents?isPlayableCharacter=true', 't:', x => x.displayIcon || x.bustPortrait || x.fullPortrait], ['val-maps', 'maps', 'w:', x => x.splash || x.listViewIcon], ['val-guns', 'weapons', 'x:', x => x.displayIcon]]) {
    const D = (await get('https://valorant-api.com/v1/' + what)).data;
    for (const i of items.filter(i => i.id === id)) { const c = D.find(c => norm(c.displayName) === norm(i.n)); if (c && ok(img(c))) riot[i.key] = pre + img(c) }
  }
});

await step('Overwatch portraits', async () => {
  const D = await get('https://overfast-api.tekrop.fr/heroes');
  for (const i of items.filter(i => i.id === 'ow-heroes')) { const c = D.find(c => norm(c.name) === norm(i.n)); if (c && /^https:\/\/[\w.-]+\/[\w./-]+\.png$/.test(c.portrait)) riot[i.key] = 't:' + c.portrait }
});
/* if one of those sites was down today, keep the picture that is already online */
if (process.env.GITHUB_REPOSITORY) await step('Pictures already online', async () => {
  const [o, n] = process.env.GITHUB_REPOSITORY.toLowerCase().split('/'), r = await fetch(`https://${o}.github.io/${n}/covers.js`, {signal: AbortSignal.timeout(20000)}), old = {window: {}};
  vm.runInNewContext(await r.text(), old, {timeout: 1000}); const was = old.window.COVERS || {};
  for (const i of items) if (/^(ow-heroes|lol-champs|val-)/.test(i.id) && !riot[i.key] && /^[twx]:https:\/\/[\w./-]+$/.test(was[i.key] || '')) riot[i.key] = was[i.key];
});

/* ---------- one picture for every entry ----------
   c: game cover   m: character picture   t: tall picture   w: wide picture   x: cut-out   g: drawn scene with this game's cover beside it */
const pics = {...PICTURES}, open = {};
for (const w of G) if (!w.key.startsWith('src_') && hit[w.key]) { pics[w.key] = 'c:' + hit[w.key].cover.image_id; open[w.key] = hit[w.key].slug }
const same = {}; for (const i of items) { const f = from.get(i.key), h = f && hit[f.k]; if (h) { const k = i.id + h.slug; same[k] = (same[k] || 0) + 1 } }
for (const i of items) {
  if (pics[i.key] || PHOTOS[i.key]) { const h = hit[from.get(i.key)?.k]; if (h) open[i.key] ??= h.slug; continue }
  const f = from.get(i.key), h = f && hit[f.k]; if (h) open[i.key] = h.slug;
  if (riot[i.key]) pics[i.key] = riot[i.key]; else if (faces[i.key]) pics[i.key] = 'm:' + faces[i.key];
  else if (h) pics[i.key] = (same[i.id + h.slug] > 3 || i.group === 'lo' ? 'g:' : 'c:') + h.cover.image_id;
}

/* ---------- the library ---------- */
const FULL = `fields name,slug,first_release_date,cover.image_id,total_rating,total_rating_count,aggregated_rating,aggregated_rating_count,rating,rating_count,hypes,summary,storyline,genres.name,themes.name,platforms.name,platforms.abbreviation,game_modes.name,player_perspectives.name,involved_companies.company.name,involved_companies.developer,involved_companies.publisher,screenshots.image_id,artworks.image_id,videos.video_id,videos.name,similar_games.slug,game_engines.name,collections.name,franchises.name,websites.url,game_type.type,parent_game.slug,parent_game.name;`;
const lib = new Map(), take = L => { for (const g of L) if (g.slug && /^[a-z0-9-]+$/.test(g.slug) && okImg(g.cover?.image_id) && !(g.themes || []).some(t => t.name === 'Erotic')) lib.set(g.slug, g); return L.length };
for (let o = 0; o < SIZE; o += PAGE) { const n = take(await ask('games', `${FULL} where cover != null & version_parent = null & total_rating_count > 2; sort total_rating_count desc; limit ${PAGE}; offset ${o};`)); if (n < PAGE) break; if (o % 2000 === 0) console.log('library', lib.size) }
const now = Math.floor(Date.now() / 1000);
await step('Coming soon', async () => take(await ask('games', `${FULL} where cover != null & version_parent = null & first_release_date > ${now} & hypes > 2; sort hypes desc; limit 400;`)));
const need = [...new Set([...Object.values(open)])].filter(s => !lib.has(s));
for (let i = 0; i < need.length; i += 100) take(await ask('games', `${FULL} where slug = (${need.slice(i, i + 100).map(str).join(',')}); limit 100;`));
for (const k in open) if (!lib.has(open[k])) delete open[k];
const all = [...lib.values()], hours = {};
/* stores, age ratings, languages and how exact the release date is; each on its own, so one failing leaves the others */
const more = {}, extra = (name, fields, f) => step(name, async () => { for (let i = 0; i < all.length; i += 250) for (const g of await ask('games', `fields ${fields}; where id = (${all.slice(i, i + 250).map(g => g.id).join(',')}); limit 250;`)) { const x = f(g); if (x) Object.assign(more[g.id] ??= {}, x) } return true });
const STORES = [['Steam', /^store\.steampowered\.com$/, /^\/app\/\d+/], ['Epic Games Store', /^(store|www)?\.?epicgames\.com$/, /\/(p|product)\//], ['GOG', /^(www\.)?gog\.com$/, /\/game\//], ['PlayStation Store', /^store\.playstation\.com$/, /\/(product|concept)\//], ['Xbox', /^(www\.)?(xbox|microsoft)\.com$/, /\/(games\/store|p|store)\//], ['Nintendo eShop', /^(www\.|store\.)?nintendo\.com$|^www\.nintendo\.[a-z.]+$/, /\/(store\/products|games\/detail|Games|products)\//], ['App Store', /^(apps|itunes)\.apple\.com$/, /\/app\//], ['Google Play', /^play\.google\.com$/, /\/store\/apps/], ['itch.io', /\.itch\.io$/, /./]];
const steamIds = {}; /* Steam's own number for each game, so a linked Steam account can be matched to our pages */
await extra('Stores', 'external_games.url,external_games.uid,external_games.external_game_source.name,websites.url', g => {
  const found = {}, add = u => { let x; try { x = new URL(String(u).replace(/^http:/, 'https:')) } catch { return } if (x.protocol !== 'https:') return; const s = STORES.find(([, h, p]) => h.test(x.hostname) && p.test(x.pathname)); if (s) found[s[0]] ??= x.href.replace(/\?utm.*$/, '') };
  for (const w of g.websites || []) add(w.url);
  for (const e of g.external_games || []) { if (e.external_game_source?.name === 'Steam' && /^\d+$/.test(e.uid || '')) { add('https://store.steampowered.com/app/' + e.uid); steamIds[e.uid] ??= g.id } add(e.url) }
  const main = /\/app\/(\d+)/.exec(found.Steam || ''); if (main) steamIds[main[1]] = g.id;
  const L = STORES.map(s => s[0]).filter(n => found[n]).map(n => [n, found[n]]); return L.length && {buy: L};
});
const AGE = ['ESRB', 'PEGI', 'USK', 'CERO', 'ACB', 'GRAC', 'CLASS_IND'], ages = g => { const o = {}; for (const a of g.age_ratings || []) { const n = AGE.find(n => n === a.organization?.name?.toUpperCase().replace(/[^A-Z]+/g, '_')), v = a.rating_category?.rating; if (n && v) o[n] ??= [n, v, [...new Set((a.rating_content_descriptions || []).map(d => d.description).filter(Boolean))].slice(0, 8)] } const L = AGE.filter(n => o[n]).map(n => o[n]); return L.length && {age: L} };
const AF = 'age_ratings.organization.name,age_ratings.rating_category.rating';
await extra('Age ratings', AF + ',age_ratings.rating_content_descriptions.description', ages) || await extra('Age ratings, no details', AF, ages);
await extra('Languages', 'language_supports.language.name,language_supports.language_support_type.name', g => {
  const o = {}, bit = {Interface: 1, Audio: 2, Subtitles: 4}; for (const l of g.language_supports || []) if (l.language?.name) o[l.language.name] = (o[l.language.name] || 0) | (bit[l.language_support_type?.name] || 0);
  const L = Object.entries(o).sort((a, b) => (b[0].startsWith('English') - a[0].startsWith('English')) || a[0].localeCompare(b[0])); return L.length && {lang: L};
});
/* "Q4 2026" and "2027" are stored as a date too, so keep the wording when no exact day is known */
await extra('Exact dates', 'first_release_date,release_dates.date,release_dates.human', g => { const L = (g.release_dates || []).filter(x => x.date === g.first_release_date && x.human).map(x => x.human); return L.length && !L.some(h => /^[A-Z][a-z]{2} \d{1,2}, \d{4}$/.test(h)) && {dh: L[0]} });
await step('Time to finish', async () => { for (let i = 0; i < all.length; i += 500) for (const t of await ask('game_time_to_beats', `fields game_id,hastily,normally,completely; where game_id = (${all.slice(i, i + 500).map(g => g.id).join(',')}); limit 500;`)) hours[t.game_id] = [t.hastily, t.normally, t.completely].map(s => s ? Math.max(1, Math.round(s / 3600)) : 0) });

const names = L => [...new Set((L || []).map(x => x?.name).filter(Boolean))], short = p => ({'PC (Microsoft Windows)': 'PC', 'PlayStation 5': 'PS5', 'PlayStation 4': 'PS4', 'PlayStation 3': 'PS3', 'PlayStation 2': 'PS2', 'Nintendo Switch': 'Switch', 'Nintendo Switch 2': 'Switch 2', 'Web browser': 'Web'}[p.name] || p.name);
const count = (f) => { const c = {}; for (const g of all) for (const x of f(g)) c[x] = (c[x] || 0) + 1; return Object.entries(c).sort((a, b) => b[1] - a[1]).map(x => x[0]) };
const genresOf = g => names(g.genres).map(x => ({'Role-playing (RPG)': 'Role-playing', "Hack and slash/Beat 'em up": 'Hack and slash', 'Real Time Strategy (RTS)': 'Real-time strategy', 'Turn-based strategy (TBS)': 'Turn-based strategy', 'Card & Board Game': 'Card and board'}[x] || x)), platsOf = g => [...new Set((g.platforms || []).filter(p => p?.name).map(short))];
const GN = count(genresOf), PN = count(platsOf), TN = count(g => names(g.themes)), date = g => g.first_release_date || 0, r = x => x ? Math.round(x) : 0;
all.sort((a, b) => (b.total_rating_count || 0) - (a.total_rating_count || 0) || (b.hypes || 0) - (a.hypes || 0));
fs.rmSync(path.join(site, 'data'), {recursive: true, force: true}); fs.mkdirSync(path.join(site, 'data/g'), {recursive: true});
/* slug, name, release (unix), cover, score, votes, genres, platforms, themes, hype */
fs.writeFileSync(path.join(site, 'data/library.json'), JSON.stringify({made: now, genres: GN, platforms: PN, themes: TN, games: all.map(g => [g.slug, g.name, date(g), g.cover.image_id, r(g.total_rating), g.total_rating_count || 0, genresOf(g).map(x => GN.indexOf(x)), platsOf(g).map(x => PN.indexOf(x)), names(g.themes).map(x => TN.indexOf(x)), g.hypes || 0])}));
{ const slugOf = new Map(all.map(g => [g.id, g.slug])); fs.writeFileSync(path.join(site, 'data/steam.json'), JSON.stringify(Object.fromEntries(Object.entries(steamIds).map(([a, id]) => [a, slugOf.get(id)]).filter(x => x[1])))) }
const buckets = Array.from({length: SHARDS}, () => ({})), cut = (s, n) => s && s.length > n ? s.slice(0, n).replace(/\s+\S*$/, '') + '…' : s || undefined, imgs = (L, n) => (L || []).map(x => x.image_id).filter(okImg).slice(0, n);
const co = (g, k) => [...new Set((g.involved_companies || []).filter(c => c[k] && c.company?.name).map(c => c.company.name))].slice(0, 4);
for (const g of all) buckets[shard(g.slug, SHARDS)][g.slug] = {n: g.name, d: date(g), c: g.cover.image_id, s: [r(g.total_rating), g.total_rating_count || 0], cr: [r(g.aggregated_rating), g.aggregated_rating_count || 0], pl: [r(g.rating), g.rating_count || 0], a: cut(g.summary, 1600), st: cut(g.storyline, 1800), g: genresOf(g), t: names(g.themes), p: platsOf(g), m: names(g.game_modes), v: names(g.player_perspectives), dev: co(g, 'developer'), pub: co(g, 'publisher'), sh: imgs(g.screenshots, 12), art: imgs(g.artworks, 4), vid: (g.videos || []).filter(v => /^[\w-]{6,20}$/.test(v.video_id || '')).slice(0, 4).map(v => [v.video_id, v.name || 'Video']), sim: (g.similar_games || []).map(x => lib.get(x.slug)).filter(Boolean).slice(0, 12).map(x => [x.slug, x.name, x.cover.image_id, yearOf(x)]), e: names(g.game_engines).slice(0, 3), se: [...new Set([...names(g.collections), ...names(g.franchises)])].slice(0, 4), h: hours[g.id], ...more[g.id], w: (g.websites || []).map(x => x.url).filter(u => /^https:\/\//.test(u || '')).slice(0, 14), ty: g.game_type?.type, par: g.parent_game?.slug && lib.has(g.parent_game.slug) ? [g.parent_game.slug, g.parent_game.name] : undefined};
buckets.forEach((b, i) => fs.writeFileSync(path.join(site, 'data/g', i + '.json'), JSON.stringify(b)));
fs.writeFileSync(path.join(site, 'covers.js'), `/* Written by tools/build.mjs on ${new Date().toISOString().slice(0, 10)}. Data and images: IGDB.com. Valorant and League of Legends art: Riot Games. */\nwindow.COVERS = ${JSON.stringify(pics)};\nwindow.OPENS = ${JSON.stringify(open)};\n`);

/* ---------- report ---------- */
const real = G.filter(w => !w.key.startsWith('src_')), miss = real.filter(w => !hit[w.key]), noPic = items.filter(i => !pics[i.key] && !PHOTOS[i.key]);
const faceless = C.filter(w => !/^[tmwp]:/.test(pics[w.key] || '')), list = (L, f) => L.map(f).join('\n') || 'None', fold = (t, b) => `\n<details><summary>${t}</summary>\n\n${b}\n\n</details>\n`;
summary(`## KaaTia build\n\nLibrary: **${all.length} games**. Arena covers: **${real.length - miss.length} of ${real.length}**. Characters with their own picture: **${C.length - faceless.length} of ${C.length}**. Entries with no picture at all: **${noPic.length}**.\n\nTo fix a cover, add its key to \`tools/fixes.json\`.\nOf ${all.length} games: ${['buy', 'age', 'lang', 'dh'].map(k => `${Object.values(more).filter(x => x[k]).length} ${({buy: 'with store links', age: 'with an age rating', lang: 'with languages', dh: 'without an exact day'})[k]}`).join(', ')}.\n` + fold('Games without a cover', list(miss, w => `- \`${w.key}\` ${w.n}${near[w.key]?.length ? ', closest on IGDB: ' + near[w.key].join(', ') : ''}`)) + fold('Matched under a different name or year, worth a look', list(Object.entries(loose), ([k, v]) => `- \`${k}\` ${v}`)) + fold('Characters that show their game instead', list(faceless, w => `- \`${w.key}\` ${w.n}${nearFace[w.key] ? ', on IGDB: ' + nearFace[w.key].join(', ') : ''}`)) + fold('No picture', list(noPic, i => `- \`${i.key}\` ${i.n}`)));
