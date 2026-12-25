/* Sections and cards fade in the first time they are scrolled to, and never again.
   Only things that start below the screen are hidden, so nothing already visible ever blinks. Skipped for people who ask for less motion. */
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
const WHOLE = '.glass,.reel,.reelc,.strip,.flow,.duel,.yp,.yrs,.mode,a,button,form,li,p,h1,h2,h3,img,svg,table', NEVER = '#play,#won,#pano,dialog,script,style,[hidden]';
const done = new WeakSet(), wait = new Set(), last = new WeakMap(); /* last: how far along a list has been seen, so a list that is drawn again doesn't fade again */
let held = false; const moving = new Set(), place = e => [...e.parentNode.children].indexOf(e), mark = e => { done.add(e); if (e.parentNode) last.set(e.parentNode, Math.max(last.get(e.parentNode) ?? -1, place(e))) };
const io = new IntersectionObserver(L => show(L.filter(x => x.isIntersecting).map(x => x.target)), {rootMargin: '999999px 999999px -7% 999999px'});
function show(L) {
  let n = 0; for (const [e, r] of L.filter(e => wait.has(e)).map(e => [e, e.getBoundingClientRect()]).sort((a, b) => Math.round((a[1].top - b[1].top) / 40) || a[1].left - b[1].left)) {
    wait.delete(e); io.unobserve(e); mark(e); e.classList.remove('unseen'); if (r.bottom < 0 || !r.height) continue; /* jumped past it */
    const y = held || r.height < 120 && (e.matches('a,button') || e.querySelector('a,button,input,select')) ? 0 : 30; /* small controls stay where they are, so a quick click never misses */
    const a = e.animate([{opacity: 0, translate: `0 ${y}px`}, {opacity: 1, translate: '0 0'}], {duration: 700, delay: Math.min(n++ * 70, 420), easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards'}); moving.add(a); a.onfinish = a.oncancel = () => moving.delete(a);
  }
}
function look(e, H) {
  if (done.has(e) || wait.has(e) || e.matches(NEVER)) return; const r = e.getBoundingClientRect(); if (!r.height) return;
  if (r.height > H * .45 && !e.matches(WHOLE) && e.children.length) return void [...e.children].forEach(c => look(c, H));
  if (r.top < H || place(e) <= (last.get(e.parentNode) ?? -1)) { if (!document.documentElement.classList.contains('intro')) mark(e); return }
  wait.add(e); e.classList.add('unseen'); io.observe(e);
}
const scan = () => { for (const e of wait) if (!e.isConnected) { wait.delete(e); io.unobserve(e) } document.querySelectorAll('main,footer').forEach(m => m.matches(NEVER) || [...m.children].forEach(c => look(c, innerHeight))) };
scan(); new MutationObserver(M => { if (M.some(m => m.type === 'attributes' || [...m.addedNodes].some(n => n.nodeType === 1))) scan() }).observe(document.body, {childList: true, subtree: true, attributes: true, attributeFilter: ['hidden']});
new MutationObserver(scan).observe(document.documentElement, {attributes: true, attributeFilter: ['class']}); /* the opening animation has finished */
/* a press stops everything where it is, so a click always lands on what it was aimed at */
addEventListener('pointerdown', () => { held = true; moving.forEach(a => a.pause()) }, true); for (const e of ['pointerup', 'pointercancel']) addEventListener(e, () => setTimeout(() => { held = false; moving.forEach(a => a.play()) }, 60), true);
addEventListener('scroll', () => { if (wait.size && innerHeight + scrollY > document.documentElement.scrollHeight - 6) show([...wait]) }, {passive: true});
document.addEventListener('focusin', e => { const u = e.target.closest?.('.unseen'); if (u) show([u]) }); addEventListener('beforeprint', () => show([...wait]));
}
