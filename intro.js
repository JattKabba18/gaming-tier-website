/* The opening: stardust gathers into the crowned K, which then flies to the header like a shooting star.
   It plays once per visit, never for people who ask for less motion, and any click, key or scroll sends the K off early.
   Add ?intro to an address to see it again. This file is loaded in the head, so the page never shows before it. */
{
const SEEN = 'kaatia-intro', root = document.documentElement;
let play = !matchMedia('(prefers-reduced-motion:reduce)').matches; const again = /[?&]intro\b/.test(location.search);
try { if (sessionStorage.getItem(SEEN) && !again) play = false } catch { play = false }
if (play) {
const CROWN = 'M2.2 16.4L2.2 2.4L12.35 8.4L22.5 0.4L32.65 8.4L42.8 2.4L42.8 16.4Z', LETTER = 'M2 20H15V62H2ZM17.6 40.6L28.6 20H43L32 40.6L43.6 62H29.2Z';
const css = document.createElement('style');
css.textContent = `#intro{position:fixed;inset:0;z-index:999;cursor:default}#intro i{position:absolute;inset:0;background:radial-gradient(120% 90% at 50% 46%,#4a3a5c 0,#2b3347 42%,#16242d 100%);transition:opacity .75s ease .12s}#intro canvas{position:absolute;inset:0;width:100%;height:100%}#intro.go{pointer-events:none}#intro.go i{opacity:0}
html.intro main *{animation-play-state:paused!important}html.await header .brand svg{clip-path:inset(-20% 100% -20% -5%)}header .brand.land svg{animation:nameout .62s cubic-bezier(.3,.8,.3,1) both}@keyframes nameout{from{clip-path:inset(-20% 76% -20% -5%)}to{clip-path:inset(-20% -5% -20% -5%)}}`;
document.head.append(css); root.classList.add('intro', 'await');
const box = document.createElement('div'); box.id = 'intro'; box.setAttribute('aria-hidden', 'true'); box.innerHTML = '<i></i><canvas></canvas>'; root.append(box);
const cv = box.lastChild, g = cv.getContext('2d'), crown = new Path2D(CROWN), letter = new Path2D(LETTER), whole = new Path2D(CROWN + LETTER);
const GOLD = [236, 202, 138], SEA = [147, 196, 184], CORAL = [227, 155, 128], CREAM = [255, 246, 226], TAU = Math.PI * 2, CX = 22.6, CY = 31; /* CX, CY: the middle of the K in the logo's own units */
const rgba = (c, a) => `rgba(${c},${a})`, lerp = (a, b, t) => a + (b - a) * t, hold = t => Math.max(0, Math.min(1, t)), mix = (a, b, t) => a.map((v, i) => Math.round(lerp(v, b[i], t)));
const out = t => 1 - (1 - t) ** 3, back = t => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2, both = t => t * t * (3 - 2 * t);
let W, H, D, size, stars, t0 = performance.now(), last = t0, launch = 0, landed = 0, ready = false, soon = false, done = false, sparks = [];
const fit = () => { W = box.clientWidth || innerWidth; H = box.clientHeight || innerHeight; D = Math.min(devicePixelRatio || 1, W < 700 ? 2 : 1.75); cv.width = W * D; cv.height = H * D; size = Math.min(230, Math.min(W, H) * .4) / 64; stars = Array.from({length: Math.round(W * H / 9000) + 30}, () => [Math.random() * W, Math.random() * H, .5 + Math.random() * 1.2, Math.random() * TAU]) };
fit(); addEventListener('resize', fit);
/* one soft light, drawn once and reused */
const glow = document.createElement('canvas'); glow.width = glow.height = 128; { const q = glow.getContext('2d'), r = q.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, rgba(CREAM, 1)); r.addColorStop(.18, rgba(GOLD, .75)); r.addColorStop(.5, rgba(CORAL, .2)); r.addColorStop(1, rgba(CORAL, 0)); q.fillStyle = r; q.fillRect(0, 0, 128, 128) }
const light = (x, y, r, a) => { if (a <= 0) return; g.globalAlpha = a; g.drawImage(glow, x - r, y - r, r * 2, r * 2); g.globalAlpha = 1 };
/* where each grain of dust belongs in the K */
const dust = []; { const c = document.createElement('canvas'), q = c.getContext('2d', {willReadFrequently: true}); c.width = c.height = 128; q.scale(2, 2); q.fill(whole); const px = q.getImageData(0, 0, 128, 128).data, all = [];
  for (let y = 0; y < 128; y += 3) for (let x = 0; x < 128; x += 3) if (px[(y * 128 + x) * 4 + 3] > 120) all.push([x / 2 - CX, y / 2 - CY]);
  for (const [x, y] of all) { const a = Math.random() * TAU; dust.push({x, y, a, far: .35 + Math.random() * .75, turn: 2.2 + Math.random() * 2.4, wait: (y < -14 ? .22 : 0) + Math.random() * .34, c: [GOLD, GOLD, SEA, CORAL][Math.floor(Math.random() * 4)], r: .8 + Math.random() * 1.5}) } }
const ring = Array.from({length: 64}, (_, i) => ({a: i / 64 * TAU + Math.random() * .2, r: 1.02 + Math.random() * .3, v: .5 + Math.random() * .5, s: .7 + Math.random() * 1.8, c: [GOLD, SEA, CORAL, CREAM][i % 4]}));
const logo = () => document.querySelector('header .brand svg')?.getBoundingClientRect();
/* the flight: out to the right, up, then a long streak across the top into the header */
const way = r => { const s = r.height / 64, end = [r.left + CX * s, r.top + CY * s], c = [W / 2, H / 2]; return {s, pts: [c, [W * .5 + Math.min(W * .4, 620), H * .56], [W * .5 + Math.min(W * .36, 560), Math.max(end[1], 20) - H * .02], end]} };
const at = (p, t) => { const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t; return [0, 1].map(i => a * p[0][i] + b * p[1][i] + c * p[2][i] + d * p[3][i]) };
const FLY = 1050, WIND = 170, pace = t => t <= 0 ? 0 : t >= 1 ? 1 : t ** 2.1 / (t ** 2.1 + (1 - t) ** 1.75);
const mark = (x, y, s, turn, color, alpha, drop = 0) => { g.save(); g.globalAlpha = alpha; g.translate(x, y); g.rotate(turn); g.scale(s, s); g.translate(-CX, -CY); g.fillStyle = color; g.fill(letter); if (drop < 1) { g.globalAlpha = alpha * (1 - drop); g.translate(0, -drop * 26); g.fill(crown) } g.restore() };
const flare = (x, y, r, a, turn) => { g.save(); g.translate(x, y); g.rotate(turn); g.globalAlpha = a; g.fillStyle = rgba(CREAM, 1); for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(0, -r); g.quadraticCurveTo(r * .05, -r * .05, r * .3, 0); g.lineTo(-r * .3, 0); g.quadraticCurveTo(-r * .05, -r * .05, 0, -r); g.fill() } g.restore() };
function end() { if (done) return; done = true; removeEventListener('resize', fit); root.classList.remove('intro', 'await'); box.remove() }
function off(now) { launch = now; try { sessionStorage.setItem(SEEN, 1) } catch {} root.classList.remove('intro'); box.classList.add('go') }
function frame(now) {
  if (done) return; const dt = Math.min(.04, (now - last) / 1000); last = now; const t = (now - t0) / 1000, r = logo(), cx = W / 2, cy = H / 2;
  if (!launch && (soon || t > 1.75 && ready) && document.querySelector('header .brand')) off(now);
  if (launch && (!r || !r.width) && now - launch > 700) return end();
  g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H);
  const fly = launch ? hold((now - launch - WIND) / FLY) : 0, sky = launch ? 1 - hold((now - launch) / 600) : 1;
  if (sky > 0) { g.fillStyle = rgba(CREAM, 1); for (const [x, y, s, a] of stars) { g.globalAlpha = sky * hold(t * 2) * (.25 + .45 * (.5 + .5 * Math.sin(t * 2.4 + a))); g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill() } g.globalAlpha = 1 }
  const solid = hold((t - .95) / .4), reach = Math.hypot(W, H) * .5;
  if (!launch || now - launch < 260) {
    const gone = launch ? 1 - (now - launch) / 260 : 1;
    light(cx, cy, size * lerp(30, 78 + Math.sin(t * 3) * 3, hold(t / 1.2)), .42 * hold(t / .9) * gone * (1 - .45 * solid));
    /* dust spirals in */
    if (solid < 1) for (const p of dust) { const k = out(hold((t - p.wait) / .95)); if (k <= 0) continue; const a = p.a + (1 - k) * p.turn, f = (1 - k) * p.far * reach, x = cx + p.x * size * k + Math.cos(a) * f, y = cy + p.y * size * k + Math.sin(a) * f * .72;
      g.fillStyle = rgba(mix(p.c, GOLD, k ** 3), Math.min(1, k * 1.6) * (1 - solid)); g.beginPath(); g.arc(x, y, p.r * lerp(.8, size * .5, k), 0, TAU); g.fill() }
    /* and a loose ring keeps turning while the page loads */
    const show = hold((t - .9) / .5) * gone; if (show > 0) for (const p of ring) { p.a += p.v * dt * 1.7; const x = cx + Math.cos(p.a) * p.r * size * 46, y = cy + Math.sin(p.a) * p.r * size * 46 * .34 + Math.cos(p.a) * size * 9; g.fillStyle = rgba(p.c, show * (.35 + .6 * (.5 + .5 * Math.sin(p.a)))); g.beginPath(); g.arc(x, y, p.s, 0, TAU); g.fill() }
  }
  if (!launch) { const pop = 1 + .07 * Math.sin(hold((t - 1.15) / .35) * Math.PI); if (solid > 0) mark(cx, cy, size * pop, 0, rgba(mix(CREAM, GOLD, hold((t - 1.15) / .4)), 1), solid, 1 - back(hold((t - 1.02) / .42))) }
  else if (!r?.width) { const k = hold((now - launch) / 500); mark(cx, cy, size * (1 + k * .25), 0, rgba(GOLD, 1), 1 - out(k)) } /* a match has no header to fly to */
  else {
    const w = way(r), p = pace(fly), wind = hold((now - launch) / WIND), [x, y] = fly ? at(w.pts, p) : [cx - Math.sin(wind * Math.PI / 2) * 16, cy + Math.sin(wind * Math.PI / 2) * 10];
    const from = fly ? 0 : 1, rush = Math.sin(Math.PI * hold(p)) ** .7, s = fly ? size * .93 * (w.s / (size * .93)) ** (both(p) ** 1.5) : size * lerp(1, .93, wind);
    /* the tail: wide and bright at the star, thin and coral at the end */
    const tail = Math.max(0, p - .46 * rush - .02), lag = landed ? hold((now - landed) / 260) : 0, a0 = lerp(tail, 1, lag);
    if (fly && a0 < p - .002) { const N = 34, L = Array.from({length: N + 1}, (_, i) => at(w.pts, lerp(a0, p, i / N))), wide = Math.max(9, s * 24); g.lineCap = 'round';
      for (const [m, al] of [[1, .2], [.5, .42], [.2, .95]]) for (let i = 1; i <= N; i++) { const k = i / N; g.strokeStyle = rgba(k < .5 ? mix(CORAL, GOLD, k * 2) : mix(GOLD, CREAM, k * 2 - 1), al * k * k * (1 - lag)); g.lineWidth = Math.max(.6, wide * m * k); g.beginPath(); g.moveTo(...L[i - 1]); g.lineTo(...L[i]); g.stroke() }
      if (fly < 1) for (let i = 0; i < 4; i++) { const b = at(w.pts, Math.max(0, p - Math.random() * .05)), v = at(w.pts, Math.min(1, p + .01)), n = at(w.pts, Math.max(0, p - .01)); sparks.push({x: b[0] + (Math.random() - .5) * s * 26, y: b[1] + (Math.random() - .5) * s * 26, vx: (v[0] - n[0]) * .8 + (Math.random() - .5) * 60, vy: (v[1] - n[1]) * .8 + (Math.random() - .5) * 60 + 14, l: 1, d: 1.1 + Math.random() * 1.4, r: .7 + Math.random() * 1.7, c: [GOLD, CREAM, CORAL, SEA][Math.floor(Math.random() * 4)]}) } }
    if (!landed) { light(x, y, Math.max(34, s * 70), .85 * rush); flare(x, y, Math.max(16, s * 62) * rush, .55 * rush, fly * 1.6); const next = at(w.pts, Math.min(1, p + .02)), lean = fly ? Math.max(-.42, Math.min(.42, (next[0] - x) / W * 14)) * rush : -.05 * wind; mark(x, y, s, lean, rgba(mix(GOLD, CREAM, rush * .85), 1), 1) }
    if (fly >= 1 && !landed) { landed = now; root.classList.remove('await'); const b = document.querySelector('header .brand'); b.classList.add('land'); setTimeout(() => b.classList.remove('land'), 900);
      for (let i = 0; i < 34; i++) { const a = Math.random() * TAU, v = 50 + Math.random() * 190; sparks.push({x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 1, d: 1.5 + Math.random() * 1.3, r: .8 + Math.random() * 1.9, c: [GOLD, CREAM, CORAL, SEA][i % 4]}) } }
    if (landed) { const k = hold((now - landed) / 520), e = out(k), [ex, ey] = w.pts[3]; light(ex, ey, 40 + e * 40, .8 * (1 - k)); g.strokeStyle = rgba(GOLD, .8 * (1 - k)); g.lineWidth = 2.5 * (1 - k) + .3; g.beginPath(); g.arc(ex, ey, 18 + e * 52, 0, TAU); g.stroke(); flare(ex, ey, 46 * (1 - k), .8 * (1 - k), .4) }
  }
  sparks = sparks.filter(p => (p.l -= p.d * dt) > 0); for (const p of sparks) { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - 2 * dt; p.vy = p.vy * (1 - 2 * dt) + 60 * dt; g.fillStyle = rgba(p.c, p.l); g.beginPath(); g.arc(p.x, p.y, p.r * (.4 + .6 * p.l), 0, TAU); g.fill() }
  if (landed && now - landed > 950) return end();
  requestAnimationFrame(frame);
}
requestAnimationFrame(n => { t0 = last = n; frame(n) });
/* go when the page has loaded, or after three and a half seconds on a slow line */
if (document.readyState === 'complete') ready = true; else addEventListener('load', () => ready = true); setTimeout(() => ready = true, 3500);
const early = () => soon = true; for (const e of ['pointerdown', 'keydown', 'wheel', 'touchmove']) addEventListener(e, early, {passive: true, once: true});
setTimeout(end, 9000); /* whatever happens, the page is never left covered */
}
}
