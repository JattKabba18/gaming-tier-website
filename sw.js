/* Shows release reminders, and opens the game when one is pressed. It stores and intercepts nothing. */
addEventListener('install', () => skipWaiting());
addEventListener('activate', e => e.waitUntil(clients.claim()));
addEventListener('notificationclick', e => { e.notification.close(); const u = e.notification.data; if (u) e.waitUntil(clients.matchAll({type: 'window'}).then(L => { const w = L.find(c => c.url === u); return w ? w.focus() : clients.openWindow(u) })) });
