/* What's new. Add the newest version at the top: number, date, title, then any of new, better and fixed. */
{
const LOG = [
  {v: '2.3', d: '2026-12-24', t: 'A tidier header, and better on small screens', better: ['Search is an icon that opens when you point at it or tap it', 'Famous players link to where they stream and to their social account']},
  {v: '2.2', d: '2026-12-23', t: 'Smoother menus and fuller pages', better: ['Menus open when you point at them, and every section has a title', 'The Arenas page starts with the arenas, and the two ways to play follow', 'Rows of cards are always filled, with the button for more in the middle', 'Pop-ups scroll without a bar, and the close button stays in view']},
  {v: '2.1', d: '2026-12-23', t: 'Arenas get their own page, and quizzes arrive', new: ['Game quiz: ten questions on any game, with a spoiler warning and a spoiler-free version', 'Hand-written story questions for more than 30 popular games, including GTA VI'], better: ['Arenas have their own page, and every link in the Arenas menu goes straight to its part of it']},
  {v: '2.0', d: '2026-12-23', t: 'Feedback, a changelog and a new footer', new: ['Feedback page: suggest ideas, report bugs and give a point to the ones that matter to you', 'This changelog', 'Terms and conditions, a privacy policy, and a page for copyright and credits'], better: ['A new footer with links to every part of the site']},
  {v: '1.6', d: '2026-12-23', t: 'Better brackets and menus', better: ['Brackets are an even triangle with lines from match to match and your champion at the end', 'Tidier dropdown menus, grouped with titles and lines', 'The menu lights up the part of the site you’re in', 'The site notices new versions by itself'], fixed: ['“Read the story” opened its text below the button']},
  {v: '1.5', d: '2026-12-23', t: 'Never miss a release', new: ['Remind me: get told when a game is out, or when its date moves', 'A wishlist button for games that aren’t out yet']},
  {v: '1.4', d: '2026-12-23', t: 'News and esports', new: ['Headlines from gaming sites, refreshed through the day', 'Live streams you can watch here', 'Tournaments and shows around the world', 'Famous players and streamers']},
  {v: '1.3', d: '2026-12-23', t: 'Bigger game pages', new: ['A countdown to release day', 'Where to play or buy', 'Age ratings and supported languages', 'Rate a game with stars at the top of its page'], better: ['New releases stop on one game at a time']},
  {v: '1.2', d: '2026-12-23', t: 'Game pictures in every arena', better: ['Guns, maps, cars, consoles and characters have pictures from their games, on matching backgrounds', 'Every arena’s line-up was updated and sorted'], new: ['An endless row of new releases, and rows you can drag or swipe']},
  {v: '1.1', d: '2026-12-23', t: 'A full game library', new: ['More than 10,000 games to search, sort and filter', 'A page for every game', 'My space, with your games, reviews, lists and loadouts']},
  {v: '1.0', d: '2026-12-23', t: 'GGOAT opens', new: ['Arenas: pick between two until one champion is left']}
];
const H = {new: 'New', better: 'Better', fixed: 'Fixed'};
$('#log').insertAdjacentHTML('beforeend', LOG.map(r => `<section class="rel"><div class="vn"><b>${r.v}</b><time datetime="${r.d}">${new Date(r.d + 'T12:00').toLocaleDateString('en', {month: 'long', day: 'numeric', year: 'numeric'})}</time></div><div><h2>${esc(r.t)}</h2>${Object.keys(H).filter(k => r[k]).map(k => `<h3 class="k-${k}">${H[k]}</h3><ul>${r[k].map(x => `<li>${esc(x)}</li>`).join('')}</ul>`).join('')}</div></section>`).join(''));
}
