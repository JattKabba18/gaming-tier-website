/* The Steam section on the front page: games leave Steam, turn gold on the way and land on KaaTia. */
{
const box = $('#flow'), cv = $('canvas', box), g = cv.getContext('2d'), from = $('.fs', box), to = $('.fg2', box), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const GAMES = [['counter-strike-2', 412], ['elden-ring', 190], ['stardew-valley', 97], ['baldurs-gate-iii', 86], ['cyberpunk-2077', 67], ['the-witcher-3-wild-hunt', 143], ['red-dead-redemption-2', 120], ['hades--1', 58]];
const RGB = [[122, 178, 224], [143, 196, 184], [236, 202, 138]], mix = t => { const i = t < .5 ? 0 : 1, k = t < .5 ? t * 2 : t * 2 - 1; return RGB[i].map((v, n) => Math.round(v + (RGB[i + 1][n] - v) * k)).join() };
let W = 0, H = 0, x0 = 0, x1 = 0, small = false, dots = [], hits = [], pics = [], cards = [], raf = 0, last = 0, clock = 0, seen = false, turn = 0;
/* the path: three strands that twist around each other and meet at both logos */
const at = (t, lane, s) => { const open = Math.sin(Math.PI * t) ** .75; return [x0 + (x1 - x0) * t, H / 2 + open * (Math.sin(t * 5.2 - s * .55) * H * .13 + lane * H * .27 + Math.sin(t * 9 + lane * 4 - s * .8) * H * .045)] };
const dot = () => { const lane = Math.random() * 2 - 1; return {t: Math.random(), lane: [-.62, 0, .62][Math.floor(Math.random() * 3)] + lane * Math.abs(lane) * .42, v: .055 + Math.random() * .06, r: 1.1 + Math.random() ** 2 * 3.2, plus: Math.random() < .2, a: .3 + Math.random() * .7} };
function size() {
  const b = box.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2), mid = e => { const r = e.getBoundingClientRect(); return r.left - b.left + r.width / 2 };
  if (!b.width) return; W = b.width; H = b.height; small = W < 640; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); x0 = mid(from); x1 = mid(to);
  const n = Math.round(Math.min(760, Math.max(190, (x1 - x0) * .85))); while (dots.length < n) dots.push(dot()); dots.length = n;
  const c = small ? 3 : 5; if (cards.length !== c) cards = Array.from({length: c}, (_, i) => ({t: i / c, lane: [-.55, .5, -.1, .62, -.4][i], k: turn++ % GAMES.length})); if (!raf) paint();
}
function paint() {
  g.clearRect(0, 0, W, H);
  const fade = g.createLinearGradient(x0, 0, x1, 0); for (const t of [0, .5, 1]) fade.addColorStop(t, `rgba(${mix(t)},.3)`); g.strokeStyle = fade; g.lineWidth = 1.5;
  for (const l of [-.62, 0, .62]) { g.beginPath(); for (let t = 0; t <= 1.001; t += .02) g.lineTo(...at(t, l, clock)); g.stroke() }
  for (const p of dots) {
    const [x, y] = at(p.t, p.lane, clock), e = Math.min(1, p.t * 7, (1 - p.t) * 7); g.fillStyle = `rgba(${mix(p.t)},${p.a * e})`;
    if (p.plus) { const r = p.r * 1.7, w = r * .7; g.fillRect(x - r, y - w / 2, r * 2, w); g.fillRect(x - w / 2, y - r, w, r * 2) } else { g.beginPath(); g.arc(x, y, p.r, 0, 7); g.fill() }
  }
  const h = small ? 62 : Math.min(118, H * .4);
  for (const c of cards) {
    const [x, y] = at(c.t, c.lane, clock), [xn, yn] = at(Math.min(1, c.t + .02), c.lane, clock), s = Math.min(1, c.t * 4.5, (1 - c.t) * 4.5), im = pics[c.k]; if (s <= .02 || !im?.width) continue;
    const q = s * (2 - s), hh = h * (.28 + .72 * q), w = hh * .75; g.save(); g.translate(x, y); g.rotate(Math.atan2(yn - y, xn - x) * .35); g.globalAlpha = Math.min(1, s * 2.2);
    g.shadowColor = `rgba(${mix(c.t)},.55)`; g.shadowBlur = 18; g.beginPath(); g.roundRect(-w / 2, -hh / 2, w, hh, 8 * q + 2); g.fillStyle = '#1a2b33'; g.fill(); g.shadowBlur = 0; g.clip(); g.drawImage(im, -w / 2, -hh / 2, w, hh); g.restore();
    g.save(); g.translate(x, y); g.rotate(Math.atan2(yn - y, xn - x) * .35); g.globalAlpha = Math.min(1, s * 2.2); g.strokeStyle = `rgba(${mix(c.t)},.9)`; g.lineWidth = 2; g.beginPath(); g.roundRect(-w / 2, -hh / 2, w, hh, 8 * q + 2); g.stroke(); g.restore();
  }
  const R = to.offsetWidth / 2; g.textAlign = 'center'; g.font = `750 ${small ? 17 : 24}px ${getComputedStyle(document.documentElement).getPropertyValue('--show')}`;
  for (const k of hits) { const a = 1 - k.t; g.strokeStyle = `rgba(236,202,138,${a * .7})`; g.lineWidth = 3 * a + .5; g.beginPath(); g.arc(x1, H / 2, R + 4 + k.t * R * .8, 0, 7); g.stroke(); g.fillStyle = `rgba(246,222,170,${Math.min(1, a * 2)})`; g.fillText(`+${k.h} h`, x1, H / 2 - R - 10 - k.t * (small ? 16 : 30)) }
}
function step(now) {
  const d = Math.min(.05, (now - last) / 1000 || 0); last = now; clock += d;
  for (const p of dots) { p.t += p.v * d * (1 + Math.sin(Math.PI * p.t) * .8); if (p.t >= 1) Object.assign(p, dot(), {t: 0}) }
  for (const c of cards) { c.t += d * (small ? .1 : .085); if (c.t >= 1) { hits.push({t: 0, h: GAMES[c.k][1]}); to.classList.remove('caught'); void to.offsetWidth; to.classList.add('caught'); c.t = 0; c.k = turn++ % GAMES.length } }
  for (const k of hits) k.t += d * .75; hits = hits.filter(k => k.t < 1); paint(); raf = requestAnimationFrame(step);
}
/* runs only while it can be seen; people who ask for less motion get a still picture */
const go = () => { const on = seen && !document.hidden && !calm; if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(step) } if (!on && raf) { cancelAnimationFrame(raf); raf = 0 } };
library().then(L => { pics = GAMES.map(([s]) => { const l = L.by.get(s), im = new Image(); if (l) { im.onload = () => { if (!raf) paint() }; im.src = igdb(l.c) } return im }) }).catch(() => {});
new ResizeObserver(size).observe(box); size(); document.fonts?.ready.then(() => { if (!raf) paint() });
new IntersectionObserver(e => { seen = e[0].isIntersecting; go() }, {rootMargin: '80px'}).observe(box); document.addEventListener('visibilitychange', go);
}
