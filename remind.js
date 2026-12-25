/* Release reminders. Saved in this browser. Checked whenever any page of the site is open: a note on the page, plus a system notification if the visitor allowed them.
   A closed browser can't be reached without a server, so the reminder box also offers a calendar alert, which works on any phone. */
{
const KEY = 'kaatia-remind', read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch { return {} } }, keep = R => { try { localStorage.setItem(KEY, JSON.stringify(R)); return true } catch { return false } };
const at = d => { const u = new Date(d * 1000); return +new Date(u.getUTCFullYear(), u.getUTCMonth(), u.getUTCDate()) }, day = d => new Date(at(d)).toLocaleDateString('en', {month: 'long', day: 'numeric', year: 'numeric'}), when = r => !r.d ? '' : r.dh || day(r.d);
const allowed = () => 'Notification' in window && Notification.permission === 'granted';
async function ping(title, body, url) { if (!allowed()) return; const o = {body, icon: new URL('icon.svg', location.href).href, tag: url, data: new URL(url, location.href).href}; try { const w = await navigator.serviceWorker?.ready; if (w) return await w.showNotification(title, o) } catch {} try { new Notification(title, o).onclick = () => { focus(); location.href = o.data } } catch {} }
if (Object.keys(read()).length) navigator.serviceWorker?.register('sw.js').catch(() => {});

/* one note per game at the bottom of the page, until it is opened or closed */
function note(s, r, title, text) {
  let box = $('#notes'); if (!box) { box = document.createElement('div'); box.id = 'notes'; box.setAttribute('role', 'status'); document.body.append(box) }
  if ([...box.children].some(x => x.dataset.s === s)) return;
  const e = document.createElement('div'); e.className = 'note1 glass'; e.dataset.s = s; e.innerHTML = `${r.c ? `<img src="${igdb(r.c)}" alt="">` : ''}<div><b>${esc(title)}</b><span>${esc(text)}</span><a class="btn main small" href="${gameUrl(s)}">See the game</a></div><button class="x" aria-label="Close">${ICON.x}</button>`;
  e.onclick = x => { if (!x.target.closest('a,.x')) return; const R = read(); if (R[s]) { if (R[s].say) delete R[s].say; if (R[s].out) delete R[s]; keep(R) } e.remove() }; box.append(e);
}
const show = () => { for (const [s, r] of Object.entries(read())) if (r.out) note(s, r, `${r.n} is out now`, 'You asked us to remind you.'); else if (r.say) note(s, r, r.n, r.say) };
let busy = false;
async function check(force) {
  if (busy) return; busy = true;
  try {
    let R = read(); const news = [];
    for (const [s, r] of Object.entries(R)) {
      if (r.out) continue; const due = r.d && !r.dh && at(r.d) <= Date.now();
      /* release dates move, so look again twice a day, and always before saying a game is out */
      if (!force && !due && Date.now() - (r.seen || 0) < 432e5) continue;
      let g; try { const q = await fetch(`data/g/${shard(s)}.json`, {cache: 'no-cache'}); if (q.ok) g = (await q.json())[s] } catch {}
      if (g) { const before = when(r), a = {...r, d: g.d || 0, dh: g.dh || '', n: g.n, c: g.c, seen: Date.now()}, after = when(a); if (before !== after && after && !(a.d && at(a.d) <= Date.now())) { a.say = before ? `The release date moved to ${after}.` : `It has a release date: ${after}.`; news.push([s, a.n, a.say]) } R[s] = a }
      const x = R[s]; if (x.d && !x.dh && at(x.d) <= Date.now()) { x.out = 1; delete x.say; news.push([s, `${x.n} is out now`, 'You asked us to remind you.']) }
    }
    if (news.length || Object.values(R).some(r => r.seen > Date.now() - 6e4)) { const now = read(); for (const s of Object.keys(R)) if (!now[s]) delete R[s]; keep({...now, ...R}) }
    for (const [s, t, b] of news) ping(t, b, gameUrl(s));
  } finally { busy = false } show();
}
addEventListener('load', () => check()); setInterval(check, 6e4); document.addEventListener('visibilitychange', () => { if (!document.hidden) check() });

const stamp = d => new Date(at(d)).toLocaleDateString('sv').replace(/-/g, '');
function calendarLinks(s, r) {
  const t = `${r.n} is out`, u = new URL(gameUrl(s), location.href).href, D = stamp(r.d), ic = x => x.replace(/([\\;,])/g, '\\$1');
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//KaaTia//Release reminders//EN', 'BEGIN:VEVENT', `UID:${s}@kaatia`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART:${D}T090000`, `DTEND:${D}T093000`, `SUMMARY:${ic(t)}`, `DESCRIPTION:${u}`, `URL:${u}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${ic(t)}`, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  return {google: `https://calendar.google.com/calendar/render?${new URLSearchParams({action: 'TEMPLATE', text: t, dates: `${D}T090000/${D}T093000`, details: u})}`, file: URL.createObjectURL(new Blob([ics], {type: 'text/calendar'})), name: `${s}.ics`};
}
window.REMIND = {
  check, has: s => !!read()[s] && !read()[s].out,
  off(s) { const R = read(); delete R[s]; keep(R) },
  async on(s, g) {
    const R = read(); R[s] = {n: g.n, c: g.c, d: g.d || 0, dh: g.dh || '', seen: Date.now()}; if (!keep(R)) return toast('This browser is blocking saved data, so the reminder couldn’t be kept.');
    navigator.serviceWorker?.register('sw.js').catch(() => {});
    if ('Notification' in window && Notification.permission === 'default') try { await Notification.requestPermission() } catch {}
    const r = R[s], exact = r.d && !r.dh, c = exact && calendarLinks(s, r);
    sheet('Reminder is on', `<p>${exact ? `${esc(r.n)} comes out on ${day(r.d)}.` : `${esc(r.n)} has no exact day yet. We’ll tell you when it gets one, and again when it’s out.`}</p><p class="soft">${allowed() ? 'You’ll get a notification if KaaTia is open in your browser that day. If it’s closed, a note will be waiting on your next visit.' : 'A note will be waiting the next time you open KaaTia in this browser. Notifications are off for this site, and you can turn them on in your browser’s site settings.'}</p>${exact ? `<p><b>Want an alert even when KaaTia is closed?</b> Add it to your calendar and your phone will tell you that morning.</p><div class="row"><a class="btn main" href="${esc(c.google)}" target="_blank" rel="noopener">Google Calendar</a><a class="btn" href="${c.file}" download="${esc(c.name)}">Apple or Outlook</a></div>` : ''}`, '560px');
  }};
}
