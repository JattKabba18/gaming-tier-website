/* Which picture belongs to which entry. Used by the page and by tools/covers.mjs, so both always agree. */
window.slug = s => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
/* which data/g file holds a game's details */
window.shard = (s, n = 256) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) % n };
window.GUNS = ['rifle', 'smg', 'sniper', 'shotgun', 'pistol', 'lmg'];
window.LIBRARY = Object.entries(window.GAMES).flatMap(([y, l]) => l.split('|').map(e => { const [n, g, s] = e.split(';'); return {k: window.slug(n), n, d: y, y: +y, g: g.split(','), s} }));
{
const have = new Set(window.LIBRARY.map(g => g.k));
window.keyOf = (a, i) => {
  if (window.GUNS.includes(i.s)) return 'gun_' + i.k;
  if (have.has(i.k) && a.group !== 'lo' && a.group !== 'he') return 'g_' + i.k;
  if (a.group === 'fr' && /^\d{4}$/.test(i.d)) { const m = window.LIBRARY.filter(g => g.d === i.d && ('-' + g.k + '-').includes('-' + i.k + '-')); if (m.length === 1) return 'g_' + m[0].k }
  return a.id + '_' + i.k;
};
}
