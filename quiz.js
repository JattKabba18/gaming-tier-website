/* The game quiz. On arenas.html it draws the picker; on quiz.html it runs the quiz.
   Questions are the written ones in quizdata.js plus ones made from the game's own details. */
{
const KEY = 'kaatia-quiz', best = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch { return {} } };
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]] } return a }, take = (a, n) => mix(a).slice(0, n);
const url = s => 'quiz.html?g=' + encodeURIComponent(s), STAR = ['grand-theft-auto-vi', 'grand-theft-auto-v', 'red-dead-redemption-2', 'the-witcher-3-wild-hunt', 'elden-ring', 'the-last-of-us', 'minecraft--1', 'god-of-war--1', 'cyberpunk-2077', 'grand-theft-auto-san-andreas', 'baldurs-gate-iii', 'portal-2', 'the-legend-of-zelda-breath-of-the-wild', 'the-elder-scrolls-v-skyrim', 'resident-evil-4', 'dark-souls', 'halo-combat-evolved', 'call-of-duty-4-modern-warfare', 'bioshock', 'mass-effect-2', 'half-life-2', 'final-fantasy-vii', 'metal-gear-solid', 'fallout-new-vegas', 'undertale', 'hades--1', 'stardew-valley', 'super-mario-odyssey', 'the-legend-of-zelda-ocarina-of-time', 'grand-theft-auto-iv', 'grand-theft-auto-vice-city', 'among-us'];

/* ---------- picker ---------- */
const box = $('#quizpick');
if (box) {
  box.innerHTML = '<div class="tools"><input class="field find" id="qzq" type="search" placeholder="Type any game to get its quiz" autocomplete="off" aria-label="Find a game for the quiz"></div><div id="qzl"></div>';
  let all = false, t;
  const draw = async () => {
    try {
      const L = await library(), q = $('#qzq').value.trim(), B = best(), G = q ? findGames(L, q, 14).filter(g => g.t) : STAR.map(s => L.by.get(s)).filter(Boolean), c = cols($('#qzl'), 'qg'), X = q ? G.slice(0, whole(G.length, c)) : all ? G : G.slice(0, fillTo(14, c)), gap = all && !q && X.length % c ? c - X.length % c : 0;
      $('#qzl').innerHTML = X.length ? `<div class="qg">${X.map(g => `<a class="gc" href="${url(g.s)}"><span class="pic"><img src="${igdb(g.c)}" alt="" loading="lazy" width="264" height="352"></span><span><b>${esc(g.n)}</b><span class="by"><span>${B[g.s] ? `Best ${B[g.s][0]} of ${B[g.s][1]}` : QUIZ[g.s] ? 'Story and facts' : 'Facts and pictures'}</span></span></span></a>`).join('')}${gap ? `<a class="fillr" href="${url(take(L.games.slice(0, 400).filter(g => g.t && g.t * 1000 < Date.now()), 1)[0].s)}" style="grid-column:span ${gap}"><b>Surprise me</b><span>Quiz on a random popular game</span></a>` : ''}</div>${!q && X.length < G.length ? `<div class="morec"><button class="btn main" id="qza">Show all ${G.length} featured quizzes</button></div>` : ''}` : `<div class="none glass"><p>No game called “${esc(q)}” here. Check the spelling, or try a shorter name.</p></div>`;
    } catch (e) { $('#qzl').innerHTML = `<div class="none glass"><p>${esc(e.message)}</p></div>` }
  };
  $('#qzq').oninput = () => { clearTimeout(t); t = setTimeout(draw, 140) }; $('#qzl').onclick = e => { if (e.target.id === 'qza') { all = true; draw() } }; draw(); onCols($('#qzl'), 'qg', draw);
}

/* ---------- questions made from a game's details ---------- */
const local = d => { const u = new Date(d * 1000); return new Date(u.getUTCFullYear(), u.getUTCMonth(), u.getUTCDate()) }, nice = d => local(d).toLocaleDateString('en', {month: 'long', day: 'numeric', year: 'numeric'}), out = g => g.d && !g.dh && +local(g.d) <= Date.now();
const load = async s => { const r = await fetch(`data/g/${shard(s)}.json`); return r.ok ? (await r.json())[s] : null };
function made(s, G, O, L) {
  const Q = [], add = (q, a, w, why, img) => { w = [...new Set(w)].filter(x => x && x !== a); if (a && w.length >= 3) Q.push({q, a, w: take(w, 3), why, img}) }, n = G.n, y = out(G) && local(G.d).getFullYear(), now = new Date().getFullYear();
  if (y) add(`What year did ${n} come out?`, String(y), [-4, -3, -2, -1, 1, 2, 3, 4].map(k => y + k).filter(x => x <= now).map(String), `It came out on ${nice(G.d)}.`);
  const dev = G.dev || [], pub = G.pub || [], names = O.flatMap(o => [...(o.dev || []).slice(0, 1), ...(o.pub || []).slice(0, 1)]).filter(x => !dev.includes(x) && !pub.includes(x));
  if (dev[0]) add(`Which studio made ${n}?`, dev[0], names);
  if (pub[0] && !dev.includes(pub[0])) add(`Which company published ${n}?`, pub[0], names);
  const P = G.p || [], BIG = ['PC', 'PS5', 'PS4', 'PS3', 'PS2', 'PlayStation', 'PS1', 'Xbox Series X|S', 'Xbox One', 'Xbox 360', 'Xbox', 'Switch', 'Switch 2', 'Wii', 'Wii U', 'Nintendo 64', 'GameCube', 'Android', 'iOS', 'Nintendo 3DS', 'Nintendo DS', 'PSP'].filter(x => L.platforms.includes(x)), not = BIG.filter(x => !P.includes(x)), on = P.filter(x => BIG.includes(x));
  if (on.length > 2 && not.length) add(`Which of these was ${n} not released on?`, take(not, 1)[0], on, `It came out on ${P.slice(0, 8).join(', ')}.`); else if (on.length) add(`Which of these can you play ${n} on?`, take(on, 1)[0], not);
  const e = G.e?.[0]; if (e && !slug(n).includes(slug(e)) && !slug(e).includes(slug(n))) add(`Which engine does ${n} run on?`, e, ['Unreal Engine', 'Unity', 'Source', 'CryEngine', 'Frostbite', 'id Tech', 'RE Engine', 'Creation Engine', 'RAGE', 'Decima', 'GameMaker'].filter(x => !G.e.some(k => k.toLowerCase().includes(x.toLowerCase().split(' ')[0]) || x.toLowerCase().includes(k.toLowerCase().split(' ')[0]))));
  const se = G.se?.[0]; if (se && !slug(n).includes(slug(se))) add(`Which series is ${n} part of?`, se, O.flatMap(o => (o.se || []).slice(0, 1)).filter(x => !G.se.includes(x)));
  const R = {E: 'Everyone', 'E10+': 'Everyone 10 and up', T: 'Teen', M: 'Mature 17 and up', AO: 'Adults only'}, r = (G.age || []).find(a => a[0] === 'ESRB'); if (r && R[r[1]]) add(`What age rating did ${n} get in North America?`, R[r[1]], Object.values(R), r[2]?.length ? `The reasons given: ${r[2].slice(0, 4).join(', ')}.` : '');
  const old = O.filter(o => out(o) && y && local(o.d).getFullYear() !== y); if (y && old.length > 2) { const S = [G, ...take(old, 3)].sort((a, b) => a.d - b.d); if (S[0].d !== S[1].d && new Set(S.map(o => o.n)).size === 4) add('Which of these came out first?', S[0].n, S.slice(1).map(o => o.n), `${S.map(o => `${o.n} (${local(o.d).getFullYear()})`).join(', ')}.`) }
  const pics = O.filter(o => o.sh?.length); if (G.sh?.length && pics.length > 2) take(G.sh, 2).forEach((x, i) => add(`Which picture is from ${n}?`, x, take(pics, 3).map(o => take(o.sh, 1)[0]), '', true));
  return Q;
}

/* ---------- the quiz ---------- */
const M = document.body.dataset.page === 'quiz' && $('#quiz'); if (M) start();
async function start() {
  const s = new URLSearchParams(location.search).get('g') || ''; let L, G;
  const oops = t => { M.innerHTML = `<div class="none glass"><p>${esc(t)}</p><a class="btn main" href="arenas.html#quiz">Choose a game</a></div>` };
  if (!s) return location.replace('arenas.html#quiz');
  M.innerHTML = '<p class="soft">Getting your quiz ready…</p>';
  try { [L, G] = await Promise.all([library(), load(s)]) } catch (e) { return oops('The quiz didn’t load. Check your connection and try again.') }
  if (!G) return oops('We couldn’t find that game.');
  document.title = `${G.n} quiz | KaaTia`;
  const me = L.by.get(s), near = L.games.filter(g => g.s !== s && g.t && g.t * 1000 < Date.now() && slug(g.n) !== slug(G.n) && !(G.se || []).some(x => slug(g.n).includes(slug(x))) && (!me || g.g.some(x => me.g.includes(x)))).sort((a, b) => b.v + b.h - a.v - a.h).slice(0, 60);
  const O = (await Promise.all(take(near, 8).map(g => load(g.s).catch(() => null)))).filter(Boolean), W = QUIZ[s] || [], story = W.filter(q => q.s), facts = W.filter(q => !q.s);
  const build = spoil => {
    const A = mix(made(s, G, O, L)).filter(q => spoil || !q.img), core = spoil ? [...take(story, 6), ...take(facts, 3)] : take(facts, 6), left = spoil ? facts.filter(q => !core.includes(q)) : [];
    return mix([...core, ...A.slice(0, Math.max(10 - core.length, 0)), ...left]).slice(0, 10);
  };
  const B = best()[s], cov = `<img src="${igdb(G.c, 'cover_big_2x')}" alt="${esc(G.n)} cover">`; document.body.style.setProperty('--qz', `url("${igdb(G.c)}")`);
  if (build(true).length < 4) return oops(`There isn’t enough known about ${G.n} for a quiz yet.`);

  /* first, always: the spoiler warning */
  function gate() {
    M.innerHTML = `<div class="gate"><div class="gcov">${cov}</div><div class="glass gbox"><p class="lead">${esc(G.n)} quiz</p><h1 tabindex="-1">Spoiler warning</h1>
    <p>${story.length ? `Some questions give away the story of ${esc(G.n)}: twists, characters and how it ends. If you haven’t finished it, choose the spoiler-free quiz.` : `This quiz may show pictures from ${esc(G.n)}, including places and characters you haven’t reached yet. The spoiler-free quiz leaves them out.`}</p>${B ? `<p class="soft">Your best so far: ${B[0]} of ${B[1]}.</p>` : ''}
    <div class="row"><button class="btn main" data-go="1">${story.length ? 'I’ve finished it, bring it on' : 'I’m fine with that'}</button><button class="btn" data-go="0">Keep it spoiler-free</button><a class="link" href="arenas.html#quiz">Choose another game</a></div></div></div>`;
    M.onclick = e => { const b = e.target.closest('[data-go]'); if (!b) return; const spoil = b.dataset.go === '1', Q = build(spoil); if (Q.length < 3) return toast('There aren’t enough spoiler-free questions for this game yet.'); run(Q, spoil) };
  }
  function run(Q, spoil) {
    let i = 0, right = 0, done = false; const marks = [], missed = [];
    const ask = () => {
      const q = Q[i]; done = false; q.o = mix([q.a, ...q.w]);
      M.innerHTML = `<div class="hud"><h1>${esc(G.n)} quiz</h1><p>${i + 1} of ${Q.length}</p><div class="seg qseg">${Q.map((_, k) => `<i class="${marks[k] === undefined ? '' : marks[k] ? 'y' : 'n'}${k === i ? ' now' : ''}"></i>`).join('')}</div></div>
      <div class="qq glass"><h2 tabindex="-1" id="qh">${esc(q.q)}</h2><div class="${q.img ? 'opts pics' : 'opts'}">${q.o.map((x, k) => `<button data-o="${k}"${q.img ? ` aria-label="Picture ${k + 1}"` : ''}><i>${k + 1}</i>${q.img ? `<img src="${igdb(x, 'screenshot_med')}" alt="">` : `<span>${esc(x)}</span>`}</button>`).join('')}</div><div class="say2" id="qs" aria-live="polite"></div></div>`;
      $('#qh').focus({preventScroll: true});
    };
    const pick = k => {
      const q = Q[i]; if (done || !q.o[k]) return; done = true; const ok = q.o[k] === q.a; marks[i] = ok; ok ? right++ : missed.push(q);
      $$('[data-o]').forEach((b, j) => { b.disabled = true; if (q.o[j] === q.a) b.classList.add('y'); else if (j === k) b.classList.add('n') }); $$('.qseg i')[i].className = ok ? 'y' : 'n';
      $('#qs').innerHTML = `<p><b>${ok ? 'Right!' : q.img ? 'Not that one.' : `Not quite. It’s ${esc(q.a)}.`}</b> ${esc(q.why || '')}</p><button class="btn main" data-next>${i + 1 < Q.length ? 'Next question' : 'See my score'}</button>`; $('[data-next]').focus({preventScroll: true}); $('#qs').scrollIntoView({block: 'nearest'});
    };
    const end = () => {
      const p = right / Q.length, b = best(), was = b[s], top = !was || p > was[0] / was[1]; if (top) { b[s] = [right, Q.length]; try { localStorage.setItem(KEY, JSON.stringify(b)) } catch {} }
      const say = p === 1 ? 'Perfect score.' : p >= .8 ? 'You really know this one.' : p >= .5 ? 'Solid run.' : p > .2 ? 'Time for a replay?' : 'Everyone starts somewhere.';
      M.innerHTML = `<div class="gate"><div class="gcov">${cov}</div><div class="glass gbox"><p class="lead">${esc(G.n)} quiz</p><h1 tabindex="-1" id="qh">${right} of ${Q.length}</h1><p class="big">${say}${top && was ? ' That’s your new best!' : was && !top ? ` Your best is still ${was[0]} of ${was[1]}.` : ''}</p><div class="seg qseg">${marks.map(m => `<i class="${m ? 'y' : 'n'}"></i>`).join('')}</div>
      ${missed.filter(q => !q.img).length ? `<details><summary>See what you missed</summary><ul>${missed.filter(q => !q.img).map(q => `<li>${esc(q.q)} <b>${esc(q.a)}</b></li>`).join('')}</ul></details>` : ''}
      <div class="row"><button class="btn main" data-again>Play again</button><a class="btn" href="arenas.html#quiz">Another game</a><a class="btn" href="${gameUrl(s)}">See the game page</a><button class="btn" data-copy>Copy my score</button></div></div></div>`; $('#qh').focus({preventScroll: true});
      scrollTo({top: 0});
    };
    M.onclick = async e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.o) pick(+b.dataset.o); else if ('next' in b.dataset) { if (++i < Q.length) ask(); else end() } else if ('again' in b.dataset) run(build(spoil), spoil); else if ('copy' in b.dataset) { try { await navigator.clipboard.writeText(`I got ${right} of ${Q.length} on the ${G.n} quiz. Can you beat me? ${location.href}`); toast('Score copied.') } catch { toast('Your browser blocked copying.') } } };
    document.onkeydown = e => { if (/^[1-4]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !/INPUT|TEXTAREA/.test(e.target.tagName) && $('[data-o]')) pick(+e.key - 1) };
    ask();
  }
  gate();
}
}
