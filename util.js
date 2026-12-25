/* Small helpers every page shares. tools/build.mjs uses slug and shard too, so files and links always agree. */
/* saves made under the site's first name move to the new one */
try { for (const st of [localStorage, sessionStorage]) for (const k of Object.keys(st)) if (k.startsWith('ggoat')) { const n = 'kaatia' + k.slice(5); if (st.getItem(n) === null) st.setItem(n, st.getItem(k)); st.removeItem(k) } } catch {}
window.slug = s => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
window.shard = (s, n = 256) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) % n };
window.esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
window.$ = (s, e = document) => e.querySelector(s);
window.$$ = (s, e = document) => [...e.querySelectorAll(s)];
window.igdb = (id, size = 'cover_big') => `https://images.igdb.com/igdb/image/upload/t_${size}/${id}.jpg`;
window.gameUrl = s => 'game.html?g=' + encodeURIComponent(s);
