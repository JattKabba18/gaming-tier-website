/* Looks up each game's cover (and character pictures where IGDB has one) and writes covers.js.
   Needs IGDB_CLIENT_ID and IGDB_CLIENT_SECRET. Stores only IGDB image ids: the pictures load from IGDB's own image server. */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), out = process.argv[2] || path.join(root, 'covers.js');
const {IGDB_CLIENT_ID: ID, IGDB_CLIENT_SECRET: SECRET} = process.env;
const summary = t => { console.log(t); if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, t + '\n') };
if (!ID || !SECRET) { summary('No IGDB keys yet, so the site is published without covers. See README.md, parts 1 and 2.'); process.exit(0) }

/* the site's own data files */
const box = {window: {}}; vm.createContext(box);
for (const f of ['data.js', 'keys.js', 'photos.js']) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), box);
const {LIBRARY, ARENAS, GUNS, PHOTOS, slug, keyOf} = box.window;
const fixes = JSON.parse(fs.readFileSync(path.join(root, 'tools/fixes.json'), 'utf8'));

/* our short names, written the way IGDB writes them */
const ALIAS = {
'Pokémon Red & Blue': 'Pokémon Red Version', 'Pokémon Gold & Silver': 'Pokémon Gold Version', 'Pokémon Ruby & Sapphire': 'Pokémon Ruby Version', 'Pokémon Diamond & Pearl': 'Pokémon Diamond Version', 'Pokémon X & Y': 'Pokémon X', 'Pokémon Sun & Moon': 'Pokémon Sun', 'Pokémon: Let\'s Go': 'Pokémon: Let\'s Go, Pikachu!', 'Pokémon Sword & Shield': 'Pokémon Sword', 'Pokémon Scarlet & Violet': 'Pokémon Scarlet',
'Red, Blue & Yellow': 'Pokémon Red Version', 'Gold, Silver & Crystal': 'Pokémon Gold Version', 'Ruby, Sapphire & Emerald': 'Pokémon Ruby Version', 'FireRed & LeafGreen': 'Pokémon FireRed Version', 'Diamond, Pearl & Platinum': 'Pokémon Diamond Version', 'HeartGold & SoulSilver': 'Pokémon HeartGold Version', 'Black & White': 'Pokémon Black Version', 'Black 2 & White 2': 'Pokémon Black Version 2', 'Omega Ruby & Alpha Sapphire': 'Pokémon Omega Ruby',
'Morrowind': 'The Elder Scrolls III: Morrowind', 'Oblivion': 'The Elder Scrolls IV: Oblivion', 'Skyrim': 'The Elder Scrolls V: Skyrim', 'Daggerfall': 'The Elder Scrolls II: Daggerfall', 'Elder Scrolls Online': 'The Elder Scrolls Online', 'Oblivion Remastered': 'The Elder Scrolls IV: Oblivion Remastered',
'Punch-Out!!': 'Mike Tyson\'s Punch-Out!!', 'Skate': 'Skate.', 'Ōkami': 'Okami', 'PUBG: Battlegrounds': 'PlayerUnknown\'s Battlegrounds', 'Resident Evil 7': 'Resident Evil 7: Biohazard', 'NiGHTS into Dreams': 'NiGHTS into Dreams...', 'Splinter Cell': 'Tom Clancy\'s Splinter Cell', 'Metal Gear Solid 2': 'Metal Gear Solid 2: Sons of Liberty', 'Metal Gear Solid 4': 'Metal Gear Solid 4: Guns of the Patriots', 'Sons of Liberty': 'Metal Gear Solid 2: Sons of Liberty', 'Guns of the Patriots': 'Metal Gear Solid 4: Guns of the Patriots', 'Delta: Snake Eater': 'Metal Gear Solid Delta: Snake Eater',
'Final Fantasy XIV: A Realm Reborn': 'Final Fantasy XIV Online', 'Resident Evil (2002 remake)': 'Resident Evil', 'Resident Evil 0': 'Resident Evil Zero', 'Code: Veronica': 'Resident Evil Code: Veronica', 'Oracle of Seasons and Ages': 'The Legend of Zelda: Oracle of Seasons', 'Zelda II': 'Zelda II: The Adventure of Link', 'The Lost and Damned': 'Grand Theft Auto IV: The Lost and Damned', 'The Ballad of Gay Tony': 'Grand Theft Auto: The Ballad of Gay Tony', 'GTA Online': 'Grand Theft Auto Online', 'Trilogy': 'Mortal Kombat Trilogy', 'Reach': 'Halo: Reach', 'ODST': 'Halo 3: ODST', 'Sonic 3 & Knuckles': 'Sonic 3 & Knuckles', 'Heat': 'Need for Speed Heat', 'Shift': 'Need for Speed: Shift', 'FIFA 07': 'FIFA Soccer 07', 'FIFA 10': 'FIFA Soccer 10', 'FIFA 11': 'FIFA Soccer 11', 'FIFA 12': 'FIFA Soccer 12', 'PES 2013': 'Pro Evolution Soccer 2013'
};
const SERIES = {gta: ['Grand Theft Auto'], cod: ['Call of Duty'], battlefield: ['Battlefield'], ac: ['Assassin\'s Creed'], zelda: ['The Legend of Zelda'], pokemon: ['Pokémon'], 'resident-evil': ['Resident Evil'], 'final-fantasy': ['Final Fantasy'], halo: ['Halo'], 'god-of-war': ['God of War'], 'metal-gear': ['Metal Gear Solid', 'Metal Gear'], 'far-cry': ['Far Cry', 'Far Cry 3'], nfs: ['Need for Speed'], 'mortal-kombat': ['Mortal Kombat'], 'uncharted-tr': ['Tomb Raider', 'Uncharted', 'Uncharted 3'], 'batman-spider': ['Batman', 'Marvel\'s'], 'bioware-cdpr': ['Mass Effect', 'Dragon Age']};
const longer = n => n.replace(/^GTA: /, 'Grand Theft Auto: ').replace(/^COD 4: /, 'Call of Duty 4: ');
const bare = n => longer(n).replace(/ \((\d{4}|Remake|\d{4} remake)\)$/i, '');
const plain = s => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
const norm = s => plain(s).toLowerCase().replace(/&/g, ' and ').replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

/* what to look for */
const games = new Map(), people = new Map();
const wantGame = (key, n, year, series = []) => {
  if (games.has(key) || PHOTOS[key] || fixes[key] === false) return;
  const b = typeof fixes[key] === 'string' ? fixes[key] : ALIAS[n] || bare(n), names = new Set([b, plain(b), b.replace(/'/g, '’'), b.replace(/:/g, '')]);
  if (!fixes[key]) for (const s of series) { names.add(`${s}: ${b}`); names.add(`${s} ${b}`) }
  games.set(key, {key, n, year, core: b, names: [...names], sure: !!fixes[key]});
};
for (const g of LIBRARY) wantGame('g_' + g.k, g.n, g.y);
for (const [id, group, q, sub, , list] of ARENAS) for (const e of list.split('|')) {
  const [n, d = sub, s = ''] = e.split(';'), i = {k: slug(n), n, d, s}, key = keyOf({id, group}, i);
  if (GUNS.includes(s)) continue;
  if (group === 'fr') wantGame(key, n, /^\d{4}$/.test(d) ? +d : 0, SERIES[id]);
  else if (group === 'he' && fixes[key] !== false) people.set(key, {key, n, names: [...new Set([fixes[key] || n, plain(fixes[key] || n)])], from: [d, sub], sure: !!fixes[key]});
}

/* IGDB: at most 4 requests a second, 10 questions in each */
const nap = ms => new Promise(r => setTimeout(r, ms));
async function login() {
  const r = await fetch('https://id.twitch.tv/oauth2/token', {method: 'POST', body: new URLSearchParams({client_id: ID, client_secret: SECRET, grant_type: 'client_credentials'})});
  if (!r.ok) throw new Error(`Twitch did not accept the keys (${r.status}). Check IGDB_CLIENT_ID and IGDB_CLIENT_SECRET in the repository's secrets.`);
  return (await r.json()).access_token;
}
let token;
async function ask(body) {
  for (let t = 0; ; t++) {
    await nap(280);
    const r = await fetch('https://api.igdb.com/v4/multiquery', {method: 'POST', headers: {'Client-ID': ID, Authorization: 'Bearer ' + token, Accept: 'application/json', 'Content-Type': 'text/plain'}, body});
    if (r.ok) return r.json();
    if (t < 4 && (r.status === 429 || r.status >= 500)) { await nap(1500 * (t + 1)); continue }
    throw new Error(`IGDB answered ${r.status}: ${(await r.text()).slice(0, 300)}`);
  }
}
const str = s => '"' + s.replace(/["\\]/g, '') + '"';
async function run(list, question, choose) {
  const found = {};
  for (let i = 0; i < list.length; i += 10) {
    const part = list.slice(i, i + 10), res = await ask(part.map((w, j) => question(w, 'q' + j)).join('\n'));
    part.forEach((w, j) => { const id = choose(w, res.find(x => x.name === 'q' + j)?.result || []); if (id) found[w.key] = id });
  }
  return found;
}

const gameQ = (w, id) => {
  const wide = w.core.includes(' ') || w.core.length > 8, any = [...w.names.map(n => `name ~ ${str(n)}`), `alternative_names.name ~ ${str(w.core)}`, ...(wide && !w.sure ? [`name ~ *${str(w.core)}*`] : [])];
  return `query games "${id}" { fields name,alternative_names.name,first_release_date,cover.image_id,total_rating_count; where (${any.join(' | ')}) & cover != null; sort total_rating_count desc; limit 50; };`;
};
const loose = {}, near = {};
const yearOf = c => c.first_release_date ? new Date(c.first_release_date * 1000).getUTCFullYear() : '?';
const pickGame = (w, L) => {
  const T = w.names.map(norm), core = norm(w.core);
  let best = null, top = 0;
  for (const c of L) {
    if (!/^[a-z0-9_-]+$/i.test(c.cover?.image_id || '')) continue;
    const n = norm(c.name); let s = T.includes(n) ? 100 : (c.alternative_names || []).some(a => T.includes(norm(a.name || ''))) ? 88 : n.endsWith(' ' + core) ? 70 : n.startsWith(core + ' ') ? 45 : n.includes(core) ? 25 : 0;
    if (w.year) { const y = c.first_release_date ? new Date(c.first_release_date * 1000).getUTCFullYear() : 0, d = y ? Math.abs(y - w.year) : 2; s += d === 0 ? 30 : d === 1 ? 14 : d === 2 ? -10 : w.sure ? 0 : -70 }
    if (/\b(edition|season|bundle|deluxe|pack|enhanced)\b/.test(n) && !/\b(edition|season|bundle|deluxe|pack|enhanced)\b/.test(core)) s -= 25;
    s += Math.min(28, Math.log10((c.total_rating_count || 0) + 1) * 8);
    if (s > top) { top = s; best = c }
  }
  if (top >= 70) { if (!T.includes(norm(best.name)) || (w.year && yearOf(best) !== w.year)) loose[w.key] = `${w.n} (${w.year || 'any year'}) uses ${best.name} (${yearOf(best)})`; else delete loose[w.key]; return best.cover.image_id }
  near[w.key] = [...new Set([...(near[w.key] || []), ...L.slice(0, 5).map(c => `${c.name} (${yearOf(c)})`)])].slice(0, 8);
  return null;
};
const nearFace = {};
const personQ = (w, id) => `query characters "${id}" { fields name,mug_shot.image_id,games.name; where (${w.names.map(n => `name ~ ${str(n)}`).join(' | ')}) & mug_shot != null; limit 30; };`;
/* many characters share a name, so the game has to match too */
const pickPerson = (w, L) => (nearFace[w.key] = L.slice(0, 4).map(c => `${c.name} in ${(c.games || []).slice(0, 2).map(g => g.name).join('/') || 'no game listed'}`)) && L.find(c => /^[a-z0-9_-]+$/i.test(c.mug_shot?.image_id || '') && (w.sure || (c.games || []).some(g => w.from.some(f => { const a = norm(f).replace(/ series$/, '').replace(/^gta/, 'grand theft auto'), b = norm(g.name || ''); return a.length > 3 && (b.includes(a) || a.includes(b)) }))))?.mug_shot.image_id;

token = await login();
const G = [...games.values()], C = [...people.values()];
const covers = await run(G, gameQ, pickGame);
/* second try for anything written differently on IGDB: its own fuzzy search */
try {
  Object.assign(covers, await run(G.filter(w => !covers[w.key]), (w, id) => `query games "${id}" { search ${str(w.core)}; fields name,alternative_names.name,first_release_date,cover.image_id,total_rating_count; where cover != null; limit 30; };`, pickGame));
} catch (e) { console.log('Second search skipped: ' + e.message) }
const faces = await run(C, personQ, pickPerson);
if (Object.keys(covers).length < G.length * .3) throw new Error(`Only ${Object.keys(covers).length} of ${G.length} covers were found, so something is wrong. The site that is already online stays as it is.`);
fs.writeFileSync(out, `/* Written by tools/covers.mjs on ${new Date().toISOString().slice(0, 10)}. Data and images: IGDB.com */\nwindow.COVERS = ${JSON.stringify({...covers, ...Object.fromEntries(Object.entries(faces).map(([k, v]) => [k, '@' + v]))})};\n`);
const miss = (L, F) => L.filter(w => !F[w.key]).map(w => `- \`${w.key}\` ${w.n}${(near[w.key] || nearFace[w.key])?.length ? ', closest on IGDB: ' + (near[w.key] || nearFace[w.key]).join(', ') : ''}`).join('\n') || 'None';
summary(`## GGOAT pictures\n\nCovers: **${Object.keys(covers).length} of ${G.length}**. Characters: **${Object.keys(faces).length} of ${C.length}**.\n\nAnything missing keeps its drawn scenery. To fix one, add its key to \`tools/fixes.json\`.\n\n<details><summary>Games without a cover</summary>\n\n${miss(G, covers)}\n\n</details>\n\n<details><summary>Matched under a different name or year, worth a look</summary>\n\n${Object.entries(loose).map(([k, v]) => `- \`${k}\` ${v}`).join('\n') || 'None'}\n\n</details>\n\n<details><summary>Characters without a picture</summary>\n\n${miss(C, faces)}\n\n</details>`);
