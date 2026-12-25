/* Terms, privacy and credits pages: fills in how to reach the owner, and the parts that depend on whether accounts are on. */
{
const mail = String(CONFIG.contact || '').trim(), ok = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(mail);
$$('[data-contact]').forEach(e => { e.innerHTML = ok ? `Write to <a href="mailto:${esc(mail)}">${esc(mail)}</a>.` : 'Open an issue on <a href="https://github.com/sidhucoding/kaatia/issues" target="_blank" rel="noopener">KaaTia’s GitHub page</a>. Issues are public, so leave out private details and we’ll agree on a private way to talk.' });
$$('[data-contact-plain]').forEach(e => { if (ok) e.innerHTML = `write to <a href="mailto:${esc(mail)}">${esc(mail)}</a>` });
$$('[data-when]').forEach(e => { e.hidden = (e.dataset.when === 'cloud') !== ACC.cloud });
const P = $('#photos'), seen = new Set(); if (P && window.PHOTOS) P.innerHTML = Object.values(PHOTOS).filter(p => !seen.has(p.t) && seen.add(p.t)).map(p => `<li><a target="_blank" rel="noopener" href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(p.t.replace(/ /g, '_'))}">${esc(p.t.replace(/\.\w+$/, ''))}</a> ${p.a ? 'by ' + esc(p.a) + ', ' : ''}${esc(p.l)}</li>`).join('');
}
