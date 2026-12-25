/* Behind the front page: a leaning wall of real game covers that slides past.
   It tilts with the mouse and lights up the cover underneath. With no mouse it wanders by itself, and it stays still for people who ask for less motion. */
{
const box = $('#pano'), still = matchMedia('(prefers-reduced-motion:reduce)').matches, hold = (v, a, b) => Math.max(a, Math.min(b, v)), GAP = 18;
let COLS = 0, ROWS = 0, G = [], cols = [], pics = [];
box.innerHTML = '<div class="wall"></div><div class="veil"></div>';
const wall = box.firstChild, veil = box.lastChild;
/* as many columns and rows as the screen needs, with enough to spare that no edge shows however far the wall tilts */
function build() {
  const w = hold(innerWidth * .135, 130, 240) + GAP, h = (w - GAP) / 3 * 4 + GAP, c = Math.ceil((W * 1.5 + H * .9) / w) + 1, r = Math.ceil((H * 1.75 + W * .75) / h) + 1;
  if (c <= COLS && r <= ROWS) return; COLS = Math.max(c, COLS); ROWS = Math.max(r, ROWS); lit = null;
  wall.innerHTML = `<div class="wc">${'<img alt="" decoding="async" draggable="false">'.repeat(ROWS * 2)}</div>`.repeat(COLS); cols = [...wall.children]; pics = $$('img', wall); fill();
}
function fill() { if (G.length) pics.forEach((e, i) => { const c = Math.floor(i / ROWS / 2), r = i % (ROWS * 2) % ROWS; e.onload = () => e.classList.add('in'); e.src = igdb(G[((c + r * 3) % COLS + r * COLS) % G.length].c) }) }
/* the best known games, at most two from one series so the wall stays varied */
library().then(L => { const seen = {}; G = L.games.filter(g => g.c && g.t && g.t < Date.now() / 1000).sort((a, b) => b.v - a.v).filter(g => { const k = g.n.toLowerCase().replace(/^the /, '').split(/[ :]/)[0]; return (seen[k] = (seen[k] || 0) + 1) < 3 }).slice(0, 97); fill() }).catch(() => {});
let W = 1, H = 1, tall = 1, raf = 0, last = 0, clock = 0, idle = 9, seen = true, lit = null, look = 0; const m = {x: 0, y: 0, px: 0, py: 0, on: 0}, to = {x: 0, y: 0};
const size = () => { W = box.clientWidth; H = box.clientHeight; build(); tall = (cols[0].offsetHeight + GAP) / 2 };
const move = e => { const b = box.getBoundingClientRect(); to.x = e.clientX - b.left; to.y = e.clientY - b.top; idle = 0 };
const light = e => { if (e === lit) return; lit?.classList.remove('lit'); e?.classList.add('lit'); lit = e };
function paint() {
  wall.style.transform = `translate(-50%,-50%) perspective(1500px) rotateX(${26 - m.y * 7}deg) rotateY(${m.x * 8}deg) rotateZ(${m.x * 1.5 - 16}deg) translate3d(${-m.x * 40}px,${-m.y * 30}px,0)`;
  cols.forEach((c, i) => { const y = (clock * (13 + i % 3 * 5) * (i % 2 ? 1 : -1) % tall + tall) % tall; c.style.transform = `translate3d(0,${tall / 2 - y}px,0)` });
  veil.style.setProperty('--x', m.px + 'px'); veil.style.setProperty('--y', m.py + 'px'); veil.style.setProperty('--on', m.on);
}
function step(now) {
  raf = 0; const dt = Math.min(.05, (now - last) / 1000); last = now; clock += dt; idle += dt;
  if (idle > 4) { to.x = W * (.5 + .46 * Math.sin(clock * .31)); to.y = H * (.5 + .44 * Math.sin(clock * .43 + 1)) }
  const k = 1 - Math.exp(-dt * (idle > 4 ? 1.2 : 7)), q = 1 - Math.exp(-dt * 3.2); m.px += (to.x - m.px) * k; m.py += (to.y - m.py) * k; m.x += (hold(m.px / W * 2 - 1, -1.1, 1.1) - m.x) * q; m.y += (hold(m.py / H * 2 - 1, -1.1, 1.1) - m.y) * q; m.on += ((idle > 4 ? .7 : 1) - m.on) * q; paint();
  if (now - look > 110) { look = now; const b = box.getBoundingClientRect(); let best = null, near = 150; for (const e of pics) { const r = e.getBoundingClientRect(), d = Math.hypot(r.left + r.width / 2 - m.px - b.left, r.top + r.height / 2 - m.py - b.top); if (d < near) { near = d; best = e } } light(best) }
  go();
}
/* works only while it can be seen */
const go = () => { if (!raf && seen && !document.hidden && !still) raf = requestAnimationFrame(step) }, wake = () => { last = performance.now(); go() };
size(); m.px = to.x = W * .68; m.py = to.y = H * .5; paint(); wake();
new ResizeObserver(() => { if (box.clientWidth) { size(); paint(); wake() } }).observe(box); new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen) wake() }).observe(box);
document.addEventListener('visibilitychange', wake); for (const e of ['pointermove', 'pointerdown']) addEventListener(e, move, {passive: true});
}
