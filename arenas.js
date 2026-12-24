/* The arenas, their entries, and the picture for each one. Shared by the front page, game pages and profiles. */
{
const games = window.LIBRARY, list = [], byId = {}, C = {...window.COVERS, ...window.PICTURES}, OPEN = window.OPENS || {};
const add = a => { a.by = Object.fromEntries(a.items.map(i => [i.k, i])); list.push(byId[a.id] = a) };
const GENRE = {s: 'Shooter', r: 'Role-playing', o: 'Open world', a: 'Action-adventure', b: 'Battle royale', h: 'Horror', c: 'Racing', p: 'Platformer', f: 'Fighting', t: 'Sports', i: 'Indie', g: 'Strategy', v: 'Survival', m: 'Online', e: 'Stealth', z: 'Puzzle', l: 'Cozy and sim', u: 'Roguelike'};
for (const [id, group, q, sub, scenes, L] of ARENAS) { const sc = scenes.split(','); add({id, group, q, sub, items: L.split('|').map((e, i) => { const [n, d, s] = e.split(';'); return {k: slug(n), n, d: d || sub, s: s || sc[i % sc.length]} })}) }
const YEARS = Object.keys(GAMES).map(Number).filter(y => games.filter(g => g.y === y).length >= 8).sort((a, b) => b - a);
for (const y of YEARS) add({id: 'year-' + y, group: 'ye', q: 'Game of the year ' + y, sub: 'Released in ' + y, year: y, items: games.filter(g => g.y === y).map(g => ({...g, d: GENRE[g.g[0]]}))});
for (const [l, q, s] of GENRES) add({id: 'genre-' + l, group: 'ge', q, sub: 'Every era', art: s, items: games.filter(g => g.g.includes(l))});
for (const [id, q, a, b, s] of [['all-time', 'Greatest game of all time', 0, 9999, 'hills'], ['2020s', 'Best game of the 2020s', 2020, 2029, 'cyber'], ['2010s', 'Best game of the 2010s', 2010, 2019, 'snow'], ['2000s', 'Best game of the 2000s', 2000, 2009, 'palm'], ['retro', 'Best game of the 80s and 90s', 0, 1999, 'arcade']]) add({id, group: 'al', q, sub: id === 'all-time' ? 'Every game in the arenas' : 'A decade in one bracket', art: s, items: games.filter(g => g.y >= a && g.y <= b)});
for (const a of list) for (const i of a.items) { i.p = keyOf(a, i); i.open = OPEN[i.p] }

/* how a picture is shown depends on what it is; the letters come from tools/build.mjs */
const tint = k => { const p = palOf(k, 'x'); return `--l:${p[5]};--m:${p[1]}` };
const box = (kind, k, html) => `<span class="art ${kind}" style="${tint(k)}">${html}</span>`;
const IMG = (u, alt, cls = 'fg') => `<img class="${cls}" src="${esc(u)}" alt="${esc(alt)}" decoding="async">`;
/* as PNG, so cut-out characters keep their see-through background */
const face = id => igdb(id, '720p').replace('.jpg', '.png');
function art(i, small) { const h = pic(i, small); return small ? h.replaceAll('<img ', '<img loading="lazy" ').replace(/(assets\.codmunity\.gg\/[^"?]+)/g, '$1?size=480x144&amp;quality=80&amp;format=webp') : h }
function pic(i, small) {
  const f = PHOTOS[i.p], c = C[i.p] || '', k = c[0], id = c.slice(2);
  if (f) return f.cut ? box('cut', i.p, IMG(f.f, i.n)) : box('', i.p, IMG(f.f, '', 'bg') + IMG(f.f, i.n));
  if (k === 'c') return box('tall', i.p, IMG(igdb(id), '', 'bg') + IMG(igdb(id, small ? 'cover_big' : 'cover_big_2x'), i.n));
  if (k === 'm') return box('face', i.p, IMG(face(id), '', 'bg') + IMG(face(id), i.n));
  const [u, at] = id.split('#');
  if (k === 't') return box('face', i.p, IMG(id, i.n));
  if (k === 'w' || k === 'p') return box(k === 'w' ? 'wide' : 'wide head', i.p, IMG(u, i.n).replace('>', at ? ` style="object-position:${+at}% ${k === 'p' ? 12 : 50}%">` : '>'));
  /* everything with a see-through background sits on the same soft glow; only its colour changes */
  if ('xysqj'.includes(k)) return box('cut ' + {x: 'pale', y: 'own', s: 'steel', q: 'logo', j: 'paper'}[k], i.p, IMG(u, i.n));
  if (k === 'z') { const [m, x, y, z] = u.split('|'); return box('spot', i.p, `<img class="fg" src="${esc(m)}" alt="${esc(i.n)} on the map" decoding="async" style="width:${z * 100}%;transform:translate(-${+x}%,-${+y}%)">`) }
  return box('scene', i.p, scene(i.n, i.s) + (k === 'g' ? IMG(igdb(id), '', 'badge') : ''));
}
/* three recognisable faces for an arena tile */
const own = i => PHOTOS[i.p] || (C[i.p] && C[i.p][0] !== 'g');
function faces(a) {
  let L = a.items.filter(own); if (!L.length) return [];
  if (a.group === 'ge' || a.group === 'al') { const rank = {}; const n = {}; for (const i of a.items) rank[i.k] = n[i.y] = (n[i.y] || 0) + 1; L = L.filter(i => rank[i.k] === 1).slice(-12) } else if (a.year) L = L.slice(0, 3);
  const seen = new Set(); L = L.filter(i => { const c = C[i.p] || i.p; return !seen.has(c) && seen.add(c) });
  return L.length <= 3 ? L : [L[0], L[Math.floor(L.length / 2)], L[L.length - 1]];
}
function cover(a) {
  const L = faces(a); if (!L.length) { const i = a.items.find(i => C[i.p]) || a.items[0]; return art(i, 1) }
  const flat = i => PHOTOS[i.p] || /^[wxysqzpj]/.test(C[i.p] || ''); if (flat(L[0])) return art(L.find(i => PHOTOS[i.p]?.cut) || L[0], 1);
  return `<span class="trio">${L.slice(0, 3).map(i => { const c = C[i.p]; return `<img src="${esc(c[0] === 'c' ? igdb(c.slice(2)) : c[0] === 'm' ? face(c.slice(2)) : c.slice(2))}" alt="${esc(i.n)}" loading="lazy" ${c[0] === 'c' ? '' : 'class="top"'}>` }).join('')}</span>`;
}
window.ARENA = {pics: C, list, byId, YEARS, art, cover, own};
}
